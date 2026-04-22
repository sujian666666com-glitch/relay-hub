import { spawn } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const baseUrl = process.argv[2] ?? "http://127.0.0.1:8892";
const url = new URL(baseUrl);
const port = Number(url.port || 80);
const dbPath = path.join(os.homedir(), ".relay-hub", "relay-hub.db");

function totalChanges(summary) {
  return summary.sessions.added
    + summary.sessions.updated
    + summary.sessions.removed
    + summary.artifacts.added
    + summary.artifacts.updated
    + summary.artifacts.removed;
}

function parseSummary(output) {
  const sessionsMatch = output.match(/Sessions:\s+\+(\d+)\s+~(\d+)\s+-(\d+)/);
  const artifactsMatch = output.match(/Artifacts:\s+\+(\d+)\s+~(\d+)\s+-(\d+)/);

  if (!sessionsMatch || !artifactsMatch) {
    throw new Error(`无法解析 sync 输出:\n${output}`);
  }

  return {
    sessions: {
      added: Number(sessionsMatch[1]),
      updated: Number(sessionsMatch[2]),
      removed: Number(sessionsMatch[3]),
    },
    artifacts: {
      added: Number(artifactsMatch[1]),
      updated: Number(artifactsMatch[2]),
      removed: Number(artifactsMatch[3]),
    },
  };
}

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

function readDbStats() {
  const db = new DatabaseSync(dbPath);
  try {
    const sessionStats = db.prepare(`
      SELECT COUNT(*) AS total, COUNT(DISTINCT runtime_id) AS runtimes
      FROM sessions
    `).get();
    const artifactStats = db.prepare(`
      SELECT COUNT(*) AS total, COUNT(DISTINCT runtime_id) AS runtimes
      FROM artifacts
    `).get();
    const eventStats = db.prepare(`
      SELECT COUNT(*) AS total
      FROM events
    `).get();

    return {
      sessions: {
        total: Number(sessionStats.total),
        runtimes: Number(sessionStats.runtimes),
      },
      artifacts: {
        total: Number(artifactStats.total),
        runtimes: Number(artifactStats.runtimes),
      },
      events: {
        total: Number(eventStats.total),
      },
    };
  } finally {
    db.close();
  }
}

function startDevServer() {
  return new Promise((resolve, reject) => {
    const child = spawn(
      "pnpm",
      ["--dir", "packages/web", "exec", "next", "dev", "--port", String(port)],
      {
        cwd: process.cwd(),
        env: process.env,
        stdio: ["ignore", "pipe", "pipe"],
      },
    );

    let ready = false;
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      if (!ready) {
        child.kill("SIGTERM");
        reject(new Error(`verify:phase2 等待 dev server 超时\n${stdout}${stderr}`));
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
        reject(new Error(`verify:phase2 dev server 提前退出(${code})\n${stdout}${stderr}`));
      }
    });
  });
}

async function checkSse() {
  const response = await fetch(new URL("/api/monitor/stream", baseUrl));
  if (!response.ok) {
    throw new Error(`/api/monitor/stream 返回 ${response.status}`);
  }
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/event-stream")) {
    throw new Error(`/api/monitor/stream content-type 异常: ${contentType}`);
  }
  if (!response.body) {
    throw new Error("/api/monitor/stream 没有返回 body");
  }

  const reader = response.body.getReader();
  try {
    const { value, done } = await Promise.race([
      reader.read(),
      new Promise((_, reject) => {
        setTimeout(() => reject(new Error("等待 SSE 首包超时")), 10000);
      }),
    ]);
    if (done || !value) {
      throw new Error("SSE 没有收到首个事件");
    }
    const text = new TextDecoder().decode(value);
    if (!text.includes("data:")) {
      throw new Error(`SSE 首包格式异常: ${text}`);
    }
  } finally {
    await reader.cancel();
  }
}

async function main() {
  console.log("verify:phase2 开始");

  const firstSync = await runCommand("pnpm", ["exec", "tsx", "packages/cli/src/index.ts", "sync"]);
  const firstSummary = parseSummary(firstSync.stdout + firstSync.stderr);
  console.log("首轮 sync 完成", firstSummary);

  const secondSync = await runCommand("pnpm", ["exec", "tsx", "packages/cli/src/index.ts", "sync"]);
  const secondSummary = parseSummary(secondSync.stdout + secondSync.stderr);
  console.log("二轮 sync 完成", secondSummary);

  if (totalChanges(secondSummary) > totalChanges(firstSummary)) {
    throw new Error(`增量校验失败：二轮变更量(${totalChanges(secondSummary)}) 大于首轮(${totalChanges(firstSummary)})`);
  }

  const stats = readDbStats();
  console.log("SQLite 统计", stats);
  if (stats.sessions.runtimes < 2) {
    throw new Error(`sessions 仅覆盖 ${stats.sessions.runtimes} 个 runtime，期望至少 2 个`);
  }
  if (stats.artifacts.runtimes < 2) {
    throw new Error(`artifacts 仅覆盖 ${stats.artifacts.runtimes} 个 runtime，期望至少 2 个`);
  }

  await runCommand("node", ["--import", "tsx", "--test", "packages/web/src/lib/api-models.test.ts"]);
  console.log("Web 日期 mapper 测试通过");

  const { child } = await startDevServer();
  try {
    await runCommand("node", ["scripts/check-web-smoke.mjs", baseUrl]);
    const eventsResponse = await fetch(new URL("/api/monitor/events", baseUrl));
    if (!eventsResponse.ok) {
      throw new Error(`/api/monitor/events 返回 ${eventsResponse.status}`);
    }
    await checkSse();
  } finally {
    child.kill("SIGTERM");
  }

  console.log("verify:phase2 通过");
}

main().catch((error) => {
  console.error(`verify:phase2 失败: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
