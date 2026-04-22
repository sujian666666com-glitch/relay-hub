import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { DatabaseSync } from "node:sqlite";

const baseUrl = process.argv[2] ?? "http://127.0.0.1:8893";
const url = new URL(baseUrl);
const port = Number(url.port || 80);
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "relay-phase3-"));
const dbPath = path.join(tempDir, "relay-hub-phase3.db");

function runCommand(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: process.cwd(),
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"],
      ...options,
    });

    let stdout = "";
    let stderr = "";
    child.stdout?.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr?.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) {
        resolve({ stdout, stderr });
        return;
      }
      reject(new Error(`命令失败(${code}): ${command} ${args.join(" ")}\n${stdout}${stderr}`));
    });
  });
}

function startDevServer(env) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      "pnpm",
      ["--dir", "packages/web", "exec", "next", "dev", "--port", String(port)],
      {
        cwd: process.cwd(),
        env,
        stdio: ["ignore", "pipe", "pipe"],
      },
    );

    let ready = false;
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      if (!ready) {
        child.kill("SIGTERM");
        reject(new Error(`verify:phase3 等待 dev server 超时\n${stdout}${stderr}`));
      }
    }, 30000);

    const onData = (chunk, target) => {
      const text = chunk.toString();
      if (target === "stdout") {
        stdout += text;
      } else {
        stderr += text;
      }

      if (!ready && (stdout.includes("Ready in") || stdout.includes(baseUrl))) {
        ready = true;
        clearTimeout(timer);
        resolve({ child, stdout, stderr });
      }
    };

    child.stdout.on("data", (chunk) => onData(chunk, "stdout"));
    child.stderr.on("data", (chunk) => onData(chunk, "stderr"));
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("exit", (code) => {
      if (!ready) {
        clearTimeout(timer);
        reject(new Error(`verify:phase3 dev server 提前退出(${code})\n${stdout}${stderr}`));
      }
    });
  });
}

function extractJobId(output) {
  const match = output.match(/Job ID:\s+([^\s]+)/);
  if (!match) {
    throw new Error(`无法从 relay new 输出中解析 Job ID:\n${output}`);
  }
  return match[1];
}

function readJobStats(jobId) {
  const db = new DatabaseSync(dbPath);
  try {
    const job = db.prepare(`
      SELECT id, status
      FROM relay_jobs
      WHERE id = ?
    `).get(jobId);
    const steps = db.prepare(`
      SELECT COUNT(*) AS total,
             SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed
      FROM relay_steps
      WHERE job_id = ?
    `).get(jobId);
    const packets = db.prepare(`
      SELECT COUNT(*) AS total
      FROM handoff_packets hp
      INNER JOIN relay_steps rs ON rs.id = hp.step_id
      WHERE rs.job_id = ?
    `).get(jobId);
    const artifact = db.prepare(`
      SELECT path FROM artifacts ORDER BY mtime DESC LIMIT 1
    `).get();

    return {
      job,
      steps,
      packets,
      artifactPath: artifact?.path,
    };
  } finally {
    db.close();
  }
}

async function fetchWithRetry(target, attempts = 3) {
  let lastResponse;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const response = await fetch(target);
    lastResponse = response;
    if (response.ok) {
      return response;
    }

    if (attempt < attempts) {
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
  }

  return lastResponse;
}

async function fetchJson(target) {
  const response = await fetchWithRetry(target);
  if (!response.ok) {
    throw new Error(`${target} 返回 ${response.status}`);
  }
  return response.json();
}

async function fetchText(target) {
  const response = await fetchWithRetry(target);
  if (!response.ok) {
    throw new Error(`${target} 返回 ${response.status}`);
  }
  return response.text();
}

async function main() {
  console.log("verify:phase3 开始");

  const env = {
    ...process.env,
    RELAY_HUB_DB_PATH: dbPath,
  };

  await runCommand("pnpm", ["exec", "tsx", "packages/cli/src/index.ts", "sync"], { env });
  console.log("sync 完成");

  const afterSync = readJobStats("missing");
  const resolvedArtifactPath = afterSync.artifactPath ?? "/tmp/relay-phase3-unresolved.txt";

  const created = await runCommand(
    "pnpm",
    [
      "exec",
      "tsx",
      "packages/cli/src/index.ts",
      "relay",
      "new",
      "--goal",
      "verify:phase3 relay closure",
      "--route",
      "claude,codex,openclaw",
      "--step-output",
      "输出实现方案",
      "--step-output",
      "输出审查结论",
      "--constraint",
      "必须走真实数据库",
      "--note",
      "phase3 verify create",
    ],
    { env },
  );

  const jobId = extractJobId(created.stdout + created.stderr);
  console.log(`创建 relay job: ${jobId}`);

  await runCommand(
    "pnpm",
    [
      "exec",
      "tsx",
      "packages/cli/src/index.ts",
      "relay",
      "next",
      jobId,
      "--actual-output",
      "第一步完成",
      "--artifact",
      resolvedArtifactPath,
      "--artifact",
      "/tmp/relay-phase3-unresolved.txt",
      "--session",
      "claude:verify-phase3",
      "--note",
      "phase3 verify next 1",
    ],
    { env },
  );

  await runCommand(
    "pnpm",
    [
      "exec",
      "tsx",
      "packages/cli/src/index.ts",
      "relay",
      "next",
      jobId,
      "--actual-output",
      "第二步完成",
      "--session",
      "openclaw:verify-phase3",
      "--note",
      "phase3 verify next 2",
    ],
    { env },
  );

  const relayShow = await runCommand(
    "pnpm",
    [
      "exec",
      "tsx",
      "packages/cli/src/index.ts",
      "relay",
      "show",
      jobId,
    ],
    { env },
  );
  if (!(relayShow.stdout + relayShow.stderr).includes("Job Summary")) {
    throw new Error("relay show 输出缺少 Job Summary 段落");
  }

  const stats = readJobStats(jobId);
  if (!stats.job || stats.job.status !== "completed") {
    throw new Error(`relay_jobs 状态异常: ${JSON.stringify(stats.job)}`);
  }
  if (Number(stats.steps?.total ?? 0) !== 2 || Number(stats.steps?.completed ?? 0) !== 2) {
    throw new Error(`relay_steps 统计异常: ${JSON.stringify(stats.steps)}`);
  }
  if (Number(stats.packets?.total ?? 0) !== 2) {
    throw new Error(`handoff_packets 统计异常: ${JSON.stringify(stats.packets)}`);
  }
  console.log("SQLite relay 三表校验通过");

  const { child } = await startDevServer(env);
  try {
    await runCommand("node", ["scripts/check-web-smoke.mjs", baseUrl], { env });

    const listPayload = await fetchJson(new URL("/api/relay", baseUrl));
    if (!Array.isArray(listPayload) || !listPayload.some((item) => item.jobId === jobId)) {
      throw new Error("/api/relay 未返回刚创建的 relay job");
    }

    const detailPayload = await fetchJson(new URL(`/api/relay/${jobId}`, baseUrl));
    if (detailPayload?.job?.jobId !== jobId) {
      throw new Error("/api/relay/[jobId] 未返回目标任务");
    }
    if (!Array.isArray(detailPayload.unresolvedArtifactPaths)) {
      throw new Error("/api/relay/[jobId] 缺少 unresolvedArtifactPaths");
    }

    const relayHtml = await fetchText(new URL(`/relay?jobId=${jobId}`, baseUrl));
    if (!relayHtml.includes("Relay Jobs") && !relayHtml.includes("接力任务")) {
      throw new Error("/relay 页面未返回预期标题");
    }
  } finally {
    child.kill("SIGTERM");
  }

  console.log("verify:phase3 通过");
}

main().catch((error) => {
  console.error(`verify:phase3 失败: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
