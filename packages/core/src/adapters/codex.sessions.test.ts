import assert from "node:assert/strict";
import test from "node:test";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { codexAdapter } from "./codex";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixtureRoot = path.join(__dirname, "__fixtures__", "codex");

test("codexAdapter.listSessions 读取 session_index.jsonl 并返回会话摘要", async () => {
  const previousHome = process.env.RELAY_HUB_CODEX_HOME;
  process.env.RELAY_HUB_CODEX_HOME = fixtureRoot;

  try {
    const sessions = await codexAdapter.listSessions();

    // Should return 3 sessions (we have 3 session files in fixtures)
    assert.equal(sessions.length, 3);

    // Verify session structure
    const session = sessions[0];
    assert.equal(session.sourceRuntime, "codex");
    assert.equal(typeof session.sessionId, "string");
    assert.equal(typeof session.title, "string");
    assert.equal(typeof session.cwd, "string");
    assert.ok(session.cwd.startsWith("/Users/ik"));
    assert.equal(typeof session.projectPath, "string");
    assert.ok(session.sourcePath.endsWith(".jsonl"));
    assert.ok(session.startedAt instanceof Date);
    assert.ok(session.lastActiveAt instanceof Date);
    assert.equal(typeof session.messageCount, "number");
    assert.ok(Array.isArray(session.tags));

    // Verify titles come from thread_name
    assert.ok(
      sessions.some((s) => s.title === "Verify project access"),
      "Should have session with title from thread_name",
    );
    assert.ok(
      sessions.some((s) => s.title === "分析 skill 流程"),
      "Should have session with Chinese title",
    );
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_CODEX_HOME;
    } else {
      process.env.RELAY_HUB_CODEX_HOME = previousHome;
    }
  }
});

test("codexAdapter.listSessions 跳过损坏的 JSON 行", async () => {
  const previousHome = process.env.RELAY_HUB_CODEX_HOME;
  process.env.RELAY_HUB_CODEX_HOME = fixtureRoot;

  try {
    const sessions = await codexAdapter.listSessions();

    // session_index.jsonl has 7 lines but 1 is corrupt and 3 sessions have files
    // Should only return sessions that have corresponding session files
    assert.equal(sessions.length, 3);
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_CODEX_HOME;
    } else {
      process.env.RELAY_HUB_CODEX_HOME = previousHome;
    }
  }
});

test("codexAdapter.listSessions 当 session_index 不存在时返回空数组", async () => {
  const previousHome = process.env.RELAY_HUB_CODEX_HOME;
  process.env.RELAY_HUB_CODEX_HOME = "/nonexistent/codex";

  try {
    const sessions = await codexAdapter.listSessions();
    assert.equal(sessions.length, 0);
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_CODEX_HOME;
    } else {
      process.env.RELAY_HUB_CODEX_HOME = previousHome;
    }
  }
});

test("codexAdapter.listSessions 提取消息计数", async () => {
  const previousHome = process.env.RELAY_HUB_CODEX_HOME;
  process.env.RELAY_HUB_CODEX_HOME = fixtureRoot;

  try {
    const sessions = await codexAdapter.listSessions();

    // Each session file has 2 lines: 1 cwd + 1 message
    assert.ok(sessions.every((s) => s.messageCount === 1));
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_CODEX_HOME;
    } else {
      process.env.RELAY_HUB_CODEX_HOME = previousHome;
    }
  }
});
