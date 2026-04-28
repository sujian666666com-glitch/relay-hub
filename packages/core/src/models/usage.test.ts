import assert from "node:assert/strict";
import test from "node:test";
import {
  buildUsageSummary,
  normalizeOpenUsageSnapshots,
  normalizeUsageSnapshotStatus,
  sanitizeUsageStringMap,
} from "./usage.js";

test("normalizeUsageSnapshotStatus maps OpenUsage statuses", () => {
  assert.equal(normalizeUsageSnapshotStatus("OK"), "ok");
  assert.equal(normalizeUsageSnapshotStatus("NEAR_LIMIT"), "near_limit");
  assert.equal(normalizeUsageSnapshotStatus("LIMITED"), "limited");
  assert.equal(normalizeUsageSnapshotStatus("AUTH_REQUIRED"), "auth_required");
  assert.equal(normalizeUsageSnapshotStatus("unexpected"), "unknown");
});

test("sanitizeUsageStringMap removes sensitive fields", () => {
  assert.deepEqual(
    sanitizeUsageStringMap({
      plan: "pro",
      api_key: "sk-secret",
      access_token: "token",
      account_email: "user@example.com",
    }),
    {
      plan: "pro",
      account_email: "user@example.com",
    },
  );
});

test("normalizeOpenUsageSnapshots converts metrics and hides sensitive metadata", () => {
  const snapshots = normalizeOpenUsageSnapshots({
    "codex-default": {
      provider_id: "codex",
      account_id: "default",
      timestamp: "2026-04-28T08:00:00Z",
      status: "NEAR_LIMIT",
      metrics: {
        requests: {
          used: 75,
          limit: 100,
          remaining: 25,
          unit: "requests",
          window: "1d",
        },
      },
      resets: {
        requests_reset: "2026-04-29T00:00:00Z",
      },
      attributes: {
        plan: "team",
        token: "secret",
      },
      diagnostics: {
        note: "from test",
      },
    },
  });

  assert.equal(snapshots.length, 1);
  assert.equal(snapshots[0]?.snapshotId, "codex:default");
  assert.equal(snapshots[0]?.status, "near_limit");
  assert.equal(snapshots[0]?.metrics.requests?.percentUsed, 75);
  assert.equal(snapshots[0]?.metrics.requests?.percentRemaining, 25);
  assert.deepEqual(snapshots[0]?.attributes, { plan: "team" });
});

test("buildUsageSummary counts provider statuses", () => {
  const snapshots = normalizeOpenUsageSnapshots({
    ok: { provider_id: "codex", account_id: "a", status: "OK" },
    limited: { provider_id: "claude_code", account_id: "b", status: "LIMITED" },
    auth: { provider_id: "cursor", account_id: "c", status: "AUTH_REQUIRED" },
    error: { provider_id: "cursor", account_id: "d", status: "ERROR" },
  });

  const summary = buildUsageSummary(snapshots);

  assert.equal(summary.totalSnapshots, 4);
  assert.equal(summary.okSnapshots, 1);
  assert.equal(summary.limitedSnapshots, 1);
  assert.equal(summary.authRequiredSnapshots, 1);
  assert.equal(summary.errorSnapshots, 1);
  assert.deepEqual(summary.providers, ["claude_code", "codex", "cursor"]);
});
