import fs from "node:fs";
import { DatabaseSync, type SQLInputValue, type StatementSync } from "node:sqlite";
import os from "node:os";
import path from "node:path";
import { SCHEMA_SQL } from "./schema";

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
}

export interface HandoffPacketRow {
  step_id: string;
  template: string;
  packet_json: string;
  created_at: string;
  updated_at: string;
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
      INSERT INTO relay_jobs (id, goal, status, created_at, updated_at)
      VALUES (:id, :goal, :status, :created_at, :updated_at)
    `);

    this.stmtUpdateRelayJob = db.prepare(`
      UPDATE relay_jobs
      SET goal = :goal,
          status = :status,
          updated_at = :updated_at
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
        status, started_at, finished_at, artifact_paths_json, related_session_ids_json, operator_note
      )
      VALUES (
        :id, :job_id, :step_index, :from_runtime, :to_runtime, :expected_output, :actual_output,
        :status, :started_at, :finished_at, :artifact_paths_json, :related_session_ids_json, :operator_note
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
          operator_note = :operator_note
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
      INSERT INTO handoff_packets (step_id, template, packet_json, created_at, updated_at)
      VALUES (:step_id, :template, :packet_json, :created_at, :updated_at)
      ON CONFLICT(step_id) DO UPDATE SET
        template = excluded.template,
        packet_json = excluded.packet_json,
        updated_at = excluded.updated_at
    `);

    this.stmtGetHandoffPacketByStep = db.prepare(`
      SELECT * FROM handoff_packets WHERE step_id = ?
    `);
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

  updateRelayJob(row: Pick<RelayJobRow, "id" | "goal" | "status" | "updated_at">): void {
    const existing = this.getRelayJob(row.id);
    if (!existing) {
      throw new Error(`Relay job not found: ${row.id}`);
    }
    this.stmtUpdateRelayJob.run(namedParams({
      id: row.id,
      goal: row.goal,
      status: row.status,
      updated_at: row.updated_at,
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
}
