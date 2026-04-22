import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { RelayDatabase } from "./database.js";

const tmp = (): string =>
  fs.mkdtempSync(path.join(os.tmpdir(), "relay-test-"));


test("建库后包含 Phase 2 与 Phase 3 所需表", () => {
  const dir = tmp();
  const db = RelayDatabase.create(path.join(dir, "test.db"));

  const tables = db.raw
    .prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
    .all()
    .map((r: any) => r.name);

  assert.ok(tables.includes("sessions"));
  assert.ok(tables.includes("artifacts"));
  assert.ok(tables.includes("events"));
  assert.ok(tables.includes("sync_cursor"));
  assert.ok(tables.includes("relay_jobs"));
  assert.ok(tables.includes("relay_steps"));
  assert.ok(tables.includes("handoff_packets"));
  db.close();
});

test("upsertSession 插入 + 重复 upsert 幂等", () => {
  const dir = tmp();
  const db = RelayDatabase.create(path.join(dir, "test.db"));

  const row = {
    id: "s1",
    runtime_id: "claude",
    title: "test session",
    started_at: "2026-04-18T00:00:00Z",
    last_active_at: "2026-04-18T01:00:00Z",
    message_count: 5,
    source_path: "/tmp/claude/session-1.json",
    source_mtime: "2026-04-18T01:00:00Z",
    source_hash: "abc123",
  };

  db.upsertSession(row);

  const after1 = db.raw.prepare("SELECT COUNT(*) as c FROM sessions").get() as any;
  assert.equal(after1.c, 1);

  db.upsertSession({ ...row, title: "updated title", message_count: 10 });

  const after2 = db.raw.prepare("SELECT COUNT(*) as c FROM sessions").get() as any;
  assert.equal(after2.c, 1);

  const updated = db.raw.prepare("SELECT title, message_count FROM sessions WHERE id = 's1'").get() as any;
  assert.equal(updated.title, "updated title");
  assert.equal(updated.message_count, 10);
  db.close();
});

test("upsertArtifact 插入 + 重复 upsert 幂等", () => {
  const dir = tmp();
  const db = RelayDatabase.create(path.join(dir, "test.db"));

  const row = {
    id: "a1",
    runtime_id: "codex",
    kind: "log",
    name: "output.txt",
    path: "/tmp/codex/output.txt",
    mtime: "2026-04-18T00:00:00Z",
    size: 1024,
    hash: "def456",
  };

  db.upsertArtifact(row);

  const after1 = db.raw.prepare("SELECT COUNT(*) as c FROM artifacts").get() as any;
  assert.equal(after1.c, 1);

  db.upsertArtifact({ ...row, size: 2048, hash: "ghi789" });

  const after2 = db.raw.prepare("SELECT COUNT(*) as c FROM artifacts").get() as any;
  assert.equal(after2.c, 1);

  const updated = db.raw.prepare("SELECT size, hash FROM artifacts WHERE id = 'a1'").get() as any;
  assert.equal(updated.size, 2048);
  assert.equal(updated.hash, "ghi789");
  db.close();
});

test("insertEvent 返回自增 ID", () => {
  const dir = tmp();
  const db = RelayDatabase.create(path.join(dir, "test.db"));

  const id1 = db.insertEvent({
    runtime_id: "claude",
    kind: "tool_call",
    payload_json: '{"tool":"Read"}',
    occurred_at: "2026-04-18T00:00:00Z",
  });

  const id2 = db.insertEvent({
    runtime_id: "codex",
    kind: "message",
    payload_json: '{"text":"hello"}',
    occurred_at: "2026-04-18T00:01:00Z",
  });

  assert.ok(id2 > id1);
  db.close();
});

test("getCursor / setCursor 读写 + 幂等更新", () => {
  const dir = tmp();
  const db = RelayDatabase.create(path.join(dir, "test.db"));

  assert.equal(db.getCursor("claude:sessions"), undefined);

  db.setCursor({
    scope: "claude:sessions",
    last_scan_at: "2026-04-18T00:00:00Z",
    last_mtime: "2026-04-18T00:00:00Z",
    last_hash: "h1",
  });

  const c1 = db.getCursor("claude:sessions")!;
  assert.equal(c1.last_hash, "h1");

  db.setCursor({
    scope: "claude:sessions",
    last_scan_at: "2026-04-18T01:00:00Z",
    last_mtime: "2026-04-18T01:00:00Z",
    last_hash: "h2",
  });

  const c2 = db.getCursor("claude:sessions")!;
  assert.equal(c2.last_hash, "h2");

  const count = db.raw.prepare("SELECT COUNT(*) as c FROM sync_cursor").get() as any;
  assert.equal(count.c, 1);
  db.close();
});
