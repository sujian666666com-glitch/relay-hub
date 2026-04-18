import assert from "node:assert/strict";
import test from "node:test";
import {
  ARTIFACT_KINDS,
  type ArtifactKind,
  type ArtifactRef,
  type SessionSummary,
} from "../index";

test("SessionSummary 契约包含 Phase 2 索引字段", () => {
  const session: SessionSummary = {
    sourceRuntime: "hermes",
    sessionId: "session-1",
    title: "Hermes session",
    cwd: "/tmp/workspace",
    projectPath: "/tmp/project",
    sourcePath: "/tmp/project/sessions/session-1.jsonl",
    sourceMtime: new Date("2026-04-18T12:00:00.000Z"),
    sourceHash: "sha256:session",
    startedAt: new Date("2026-04-18T11:00:00.000Z"),
    lastActiveAt: new Date("2026-04-18T12:30:00.000Z"),
    messageCount: 42,
    tags: ["phase2", "relay-hub"],
  };

  assert.equal(session.sourcePath, "/tmp/project/sessions/session-1.jsonl");
  assert.equal(session.messageCount, 42);
  assert.equal(session.sourceHash, "sha256:session");
});

test("ArtifactRef 契约包含 kind 与文件元信息字段", () => {
  const kind: ArtifactKind = "command";
  const artifact: ArtifactRef = {
    kind,
    sourceRuntime: "hermes",
    path: "/tmp/project/prompts/phase2.md",
    name: "phase2.md",
    description: "Phase 2 prompt",
    relatedSessionId: "session-1",
    relatedJobId: "job-1",
    createdAt: new Date("2026-04-18T11:30:00.000Z"),
    lastUsedAt: new Date("2026-04-18T12:30:00.000Z"),
    mtime: new Date("2026-04-18T12:31:00.000Z"),
    size: 2048,
    hash: "sha256:artifact",
    metadata: { category: "prompt" },
  };

  assert.equal(artifact.kind, "command");
  assert.equal(artifact.size, 2048);
  assert.equal(artifact.hash, "sha256:artifact");
});

test("ARTIFACT_KINDS 暴露第二阶段统一种类枚举", () => {
  assert.deepEqual(ARTIFACT_KINDS, [
    "skill",
    "prompt",
    "task",
    "log",
    "flow",
    "agent",
    "command",
    "config",
  ]);
});
