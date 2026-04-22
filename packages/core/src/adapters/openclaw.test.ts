import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import test from "node:test";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { openclawAdapter } from "./openclaw";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixtureRoot = path.join(__dirname, "__fixtures__", "openclaw");
const tmp = (): string => fs.mkdtempSync(path.join(os.tmpdir(), "relay-openclaw-"));

test("openclawAdapter.listSessions 读取 tasks、agents、flows 会话", async () => {
  const previousHome = process.env.RELAY_HUB_OPENCLAW_HOME;
  process.env.RELAY_HUB_OPENCLAW_HOME = fixtureRoot;

  try {
    const sessions = await openclawAdapter.listSessions();

    const sessionIds = sessions.map((s) => s.sessionId).sort();
    assert.deepEqual(sessionIds, ["agent-001", "flow-001", "task-001", "task-002", "task-003"]);

    assert.equal(sessions[0].sourceRuntime, "openclaw");
    assert.ok(sessions.every((session) => session.startedAt instanceof Date));
    assert.ok(sessions.every((session) => session.lastActiveAt instanceof Date));
    assert.ok(sessions.every((session) => typeof session.title === "string" && session.title.length > 0));
    assert.ok(sessions.every((session) => typeof session.cwd === "string"));
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_OPENCLAW_HOME;
    } else {
      process.env.RELAY_HUB_OPENCLAW_HOME = previousHome;
    }
  }
});

test("openclawAdapter.listSessions 跳过损坏的文件", async () => {
  const previousHome = process.env.RELAY_HUB_OPENCLAW_HOME;
  process.env.RELAY_HUB_OPENCLAW_HOME = fixtureRoot;

  try {
    const sessions = await openclawAdapter.listSessions();
    const corruptFile = sessions.find((s) => s.sessionId === "corrupt");
    assert.equal(corruptFile, undefined);
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_OPENCLAW_HOME;
    } else {
      process.env.RELAY_HUB_OPENCLAW_HOME = previousHome;
    }
  }
});

test("openclawAdapter.listSessions 目录不存在时返回空数组", async () => {
  const previousHome = process.env.RELAY_HUB_OPENCLAW_HOME;
  process.env.RELAY_HUB_OPENCLAW_HOME = "/nonexistent/openclaw/path";

  try {
    const sessions = await openclawAdapter.listSessions();
    assert.deepEqual(sessions, []);
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_OPENCLAW_HOME;
    } else {
      process.env.RELAY_HUB_OPENCLAW_HOME = previousHome;
    }
  }
});

test("openclawAdapter.listSessions 合并重复 sessionId，避免写库主键冲突", async () => {
  const dir = tmp();
  const tasksDir = path.join(dir, "tasks");
  const flowsDir = path.join(dir, "flows");
  fs.mkdirSync(tasksDir, { recursive: true });
  fs.mkdirSync(flowsDir, { recursive: true });

  fs.writeFileSync(
    path.join(tasksDir, "task-dup.json"),
    JSON.stringify({
      id: "shared-001",
      title: "task duplicate",
      cwd: "/tmp/task",
      lastActiveAt: "2026-04-20T01:00:00.000Z",
    }),
  );
  fs.writeFileSync(
    path.join(flowsDir, "flow-dup.json"),
    JSON.stringify({
      id: "shared-001",
      title: "flow duplicate",
      cwd: "/tmp/flow",
      lastActiveAt: "2026-04-20T02:00:00.000Z",
    }),
  );

  const previousHome = process.env.RELAY_HUB_OPENCLAW_HOME;
  process.env.RELAY_HUB_OPENCLAW_HOME = dir;

  try {
    const sessions = await openclawAdapter.listSessions();
    assert.equal(sessions.length, 1);
    assert.equal(sessions[0]?.sessionId, "shared-001");
    assert.equal(sessions[0]?.title, "flow duplicate");
    assert.ok(sessions[0]?.sourcePath.includes("flow-dup.json"));
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_OPENCLAW_HOME;
    } else {
      process.env.RELAY_HUB_OPENCLAW_HOME = previousHome;
    }
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("openclawAdapter.listSessions 过滤汇总/配置文件和 deleted/reset 残留", async () => {
  const dir = tmp();
  const tasksDir = path.join(dir, "tasks");
  const agentsSessionDir = path.join(dir, "agents", "main", "sessions");
  const agentsConfigDir = path.join(dir, "agents", "main", "agent");
  const flowsDir = path.join(dir, "flows");
  fs.mkdirSync(tasksDir, { recursive: true });
  fs.mkdirSync(agentsSessionDir, { recursive: true });
  fs.mkdirSync(agentsConfigDir, { recursive: true });
  fs.mkdirSync(flowsDir, { recursive: true });

  fs.writeFileSync(
    path.join(tasksDir, "task-001.json"),
    JSON.stringify({
      id: "task-001",
      title: "real task session",
      cwd: "/tmp/task",
      startedAt: "2026-04-22T01:00:00.000Z",
      lastActiveAt: "2026-04-22T02:00:00.000Z",
    }),
  );
  fs.writeFileSync(path.join(agentsSessionDir, "sessions.json"), JSON.stringify({ items: [] }));
  fs.writeFileSync(path.join(agentsConfigDir, "auth-profiles.json"), JSON.stringify({ active: "default" }));
  fs.writeFileSync(path.join(agentsConfigDir, "models.json"), JSON.stringify({ defaultModel: "qwen" }));
  fs.writeFileSync(
    path.join(agentsSessionDir, "old.json.deleted.2026-04-22T03-10-00.885Z"),
    JSON.stringify({ id: "deleted-001", title: "deleted session" }),
  );
  fs.writeFileSync(
    path.join(flowsDir, "old-flow.json.reset.2026-04-22T03-10-00.885Z"),
    JSON.stringify({ id: "reset-001", title: "reset flow session" }),
  );

  const previousHome = process.env.RELAY_HUB_OPENCLAW_HOME;
  process.env.RELAY_HUB_OPENCLAW_HOME = dir;

  try {
    const sessions = await openclawAdapter.listSessions();
    assert.deepEqual(sessions.map((session) => session.sessionId), ["task-001"]);
    assert.equal(sessions[0]?.title, "real task session");
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_OPENCLAW_HOME;
    } else {
      process.env.RELAY_HUB_OPENCLAW_HOME = previousHome;
    }
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("openclawAdapter.listArtifacts 读取 skills、tasks、flows、agents 产物", async () => {
  const previousHome = process.env.RELAY_HUB_OPENCLAW_HOME;
  process.env.RELAY_HUB_OPENCLAW_HOME = fixtureRoot;

  try {
    const artifacts = await openclawAdapter.listArtifacts();

    const artifactNames = artifacts.map((artifact) => artifact.name).sort();
    assert.deepEqual(
      artifactNames,
      ["agent-001.json", "corrupt.json", "flow-001.json", "skill-001.json", "skill-002.yaml", "task-001.json", "task-002.json", "task-003.json"],
    );

    const skillArtifacts = artifacts.filter((artifact) => artifact.kind === "skill");
    const taskArtifacts = artifacts.filter((artifact) => artifact.kind === "task");
    const flowArtifacts = artifacts.filter((artifact) => artifact.kind === "flow");
    const agentArtifacts = artifacts.filter((artifact) => artifact.kind === "agent");

    assert.equal(skillArtifacts.length, 2);
    assert.equal(taskArtifacts.length, 4);
    assert.equal(flowArtifacts.length, 1);
    assert.equal(agentArtifacts.length, 1);

    assert.ok(
      artifacts.every((artifact) => {
        const candidate = artifact as { mtime?: Date; size?: number };
        return candidate.mtime instanceof Date && typeof candidate.size === "number" && candidate.size > 0;
      }),
    );
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_OPENCLAW_HOME;
    } else {
      process.env.RELAY_HUB_OPENCLAW_HOME = previousHome;
    }
  }
});

test("openclawAdapter.listArtifacts 支持按类型过滤", async () => {
  const previousHome = process.env.RELAY_HUB_OPENCLAW_HOME;
  process.env.RELAY_HUB_OPENCLAW_HOME = fixtureRoot;

  try {
    const skills = await openclawAdapter.listArtifacts({ type: "skill" });
    const tasks = await openclawAdapter.listArtifacts({ type: "task" });
    const flows = await openclawAdapter.listArtifacts({ type: "flow" });
    const agents = await openclawAdapter.listArtifacts({ type: "agent" });

    assert.equal(skills.length, 2);
    assert.ok(skills.every((artifact) => artifact.path.includes("/skills/")));

    assert.equal(tasks.length, 4);
    assert.ok(tasks.every((artifact) => artifact.path.includes("/tasks/")));

    assert.equal(flows.length, 1);
    assert.ok(flows.every((artifact) => artifact.path.includes("/flows/")));

    assert.equal(agents.length, 1);
    assert.ok(agents.every((artifact) => artifact.path.includes("/agents/")));
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_OPENCLAW_HOME;
    } else {
      process.env.RELAY_HUB_OPENCLAW_HOME = previousHome;
    }
  }
});

test("openclawAdapter.listArtifacts 按修改时间降序排序", async () => {
  const previousHome = process.env.RELAY_HUB_OPENCLAW_HOME;
  process.env.RELAY_HUB_OPENCLAW_HOME = fixtureRoot;

  try {
    const artifacts = await openclawAdapter.listArtifacts();

    for (let i = 1; i < artifacts.length; i++) {
      const prevMtime = artifacts[i - 1].mtime.getTime();
      const currMtime = artifacts[i].mtime.getTime();
      assert.ok(prevMtime >= currMtime, `Artifacts should be sorted by mtime descending: ${artifacts[i - 1].name} (${prevMtime}) should be >= ${artifacts[i].name} (${currMtime})`);
    }
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_OPENCLAW_HOME;
    } else {
      process.env.RELAY_HUB_OPENCLAW_HOME = previousHome;
    }
  }
});

test("openclawAdapter.listArtifacts 目录不存在时返回空数组", async () => {
  const previousHome = process.env.RELAY_HUB_OPENCLAW_HOME;
  process.env.RELAY_HUB_OPENCLAW_HOME = "/nonexistent/openclaw/path";

  try {
    const artifacts = await openclawAdapter.listArtifacts();
    assert.deepEqual(artifacts, []);
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_OPENCLAW_HOME;
    } else {
      process.env.RELAY_HUB_OPENCLAW_HOME = previousHome;
    }
  }
});
