import fs from "node:fs";
import { DatabaseSync, type SQLInputValue, type StatementSync } from "node:sqlite";
import os from "node:os";
import path from "node:path";
import { PHASE4_ALTER_COLUMNS, SCHEMA_SQL } from "./schema";

const DEFAULT_DB_DIR = path.join(os.homedir(), ".relay-hub");
const DEFAULT_DB_NAME = "relay-hub.db";

export interface SessionRow {
  id: string;
  runtime_id: string;
  title: string;
  started_at: string;
  last_active_at: string;
  message_count: number;
  source_path: string;
  source_mtime: string;
  source_hash: string;
}

export interface ArtifactRow {
  id: string;
  runtime_id: string;
  kind: string;
  name: string;
  path: string;
  mtime: string;
  size: number;
  hash: string;
}

export interface EventRow {
  id: number;
  runtime_id: string;
  kind: string;
  payload_json: string;
  occurred_at: string;
}

export interface SyncCursorRow {
  scope: string;
  last_scan_at: string;
  last_mtime: string;
  last_hash: string;
}

export interface RelayJobRow {
  id: string;
  goal: string;
  status: string;
  created_at: string;
  updated_at: string;
  resumed_from_step_id: string | null;
  replay_of: string | null;
}

export interface RelayStepRow {
  id: string;
  job_id: string;
  step_index: number;
  from_runtime: string;
  to_runtime: string;
  expected_output: string;
  actual_output: string | null;
  status: string;
  started_at: string | null;
  finished_at: string | null;
  artifact_paths_json: string;
  related_session_ids_json: string;
  operator_note: string | null;
  retry_max: number;
  retry_backoff_ms: number;
  retry_attempt: number;
  timeout_ms: number | null;
  idempotency_key: string | null;
  cancelled_at: string | null;
  failure_type: string | null;
  error_code: string | null;
  error_message: string | null;
  requires_approval: number;
  approval_id: string | null;
}

export interface HandoffPacketRow {
  step_id: string;
  template: string;
  packet_json: string;
  created_at: string;
  updated_at: string;
  delivery_status: string;
  delivered_at: string | null;
  acknowledged_at: string | null;
}

export interface TraceRow {
  trace_id: string;
  root_operation: string;
  service_name: string;
  status: string;
  started_at: string;
  ended_at: string | null;
  duration_ms: number | null;
  job_id: string | null;
  attributes_json: string;
}

export interface SpanRow {
  span_id: string;
  trace_id: string;
  parent_span_id: string | null;
  operation_name: string;
  service_name: string;
  status: string;
  started_at: string;
  ended_at: string | null;
  duration_ms: number | null;
  attributes_json: string;
  events_json: string;
}

export interface ApprovalRequestRow {
  approval_id: string;
  job_id: string;
  step_id: string;
  status: string;
  request_reason: string;
  reviewer_note: string | null;
  original_packet_json: string;
  edited_packet_json: string | null;
  feedback_json: string | null;
  requested_at: string;
  resolved_at: string | null;
}

function namedParams<T extends object>(row: T): Record<string, SQLInputValue> {
  return row as unknown as Record<string, SQLInputValue>;
}

export class RelayDatabase {
  private db: DatabaseSync;

  private stmtUpsertSession: StatementSync;
  private stmtUpsertArtifact: StatementSync;
  private stmtInsertEvent: StatementSync;
  private stmtGetCursor: StatementSync;
  private stmtSetCursor: StatementSync;
  private stmtInsertRelayJob: StatementSync;
  private stmtUpdateRelayJob: StatementSync;
  private stmtGetRelayJob: StatementSync;
  private stmtListRelayJobs: StatementSync;
  private stmtListRelayJobsByStatus: StatementSync;
  private stmtInsertRelayStep: StatementSync;
  private stmtUpdateRelayStep: StatementSync;
  private stmtGetRelayStep: StatementSync;
  private stmtListRelayStepsByJob: StatementSync;
  private stmtGetCurrentRelayStepByJob: StatementSync;
  private stmtUpsertHandoffPacket: StatementSync;
  private stmtGetHandoffPacketByStep: StatementSync;
  private stmtUpdateHandoffPacketDelivery: StatementSync;
  private stmtInsertTrace: StatementSync;
  private stmtUpdateTrace: StatementSync;
  private stmtGetTrace: StatementSync;
  private stmtListTraces: StatementSync;
  private stmtListTracesByJob: StatementSync;
  private stmtInsertSpan: StatementSync;
  private stmtListSpansByTrace: StatementSync;
  private stmtInsertApprovalRequest: StatementSync;
  private stmtUpdateApprovalRequest: StatementSync;
  private stmtGetApprovalRequest: StatementSync;
  private stmtListApprovalRequests: StatementSync;
  private stmtListApprovalRequestsByJob: StatementSync;
  private stmtListApprovalRequestsByStatus: StatementSync;
  private stmtListPendingApprovals: StatementSync;

  constructor(db: DatabaseSync) {
    this.db = db;

    this.stmtUpsertSession = db.prepare(`
      INSERT INTO sessions (id, runtime_id, title, started_at, last_active_at, message_count, source_path, source_mtime, source_hash)
      VALUES (:id, :runtime_id, :title, :started_at, :last_active_at, :message_count, :source_path, :source_mtime, :source_hash)
      ON CONFLICT(source_path) DO UPDATE SET
        title = excluded.title,
        last_active_at = excluded.last_active_at,
        message_count = excluded.message_count,
        source_mtime = excluded.source_mtime,
        source_hash = excluded.source_hash
    `);

    this.stmtUpsertArtifact = db.prepare(`
      INSERT INTO artifacts (id, runtime_id, kind, name, path, mtime, size, hash)
      VALUES (:id, :runtime_id, :kind, :name, :path, :mtime, :size, :hash)
      ON CONFLICT(path) DO UPDATE SET
        kind = excluded.kind,
        name = excluded.name,
        mtime = excluded.mtime,
        size = excluded.size,
        hash = excluded.hash
    `);

    this.stmtInsertEvent = db.prepare(`
      INSERT INTO events (runtime_id, kind, payload_json, occurred_at)
      VALUES (:runtime_id, :kind, :payload_json, :occurred_at)
    `);

    this.stmtGetCursor = db.prepare(
      `SELECT * FROM sync_cursor WHERE scope = ?`
    );

    this.stmtSetCursor = db.prepare(`
      INSERT INTO sync_cursor (scope, last_scan_at, last_mtime, last_hash)
      VALUES (:scope, :last_scan_at, :last_mtime, :last_hash)
      ON CONFLICT(scope) DO UPDATE SET
        last_scan_at = excluded.last_scan_at,
        last_mtime = excluded.last_mtime,
        last_hash = excluded.last_hash
    `);

    this.stmtInsertRelayJob = db.prepare(`
      INSERT INTO relay_jobs (id, goal, status, created_at, updated_at, resumed_from_step_id, replay_of)
      VALUES (:id, :goal, :status, :created_at, :updated_at, :resumed_from_step_id, :replay_of)
    `);

    this.stmtUpdateRelayJob = db.prepare(`
      UPDATE relay_jobs
      SET goal = :goal,
          status = :status,
          updated_at = :updated_at,
          resumed_from_step_id = :resumed_from_step_id,
          replay_of = :replay_of
      WHERE id = :id
    `);

    this.stmtGetRelayJob = db.prepare(`
      SELECT * FROM relay_jobs WHERE id = ?
    `);

    this.stmtListRelayJobs = db.prepare(`
      SELECT * FROM relay_jobs
      ORDER BY updated_at DESC, created_at DESC
    `);

    this.stmtListRelayJobsByStatus = db.prepare(`
      SELECT * FROM relay_jobs
      WHERE status = ?
      ORDER BY updated_at DESC, created_at DESC
    `);

    this.stmtInsertRelayStep = db.prepare(`
      INSERT INTO relay_steps (
        id, job_id, step_index, from_runtime, to_runtime, expected_output, actual_output,
        status, started_at, finished_at, artifact_paths_json, related_session_ids_json, operator_note,
        retry_max, retry_backoff_ms, retry_attempt, timeout_ms, idempotency_key, cancelled_at,
        failure_type, error_code, error_message, requires_approval, approval_id
      )
      VALUES (
        :id, :job_id, :step_index, :from_runtime, :to_runtime, :expected_output, :actual_output,
        :status, :started_at, :finished_at, :artifact_paths_json, :related_session_ids_json, :operator_note,
        :retry_max, :retry_backoff_ms, :retry_attempt, :timeout_ms, :idempotency_key, :cancelled_at,
        :failure_type, :error_code, :error_message, :requires_approval, :approval_id
      )
    `);

    this.stmtUpdateRelayStep = db.prepare(`
      UPDATE relay_steps
      SET expected_output = :expected_output,
          actual_output = :actual_output,
          status = :status,
          started_at = :started_at,
          finished_at = :finished_at,
          artifact_paths_json = :artifact_paths_json,
          related_session_ids_json = :related_session_ids_json,
          operator_note = :operator_note,
          retry_max = :retry_max,
          retry_backoff_ms = :retry_backoff_ms,
          retry_attempt = :retry_attempt,
          timeout_ms = :timeout_ms,
          idempotency_key = :idempotency_key,
          cancelled_at = :cancelled_at,
          failure_type = :failure_type,
          error_code = :error_code,
          error_message = :error_message,
          requires_approval = :requires_approval,
          approval_id = :approval_id
      WHERE id = :id
    `);

    this.stmtGetRelayStep = db.prepare(`
      SELECT * FROM relay_steps WHERE id = ?
    `);

    this.stmtListRelayStepsByJob = db.prepare(`
      SELECT * FROM relay_steps
      WHERE job_id = ?
      ORDER BY step_index ASC
    `);

    this.stmtGetCurrentRelayStepByJob = db.prepare(`
      SELECT * FROM relay_steps
      WHERE job_id = ? AND status = 'in_progress'
      ORDER BY step_index ASC
      LIMIT 1
    `);

    this.stmtUpsertHandoffPacket = db.prepare(`
      INSERT INTO handoff_packets (step_id, template, packet_json, created_at, updated_at, delivery_status, delivered_at, acknowledged_at)
      VALUES (:step_id, :template, :packet_json, :created_at, :updated_at, :delivery_status, :delivered_at, :acknowledged_at)
      ON CONFLICT(step_id) DO UPDATE SET
        template = excluded.template,
        packet_json = excluded.packet_json,
        updated_at = excluded.updated_at,
        delivery_status = excluded.delivery_status,
        delivered_at = excluded.delivered_at,
        acknowledged_at = excluded.acknowledged_at
    `);

    this.stmtGetHandoffPacketByStep = db.prepare(`
      SELECT * FROM handoff_packets WHERE step_id = ?
    `);

    this.stmtUpdateHandoffPacketDelivery = db.prepare(`
      UPDATE handoff_packets
      SET delivery_status = :delivery_status,
          delivered_at = :delivered_at,
          acknowledged_at = :acknowledged_at,
          updated_at = :updated_at
      WHERE step_id = :step_id
    `);

    this.stmtInsertTrace = db.prepare(`
      INSERT INTO traces (trace_id, root_operation, service_name, status, started_at, ended_at, duration_ms, job_id, attributes_json)
      VALUES (:trace_id, :root_operation, :service_name, :status, :started_at, :ended_at, :duration_ms, :job_id, :attributes_json)
    `);

    this.stmtUpdateTrace = db.prepare(`
      UPDATE traces
      SET root_operation = :root_operation,
          service_name = :service_name,
          status = :status,
          ended_at = :ended_at,
          duration_ms = :duration_ms,
          job_id = :job_id,
          attributes_json = :attributes_json
      WHERE trace_id = :trace_id
    `);

    this.stmtGetTrace = db.prepare(`SELECT * FROM traces WHERE trace_id = ?`);
    this.stmtListTraces = db.prepare(`
      SELECT * FROM traces
      ORDER BY started_at DESC
      LIMIT ?
    `);
    this.stmtListTracesByJob = db.prepare(`
      SELECT * FROM traces WHERE job_id = ?
      ORDER BY started_at DESC
    `);

    this.stmtInsertSpan = db.prepare(`
      INSERT INTO spans (
        span_id, trace_id, parent_span_id, operation_name, service_name, status,
        started_at, ended_at, duration_ms, attributes_json, events_json
      )
      VALUES (
        :span_id, :trace_id, :parent_span_id, :operation_name, :service_name, :status,
        :started_at, :ended_at, :duration_ms, :attributes_json, :events_json
      )
    `);
    this.stmtListSpansByTrace = db.prepare(`
      SELECT * FROM spans WHERE trace_id = ?
      ORDER BY started_at ASC
    `);

    this.stmtInsertApprovalRequest = db.prepare(`
      INSERT INTO approval_requests (
        approval_id, job_id, step_id, status, request_reason, reviewer_note,
        original_packet_json, edited_packet_json, feedback_json, requested_at, resolved_at
      )
      VALUES (
        :approval_id, :job_id, :step_id, :status, :request_reason, :reviewer_note,
        :original_packet_json, :edited_packet_json, :feedback_json, :requested_at, :resolved_at
      )
    `);
    this.stmtUpdateApprovalRequest = db.prepare(`
      UPDATE approval_requests
      SET status = :status,
          reviewer_note = :reviewer_note,
          edited_packet_json = :edited_packet_json,
          feedback_json = :feedback_json,
          resolved_at = :resolved_at
      WHERE approval_id = :approval_id
    `);
    this.stmtGetApprovalRequest = db.prepare(
      `SELECT * FROM approval_requests WHERE approval_id = ?`
    );
    this.stmtListApprovalRequests = db.prepare(
      `SELECT * FROM approval_requests ORDER BY requested_at DESC`
    );
    this.stmtListApprovalRequestsByJob = db.prepare(
      `SELECT * FROM approval_requests WHERE job_id = ? ORDER BY requested_at DESC`
    );
    this.stmtListApprovalRequestsByStatus = db.prepare(
      `SELECT * FROM approval_requests WHERE status = ? ORDER BY requested_at DESC`
    );
    this.stmtListPendingApprovals = db.prepare(
      `SELECT * FROM approval_requests WHERE status = 'pending' ORDER BY requested_at ASC`
    );
  }

  static create(dbPath?: string): RelayDatabase {
    const resolved =
      dbPath
      ?? process.env.RELAY_HUB_DB_PATH
      ?? path.join(DEFAULT_DB_DIR, DEFAULT_DB_NAME);

    const dir = path.dirname(resolved);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const db = new DatabaseSync(resolved);
    db.exec("PRAGMA journal_mode = WAL;");
    db.exec("PRAGMA foreign_keys = ON;");
    db.exec(SCHEMA_SQL);
    runPhase4Migrations(db);
    return new RelayDatabase(db);
  }

  close(): void {
    this.db.close();
  }

  get raw(): DatabaseSync {
    return this.db;
  }

  transaction<T>(fn: () => T): T {
    this.db.exec("BEGIN");
    try {
      const result = fn();
      this.db.exec("COMMIT");
      return result;
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }

  upsertSession(row: SessionRow): void {
    this.stmtUpsertSession.run(namedParams(row));
  }

  upsertArtifact(row: ArtifactRow): void {
    this.stmtUpsertArtifact.run(namedParams(row));
  }

  insertEvent(row: Omit<EventRow, "id">): number {
    const result = this.stmtInsertEvent.run(row);
    return result.lastInsertRowid as number;
  }

  getCursor(scope: string): SyncCursorRow | undefined {
    return this.stmtGetCursor.get(scope) as SyncCursorRow | undefined;
  }

  setCursor(row: SyncCursorRow): void {
    this.stmtSetCursor.run(namedParams(row));
  }

  insertRelayJob(row: RelayJobRow): void {
    this.stmtInsertRelayJob.run(namedParams(row));
  }

  updateRelayJob(
    row: Pick<
      RelayJobRow,
      "id" | "goal" | "status" | "updated_at"
    > & Partial<Pick<RelayJobRow, "resumed_from_step_id" | "replay_of">>,
  ): void {
    const existing = this.getRelayJob(row.id);
    if (!existing) {
      throw new Error(`Relay job not found: ${row.id}`);
    }
    this.stmtUpdateRelayJob.run(namedParams({
      id: row.id,
      goal: row.goal,
      status: row.status,
      updated_at: row.updated_at,
      resumed_from_step_id: row.resumed_from_step_id ?? existing.resumed_from_step_id,
      replay_of: row.replay_of ?? existing.replay_of,
    }));
  }

  getRelayJob(jobId: string): RelayJobRow | undefined {
    return this.stmtGetRelayJob.get(jobId) as RelayJobRow | undefined;
  }

  listRelayJobs(status?: string): RelayJobRow[] {
    if (status) {
      return this.stmtListRelayJobsByStatus.all(status) as unknown as RelayJobRow[];
    }
    return this.stmtListRelayJobs.all() as unknown as RelayJobRow[];
  }

  insertRelayStep(row: RelayStepRow): void {
    this.stmtInsertRelayStep.run(namedParams(row));
  }

  updateRelayStep(row: RelayStepRow): void {
    this.stmtUpdateRelayStep.run(namedParams({
      id: row.id,
      expected_output: row.expected_output,
      actual_output: row.actual_output,
      status: row.status,
      started_at: row.started_at,
      finished_at: row.finished_at,
      artifact_paths_json: row.artifact_paths_json,
      related_session_ids_json: row.related_session_ids_json,
      operator_note: row.operator_note,
      retry_max: row.retry_max,
      retry_backoff_ms: row.retry_backoff_ms,
      retry_attempt: row.retry_attempt,
      timeout_ms: row.timeout_ms,
      idempotency_key: row.idempotency_key,
      cancelled_at: row.cancelled_at,
      failure_type: row.failure_type,
      error_code: row.error_code,
      error_message: row.error_message,
      requires_approval: row.requires_approval,
      approval_id: row.approval_id,
    }));
  }

  getRelayStep(stepId: string): RelayStepRow | undefined {
    return this.stmtGetRelayStep.get(stepId) as RelayStepRow | undefined;
  }

  listRelaySteps(jobId: string): RelayStepRow[] {
    return this.stmtListRelayStepsByJob.all(jobId) as unknown as RelayStepRow[];
  }

  getCurrentRelayStep(jobId: string): RelayStepRow | undefined {
    return this.stmtGetCurrentRelayStepByJob.get(jobId) as RelayStepRow | undefined;
  }

  upsertHandoffPacket(row: HandoffPacketRow): void {
    this.stmtUpsertHandoffPacket.run(namedParams(row));
  }

  getHandoffPacket(stepId: string): HandoffPacketRow | undefined {
    return this.stmtGetHandoffPacketByStep.get(stepId) as HandoffPacketRow | undefined;
  }

  listHandoffPackets(jobId: string): HandoffPacketRow[] {
    return this.db.prepare(`
      SELECT hp.*
      FROM handoff_packets hp
      INNER JOIN relay_steps rs ON rs.id = hp.step_id
      WHERE rs.job_id = ?
      ORDER BY rs.step_index ASC
    `).all(jobId) as unknown as HandoffPacketRow[];
  }

  findArtifactsByPaths(paths: string[]): ArtifactRow[] {
    if (paths.length === 0) {
      return [];
    }

    const placeholders = paths.map(() => "?").join(", ");
    return this.db.prepare(`
      SELECT * FROM artifacts
      WHERE path IN (${placeholders})
      ORDER BY mtime DESC
    `).all(...paths) as unknown as ArtifactRow[];
  }

  /* ---------- Phase 4: handoff packet delivery ---------- */

  updateHandoffPacketDelivery(row: {
    step_id: string;
    delivery_status: string;
    delivered_at: string | null;
    acknowledged_at: string | null;
    updated_at: string;
  }): void {
    this.stmtUpdateHandoffPacketDelivery.run(namedParams(row));
  }

  /* ---------- Phase 4: traces & spans ---------- */

  insertTrace(row: TraceRow): void {
    this.stmtInsertTrace.run(namedParams(row));
  }

  updateTrace(row: TraceRow): void {
    this.stmtUpdateTrace.run(namedParams(row));
  }

  getTrace(traceId: string): TraceRow | undefined {
    return this.stmtGetTrace.get(traceId) as TraceRow | undefined;
  }

  listTraces(limit: number = 100): TraceRow[] {
    return this.stmtListTraces.all(limit) as unknown as TraceRow[];
  }

  listTracesByJob(jobId: string): TraceRow[] {
    return this.stmtListTracesByJob.all(jobId) as unknown as TraceRow[];
  }

  insertSpan(row: SpanRow): void {
    this.stmtInsertSpan.run(namedParams(row));
  }

  listSpans(traceId: string): SpanRow[] {
    return this.stmtListSpansByTrace.all(traceId) as unknown as SpanRow[];
  }

  /* ---------- Phase 4: approval requests ---------- */

  insertApprovalRequest(row: ApprovalRequestRow): void {
    this.stmtInsertApprovalRequest.run(namedParams(row));
  }

  updateApprovalRequest(row: Pick<ApprovalRequestRow, "approval_id" | "status" | "reviewer_note" | "edited_packet_json" | "feedback_json" | "resolved_at">): void {
    this.stmtUpdateApprovalRequest.run(namedParams(row));
  }

  getApprovalRequest(approvalId: string): ApprovalRequestRow | undefined {
    return this.stmtGetApprovalRequest.get(approvalId) as ApprovalRequestRow | undefined;
  }

  listApprovalRequests(filter?: { jobId?: string; status?: string }): ApprovalRequestRow[] {
    if (filter?.jobId) {
      return this.stmtListApprovalRequestsByJob.all(filter.jobId) as unknown as ApprovalRequestRow[];
    }
    if (filter?.status) {
      return this.stmtListApprovalRequestsByStatus.all(filter.status) as unknown as ApprovalRequestRow[];
    }
    return this.stmtListApprovalRequests.all() as unknown as ApprovalRequestRow[];
  }

  getPendingApprovals(): ApprovalRequestRow[] {
    return this.stmtListPendingApprovals.all() as unknown as ApprovalRequestRow[];
  }
}

/**
 * Phase 4 迁移：对已存在的表用 ALTER TABLE ADD COLUMN 幂等地补齐新列。
 * SQLite ADD COLUMN 不支持 IF NOT EXISTS，需先查 PRAGMA table_info。
 */
function runPhase4Migrations(db: DatabaseSync): void {
  const tableColumns = new Map<string, Set<string>>();
  const seenTables = new Set(PHASE4_ALTER_COLUMNS.map((entry) => entry.table));
  for (const table of seenTables) {
    const rows = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
    tableColumns.set(table, new Set(rows.map((r) => r.name)));
  }
  for (const entry of PHASE4_ALTER_COLUMNS) {
    const cols = tableColumns.get(entry.table);
    if (!cols || cols.has(entry.column)) {
      continue;
    }
    db.exec(entry.ddl);
    cols.add(entry.column);
  }
}
