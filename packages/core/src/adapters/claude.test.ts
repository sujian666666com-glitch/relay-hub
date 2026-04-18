import assert from "node:assert/strict";
import test from "node:test";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { claudeAdapter } from "./claude";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixtureRoot = path.join(__dirname, "__fixtures__", "claude");

test("claudeAdapter.listSessions 读取 sessions 目录", async () => {
  const previousHome = process.env.RELAY_HUB_CLAUDE_HOME;
  process.env.RELAY_HUB_CLAUDE_HOME = fixtureRoot;

  try {
    const sessions = await claudeAdapter.listSessions();

    assert.equal(sessions.length, 2);
    assert.deepEqual(
      sessions.map((session) => session.sessionId).sort(),
      ["session-1234", "session-dir-5678"],
    );

    const session1234 = sessions.find((session) => session.sessionId === "session-1234");
    assert.ok(session1234);
    assert.equal(session1234.title, "Feature Implementation Session");
    assert.equal(session1234.cwd, "/Users/ik/Desktop/team");
    assert.equal(session1234.messageCount, 45);
    assert.deepEqual(session1234.tags, ["feature", "implementation"]);

    const sessionDir5678 = sessions.find((session) => session.sessionId === "session-dir-5678");
    assert.ok(sessionDir5678);
    assert.equal(sessionDir5678.title, "Debug Session");
    assert.equal(sessionDir5678.cwd, "/Users/ik/other-project");
    assert.equal(sessionDir5678.messageCount, 23);
    assert.deepEqual(sessionDir5678.tags, ["debug", "bugfix"]);
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_CLAUDE_HOME;
    } else {
      process.env.RELAY_HUB_CLAUDE_HOME = previousHome;
    }
  }
});

test("claudeAdapter.listSessions 跳过损坏的 JSON", async () => {
  const previousHome = process.env.RELAY_HUB_CLAUDE_HOME;
  process.env.RELAY_HUB_CLAUDE_HOME = fixtureRoot;

  try {
    const sessions = await claudeAdapter.listSessions();
    assert.equal(sessions.length, 2);
    assert.ok(!sessions.some((session) => session.sessionId === "corrupt-session"));
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_CLAUDE_HOME;
    } else {
      process.env.RELAY_HUB_CLAUDE_HOME = previousHome;
    }
  }
});

test("claudeAdapter.listSessions 处理不存在的目录", async () => {
  const previousHome = process.env.RELAY_HUB_CLAUDE_HOME;
  process.env.RELAY_HUB_CLAUDE_HOME = "/nonexistent/directory";

  try {
    const sessions = await claudeAdapter.listSessions();
    assert.equal(sessions.length, 0);
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_CLAUDE_HOME;
    } else {
      process.env.RELAY_HUB_CLAUDE_HOME = previousHome;
    }
  }
});

test("claudeAdapter.listArtifacts 读取 skills/prompts/agents/commands 产物", async () => {
  const previousHome = process.env.RELAY_HUB_CLAUDE_HOME;
  process.env.RELAY_HUB_CLAUDE_HOME = fixtureRoot;

  try {
    const artifacts = await claudeAdapter.listArtifacts();

    assert.deepEqual(
      artifacts.map((artifact) => artifact.name).sort(),
      ["advanced-skill.ts", "code-refactor.md", "code-review.md", "deploy.sh", "system-prompt.md", "test-agent.json"],
    );

    const skillArtifacts = artifacts.filter((artifact) => artifact.kind === "skill");
    const promptArtifacts = artifacts.filter((artifact) => artifact.kind === "prompt");
    const agentArtifacts = artifacts.filter((artifact) => artifact.kind === "agent");
    const commandArtifacts = artifacts.filter((artifact) => artifact.kind === "command");

    assert.equal(skillArtifacts.length, 2);
    assert.equal(promptArtifacts.length, 2);
    assert.equal(agentArtifacts.length, 1);
    assert.equal(commandArtifacts.length, 1);

    assert.ok(
      artifacts.every((artifact) => {
        const candidate = artifact as { mtime?: Date; size?: number };
        return candidate.mtime instanceof Date && typeof candidate.size === "number" && candidate.size > 0;
      }),
    );
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_CLAUDE_HOME;
    } else {
      process.env.RELAY_HUB_CLAUDE_HOME = previousHome;
    }
  }
});

test("claudeAdapter.listArtifacts 支持按 skill/prompt/agent/command 过滤", async () => {
  const previousHome = process.env.RELAY_HUB_CLAUDE_HOME;
  process.env.RELAY_HUB_CLAUDE_HOME = fixtureRoot;

  try {
    const skills = await claudeAdapter.listArtifacts({ type: "skill" });
    const prompts = await claudeAdapter.listArtifacts({ type: "prompt" });
    const agents = await claudeAdapter.listArtifacts({ type: "agent" });
    const commands = await claudeAdapter.listArtifacts({ type: "command" });

    assert.equal(skills.length, 2);
    assert.ok(skills.every((artifact) => artifact.path.includes("/skills/")));

    assert.equal(prompts.length, 2);
    assert.ok(prompts.every((artifact) => artifact.path.includes("/prompts/")));

    assert.equal(agents.length, 1);
    assert.ok(agents.some((artifact) => artifact.name === "test-agent.json"));

    assert.equal(commands.length, 1);
    assert.ok(commands.some((artifact) => artifact.name === "deploy.sh"));
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_CLAUDE_HOME;
    } else {
      process.env.RELAY_HUB_CLAUDE_HOME = previousHome;
    }
  }
});

test("claudeAdapter.listArtifacts 处理不存在的目录", async () => {
  const previousHome = process.env.RELAY_HUB_CLAUDE_HOME;
  process.env.RELAY_HUB_CLAUDE_HOME = "/nonexistent/directory";

  try {
    const artifacts = await claudeAdapter.listArtifacts();
    assert.equal(artifacts.length, 0);
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_CLAUDE_HOME;
    } else {
      process.env.RELAY_HUB_CLAUDE_HOME = previousHome;
    }
  }
});

test("claudeAdapter.listArtifacts 按 mtime 降序排序", async () => {
  const previousHome = process.env.RELAY_HUB_CLAUDE_HOME;
  process.env.RELAY_HUB_CLAUDE_HOME = fixtureRoot;

  try {
    const artifacts = await claudeAdapter.listArtifacts();

    for (let i = 1; i < artifacts.length; i++) {
      const prevTime = artifacts[i - 1].mtime.getTime();
      const currTime = artifacts[i].mtime.getTime();
      assert.ok(prevTime >= currTime, `Artifacts should be sorted by mtime descending`);
    }
  } finally {
    if (previousHome === undefined) {
      delete process.env.RELAY_HUB_CLAUDE_HOME;
    } else {
      process.env.RELAY_HUB_CLAUDE_HOME = previousHome;
    }
  }
});
