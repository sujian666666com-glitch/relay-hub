import Database from "better-sqlite3";
import { SCHEMA_SQL } from "./schema.js";
import path from "node:path";
import os from "node:os";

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

export class RelayDatabase {
  private db: Database.Database;

  private stmtUpsertSession: Database.Statement;
  private stmtUpsertArtifact: Database.Statement;
  private stmtInsertEvent: Database.Statement;
  private stmtGetCursor: Database.Statement;
  private stmtSetCursor: Database.Statement;

  constructor(db: Database.Database) {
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
  }

  static create(dbPath?: string): RelayDatabase {
    const resolved =
      dbPath ?? path.join(DEFAULT_DB_DIR, DEFAULT_DB_NAME);

    const dir = path.dirname(resolved);
    import("node:fs").then((fs) => {
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    });

    const db = new Database(resolved);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    db.exec(SCHEMA_SQL);
    return new RelayDatabase(db);
  }

  close(): void {
    this.db.close();
  }

  get raw(): Database.Database {
    return this.db;
  }

  upsertSession(row: Omit<SessionRow, never>): void {
    this.stmtUpsertSession.run(row);
  }

  upsertArtifact(row: Omit<ArtifactRow, never>): void {
    this.stmtUpsertArtifact.run(row);
  }

  insertEvent(row: Omit<EventRow, "id">): number {
    const result = this.stmtInsertEvent.run(row);
    return result.lastInsertRowid as number;
  }

  getCursor(scope: string): SyncCursorRow | undefined {
    return this.stmtGetCursor.get(scope) as SyncCursorRow | undefined;
  }

  setCursor(row: Omit<SyncCursorRow, never>): void {
    this.stmtSetCursor.run(row);
  }
}
