import assert from "node:assert/strict";
import test from "node:test";
import type { RuntimeSnapshot } from "../models";
import { discoverRuntimeSnapshots } from "./index";
import type { RuntimeAdapter } from "./base";

function createSnapshot(runtimeId: RuntimeSnapshot["runtimeId"]): RuntimeSnapshot {
  return {
    runtimeId,
    status: "idle",
    version: "test",
    installPath: `/tmp/${runtimeId}`,
    capabilities: [],
    lastActiveAt: new Date(0),
    sourceAvailability: {},
    configSummary: {
      installed: true,
    },
  };
}

function createTestAdapter(discover: RuntimeAdapter["discover"]): RuntimeAdapter {
  return {
    discover,
    async listSessions() {
      return [];
    },
    async readSession() {
      return null;
    },
    async listArtifacts() {
      return [];
    },
    async health() {
      return { status: "healthy" };
    },
  };
}

test("discoverRuntimeSnapshots 聚合可用 adapter 结果", async () => {
  const snapshots = await discoverRuntimeSnapshots([
    {
      runtimeId: "claude",
      adapter: createTestAdapter(async () => createSnapshot("claude")),
    },
    {
      runtimeId: "codex",
      adapter: createTestAdapter(async () => createSnapshot("codex")),
    },
  ]);

  assert.deepEqual(
    snapshots.map((snapshot) => snapshot.runtimeId),
    ["claude", "codex"],
  );
});

test("discoverRuntimeSnapshots 隔离单个 adapter 失败", async () => {
  const snapshots = await discoverRuntimeSnapshots([
    {
      runtimeId: "claude",
      adapter: createTestAdapter(async () => createSnapshot("claude")),
    },
    {
      runtimeId: "codex",
      adapter: createTestAdapter(async () => {
        throw new Error("boom");
      }),
    },
    {
      runtimeId: "openclaw",
      adapter: createTestAdapter(async () => createSnapshot("openclaw")),
    },
  ]);

  assert.deepEqual(
    snapshots.map((snapshot) => snapshot.runtimeId),
    ["claude", "openclaw"],
  );
});
