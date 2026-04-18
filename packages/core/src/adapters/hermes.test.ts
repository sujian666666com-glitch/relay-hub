import assert from "node:assert/strict";
import test from "node:test";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hermesAdapter } from "./hermes";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixtureRoot = path.join(__dirname, "__fixtures__", "hermes");

test("hermesAdapter.listSessions 读取会话文件并解析", async () => {
  const previousHome = process.env.RELAY_HUB_HERMES_HOME;
  process.env.RELAY_HUB_HERMES_HOME = fixtureRoot;

  try {
    const sessions = await hermesAdapter.listSessions();

    assert.equal(sessions.length, 2, "应该解析出2个有效会话");

    const session1 = sessions.find((s) => s.sessionId === "session-abc123");
    assert.ok(session1, "应该找到 session-abc123");
    assert.equal(session1?.title, "Implementation session");
    assert.equal(session1?.cwd, "/home/user/project");
    assert.equal(session1?.messageCount, 42);
    assert.deepEqual(session1?.tags, ["feature", "implement"]);
    assert.equal(session1?.sourceRuntime, "hermes");

    const session2 = sessions.find((s) => s.sessionId === "session-def456");
    assert.ok(session2, "应该找到 session-def456");
    assert.equal(session2?.title, "Debugging session");
    assert.equal(session2?.messageCount, 15);
    assert.deepEqual(session2?.tags, ["bug", "debug"]);
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_HERMES_HOME;
    } else {
      process.env.RELAY_HUB_HERMES_HOME = previousHome;
    }
  }
});

test("hermesAdapter.listSessions 忽略损坏的会话文件", async () => {
  const previousHome = process.env.RELAY_HUB_HERMES_HOME;
  process.env.RELAY_HUB_HERMES_HOME = fixtureRoot;

  try {
    const sessions = await hermesAdapter.listSessions();

    // corrupt.json 文件应该被忽略，不抛出错误
    assert.equal(sessions.length, 2);
    assert.ok(sessions.every((s) => s.sessionId !== "corrupt"));
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_HERMES_HOME;
    } else {
      process.env.RELAY_HUB_HERMES_HOME = previousHome;
    }
  }
});

test("hermesAdapter.listArtifacts 扫描 skills 和 config 目录", async () => {
  const previousHome = process.env.RELAY_HUB_HERMES_HOME;
  process.env.RELAY_HUB_HERMES_HOME = fixtureRoot;

  try {
    const artifacts = await hermesAdapter.listArtifacts();

    assert.deepEqual(
      artifacts.map((artifact) => artifact.name).sort(),
      ["analysis.ts", "deep-thinker.ts", "deploy.json", "generator.js", "settings.yaml"],
    );

    const skillArtifacts = artifacts.filter((artifact) => artifact.kind === "skill");
    const configArtifacts = artifacts.filter((artifact) => artifact.kind === "config");

    assert.equal(skillArtifacts.length, 3, "应该找到3个技能文件（包括嵌套的）");
    assert.equal(configArtifacts.length, 2, "应该找到2个配置文件");

    assert.ok(
      artifacts.every((artifact) => {
        return artifact.mtime instanceof Date && typeof artifact.size === "number" && artifact.size > 0;
      }),
      "所有产物应该有有效的 mtime 和 size",
    );

    assert.ok(
      artifacts.every((artifact) => artifact.sourceRuntime === "hermes"),
      "所有产物应该标记为 hermes runtime",
    );
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_HERMES_HOME;
    } else {
      process.env.RELAY_HUB_HERMES_HOME = previousHome;
    }
  }
});

test("hermesAdapter.listArtifacts 支持按 skill/config 过滤", async () => {
  const previousHome = process.env.RELAY_HUB_HERMES_HOME;
  process.env.RELAY_HUB_HERMES_HOME = fixtureRoot;

  try {
    const skills = await hermesAdapter.listArtifacts({ type: "skill" });
    const configs = await hermesAdapter.listArtifacts({ type: "config" });

    assert.equal(skills.length, 3);
    assert.ok(skills.every((artifact) => artifact.path.includes("/skills/") || artifact.path.includes("/nested-skills/")));

    assert.equal(configs.length, 2);
    assert.ok(configs.every((artifact) => artifact.path.includes("/config/")));
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_HERMES_HOME;
    } else {
      process.env.RELAY_HUB_HERMES_HOME = previousHome;
    }
  }
});

test("hermesAdapter.listArtifacts 按 mtime 降序排序", async () => {
  const previousHome = process.env.RELAY_HUB_HERMES_HOME;
  process.env.RELAY_HUB_HERMES_HOME = fixtureRoot;

  try {
    const artifacts = await hermesAdapter.listArtifacts();

    for (let i = 1; i < artifacts.length; i++) {
      const current = artifacts[i].mtime.getTime();
      const previous = artifacts[i - 1].mtime.getTime();
      assert.ok(current <= previous, `产物应该按 mtime 降序排序: ${artifacts[i].name} (current=${current}) <= ${artifacts[i-1].name} (previous=${previous})`);
    }
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_HERMES_HOME;
    } else {
      process.env.RELAY_HUB_HERMES_HOME = previousHome;
    }
  }
});

test("hermesAdapter.listSessions 处理不存在的目录", async () => {
  const previousHome = process.env.RELAY_HUB_HERMES_HOME;
  process.env.RELAY_HUB_HERMES_HOME = "/nonexistent/hermes/directory";

  try {
    const sessions = await hermesAdapter.listSessions();
    assert.equal(sessions.length, 0, "不存在的目录应该返回空数组");
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_HERMES_HOME;
    } else {
      process.env.RELAY_HUB_HERMES_HOME = previousHome;
    }
  }
});

test("hermesAdapter.listArtifacts 处理不存在的目录", async () => {
  const previousHome = process.env.RELAY_HUB_HERMES_HOME;
  process.env.RELAY_HUB_HERMES_HOME = "/nonexistent/hermes/directory";

  try {
    const artifacts = await hermesAdapter.listArtifacts();
    assert.equal(artifacts.length, 0, "不存在的目录应该返回空数组");
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_HERMES_HOME;
    } else {
      process.env.RELAY_HUB_HERMES_HOME = previousHome;
    }
  }
});
