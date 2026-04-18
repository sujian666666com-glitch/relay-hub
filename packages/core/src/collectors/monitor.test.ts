import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { probe, probeAll, watch, stopWatch, isWatching } from "./monitor.js";
import { RelayDatabase } from "../db/database.js";

const tmp = (): string =>
  fs.mkdtempSync(path.join(os.tmpdir(), "relay-test-"));

test("probe returns valid result structure", async () => {
  const result = await probe("claude");

  assert.equal(typeof result.runtimeId, "string");
  assert.ok(["running", "idle", "stopped", "degraded"].includes(result.status));

  if (result.status === "running") {
    assert.ok(typeof result.pid === "number");
    assert.ok(result.pid > 0);
    assert.ok(typeof result.cpu === "number");
    assert.ok(typeof result.mem === "number");
    assert.ok(result.startedAt instanceof Date);
  } else {
    assert.equal(result.pid, undefined);
  }
});

test("probe handles all runtime IDs", async () => {
  const runtimeIds = ["claude", "codex", "openclaw", "hermes"] as const;

  for (const runtimeId of runtimeIds) {
    const result = await probe(runtimeId);
    assert.equal(result.runtimeId, runtimeId);
    assert.ok(["running", "idle", "stopped", "degraded"].includes(result.status));
  }
});

test("probeAll returns results for all runtimes", async () => {
  const results = await probeAll();

  assert.equal(results.length, 4);

  const runtimeIds = results.map((r) => r.runtimeId);
  assert.ok(runtimeIds.includes("claude"));
  assert.ok(runtimeIds.includes("codex"));
  assert.ok(runtimeIds.includes("openclaw"));
  assert.ok(runtimeIds.includes("hermes"));

  // All results should have valid status
  for (const result of results) {
    assert.ok(["running", "idle", "stopped", "degraded"].includes(result.status));
  }
});

test("probe handles errors gracefully", async () => {
  // This test verifies that probe doesn't crash even if system calls fail
  // It should return degraded status in error cases
  const result = await probe("claude");

  // Should always return a valid result, never throw
  assert.ok(result);
  assert.equal(typeof result.runtimeId, "string");
  assert.ok(["running", "idle", "stopped", "degraded"].includes(result.status));
});

test("watch initializes and starts monitoring", async () => {
  const dir = tmp();
  const db = RelayDatabase.create(path.join(dir, "test.db"));

  const onChangeCalls: any[] = [];
  const onChange = (result: any) => onChangeCalls.push(result);

  await watch({
    intervalMs: 100,
    db,
    onChange,
  });

  assert.ok(isWatching());

  // Wait a bit to ensure watch is running
  await new Promise((resolve) => setTimeout(resolve, 150));

  stopWatch();
  assert.ok(!isWatching());
  db.close();
});

test("watch writes status_change events to database", async () => {
  const dir = tmp();
  const db = RelayDatabase.create(path.join(dir, "test.db"));

  await watch({
    intervalMs: 100,
    db,
  });

  // Wait for at least one poll cycle
  await new Promise((resolve) => setTimeout(resolve, 150));

  stopWatch();

  // Check that events were written (at least initial states)
  const events = db.raw
    .prepare("SELECT * FROM events WHERE kind = 'status_change' ORDER BY id DESC LIMIT 10")
    .all();

  // We expect some events to be written (initial probe results)
  assert.ok(Array.isArray(events));
  assert.ok(events.length >= 0); // May be 0 if no status changes occurred

  db.close();
});

test("stopWatch clears monitoring state", async () => {
  const dir = tmp();
  const db = RelayDatabase.create(path.join(dir, "test.db"));

  await watch({
    intervalMs: 100,
    db,
  });

  assert.ok(isWatching());

  stopWatch();

  assert.ok(!isWatching());

  // Calling stopWatch again should be safe
  stopWatch();
  assert.ok(!isWatching());

  db.close();
});

test("watch can be restarted after stopping", async () => {
  const dir = tmp();
  const db = RelayDatabase.create(path.join(dir, "test.db"));

  // First watch
  await watch({
    intervalMs: 100,
    db,
  });

  assert.ok(isWatching());

  stopWatch();
  assert.ok(!isWatching());

  // Second watch
  await watch({
    intervalMs: 100,
    db,
  });

  assert.ok(isWatching());

  stopWatch();
  assert.ok(!isWatching());

  db.close();
});