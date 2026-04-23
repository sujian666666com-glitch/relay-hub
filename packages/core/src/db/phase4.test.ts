import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { RelayDatabase } from "./database.js";

const tmp = (): string => fs.mkdtempSync(path.join(os.tmpdir(), "relay-phase4-"));

test("Phase 4 建库后包含 traces/spans/approval_requests 表", () => {
  const dir = tmp();
  const db = RelayDatabase.create(path.join(dir, "test.db"));
  const tables = db.raw
    .prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
    .all()
    .map((r: any) => r.name);
  assert.ok(tables.includes("traces"));
  assert.ok(tables.includes("spans"));
  assert.ok(tables.includes("approval_requests"));
  db.close();
});

test("Phase 4 relay_steps 含 retry/timeout/idempotency/approval 列", () => {
  const dir = tmp();
  const db = RelayDatabase.create(path.join(dir, "test.db"));
  const cols = (db.raw
    .prepare("PRAGMA table_info(relay_steps)")
    .all() as Array<{ name: string }>).map((r) => r.name);
  for (const expected of [
    "retry_max",
    "retry_backoff_ms",
    "retry_attempt",
    "timeout_ms",
    "idempotency_key",
    "cancelled_at",
    "failure_type",
    "error_code",
    "error_message",
    "requires_approval",
    "approval_id",
  ]) {
    assert.ok(cols.includes(expected), `missing column: ${expected}`);
  }
  db.close();
});

test("Phase 4 ALTER TABLE 迁移幂等：重复 create 不报错且补齐旧库", () => {
  const dir = tmp();
  const file = path.join(dir, "legacy.db");

  // 先用裸 SQL 建一份"旧版" relay_steps（没有 Phase 4 列）
  const raw = new DatabaseSync(file);
  raw.exec(`CREATE TABLE relay_jobs (id TEXT PRIMARY KEY, goal TEXT, status TEXT, created_at TEXT, updated_at TEXT);`);
  raw.exec(`CREATE TABLE relay_steps (
    id TEXT PRIMARY KEY,
    job_id TEXT NOT NULL,
    step_index INTEGER NOT NULL,
    from_runtime TEXT NOT NULL,
    to_runtime TEXT NOT NULL,
    expected_output TEXT NOT NULL DEFAULT '',
    actual_output TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    started_at TEXT,
    finished_at TEXT,
    artifact_paths_json TEXT NOT NULL DEFAULT '[]',
    related_session_ids_json TEXT NOT NULL DEFAULT '[]',
    operator_note TEXT
  );`);
  raw.exec(`CREATE TABLE handoff_packets (
    step_id TEXT PRIMARY KEY,
    template TEXT NOT NULL DEFAULT 'relay-handoff-v1',
    packet_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`);
  raw.close();

  const db1 = RelayDatabase.create(file);
  // 第一次打开应自动 ALTER 加列
  const cols1 = (db1.raw.prepare("PRAGMA table_info(relay_steps)").all() as Array<{ name: string }>)
    .map((r) => r.name);
  assert.ok(cols1.includes("retry_max"));
  assert.ok(cols1.includes("requires_approval"));
  db1.close();

  // 第二次打开应是 no-op（不抛异常）
  const db2 = RelayDatabase.create(file);
  const cols2 = (db2.raw.prepare("PRAGMA table_info(handoff_packets)").all() as Array<{ name: string }>)
    .map((r) => r.name);
  assert.ok(cols2.includes("delivery_status"));
  db2.close();
});

test("Phase 4 traces / spans CRUD", () => {
  const dir = tmp();
  const db = RelayDatabase.create(path.join(dir, "test.db"));
  db.insertTrace({
    trace_id: "t1",
    root_operation: "relay.execute",
    service_name: "relay-service",
    status: "ok",
    started_at: "2026-04-23T10:00:00.000Z",
    ended_at: null,
    duration_ms: null,
    job_id: "job-1",
    attributes_json: "{}",
  });
  db.insertSpan({
    span_id: "s1",
    trace_id: "t1",
    parent_span_id: null,
    operation_name: "relay.execute",
    service_name: "relay-service",
    status: "ok",
    started_at: "2026-04-23T10:00:00.000Z",
    ended_at: "2026-04-23T10:00:01.000Z",
    duration_ms: 1000,
    attributes_json: "{}",
    events_json: "[]",
  });
  assert.equal(db.getTrace("t1")?.job_id, "job-1");
  assert.equal(db.listSpans("t1").length, 1);
  assert.equal(db.listTracesByJob("job-1").length, 1);
  assert.equal(db.listTraces(10).length, 1);
  db.close();
});

test("Phase 4 approval_requests CRUD + 状态过滤", () => {
  const dir = tmp();
  const db = RelayDatabase.create(path.join(dir, "test.db"));

  // 准备一条 job + step，否则 FK 会失败
  db.insertRelayJob({
    id: "job-1",
    goal: "test",
    status: "in_progress",
    created_at: "2026-04-23T10:00:00.000Z",
    updated_at: "2026-04-23T10:00:00.000Z",
    resumed_from_step_id: null,
    replay_of: null,
  });
  db.insertRelayStep({
    id: "step-1",
    job_id: "job-1",
    step_index: 0,
    from_runtime: "claude",
    to_runtime: "codex",
    expected_output: "out",
    actual_output: null,
    status: "in_progress",
    started_at: "2026-04-23T10:00:00.000Z",
    finished_at: null,
    artifact_paths_json: "[]",
    related_session_ids_json: "[]",
    operator_note: null,
    retry_max: 0,
    retry_backoff_ms: 1000,
    retry_attempt: 0,
    timeout_ms: null,
    idempotency_key: null,
    cancelled_at: null,
    failure_type: null,
    error_code: null,
    error_message: null,
    requires_approval: 1,
    approval_id: null,
  });

  db.insertApprovalRequest({
    approval_id: "a1",
    job_id: "job-1",
    step_id: "step-1",
    status: "pending",
    request_reason: "需要人工 review",
    reviewer_note: null,
    original_packet_json: "{}",
    edited_packet_json: null,
    feedback_json: null,
    requested_at: "2026-04-23T10:00:00.000Z",
    resolved_at: null,
  });

  assert.equal(db.getApprovalRequest("a1")?.status, "pending");
  assert.equal(db.getPendingApprovals().length, 1);

  db.updateApprovalRequest({
    approval_id: "a1",
    status: "approved",
    reviewer_note: "ok",
    edited_packet_json: null,
    feedback_json: null,
    resolved_at: "2026-04-23T10:05:00.000Z",
  });
  assert.equal(db.getApprovalRequest("a1")?.status, "approved");
  assert.equal(db.listApprovalRequests({ jobId: "job-1" }).length, 1);
  assert.equal(db.listApprovalRequests({ status: "approved" }).length, 1);
  assert.equal(db.getPendingApprovals().length, 0);

  db.close();
});

test("Phase 4 handoff_packets delivery_status 默认值与更新", () => {
  const dir = tmp();
  const db = RelayDatabase.create(path.join(dir, "test.db"));
  db.insertRelayJob({
    id: "j1",
    goal: "g",
    status: "in_progress",
    created_at: "2026-04-23T10:00:00.000Z",
    updated_at: "2026-04-23T10:00:00.000Z",
    resumed_from_step_id: null,
    replay_of: null,
  });
  db.insertRelayStep({
    id: "st1",
    job_id: "j1",
    step_index: 0,
    from_runtime: "claude",
    to_runtime: "codex",
    expected_output: "o",
    actual_output: null,
    status: "in_progress",
    started_at: null,
    finished_at: null,
    artifact_paths_json: "[]",
    related_session_ids_json: "[]",
    operator_note: null,
    retry_max: 0,
    retry_backoff_ms: 1000,
    retry_attempt: 0,
    timeout_ms: null,
    idempotency_key: null,
    cancelled_at: null,
    failure_type: null,
    error_code: null,
    error_message: null,
    requires_approval: 0,
    approval_id: null,
  });
  db.upsertHandoffPacket({
    step_id: "st1",
    template: "relay-handoff-v1",
    packet_json: "{}",
    created_at: "2026-04-23T10:00:00.000Z",
    updated_at: "2026-04-23T10:00:00.000Z",
    delivery_status: "pending",
    delivered_at: null,
    acknowledged_at: null,
  });
  db.updateHandoffPacketDelivery({
    step_id: "st1",
    delivery_status: "acknowledged",
    delivered_at: "2026-04-23T10:01:00.000Z",
    acknowledged_at: "2026-04-23T10:01:30.000Z",
    updated_at: "2026-04-23T10:01:30.000Z",
  });
  const row = db.getHandoffPacket("st1")!;
  assert.equal(row.delivery_status, "acknowledged");
  assert.equal(row.delivered_at, "2026-04-23T10:01:00.000Z");
  db.close();
});
