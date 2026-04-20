import { DatabaseSync as Database } from "node:sqlite";
import test from "node:test";
import assert from "node:assert/strict";
import { RelayDatabase } from "../db/database.js";
import { syncSessions, syncArtifacts } from "./indexer.js";
import type { RuntimeAdapter } from "../adapters/base.js";
import type { SessionSummary } from "../models/session.js";
import type { ArtifactRef } from "../models/artifact.js";
import type { RuntimeId } from "../models/runtime.js";

function createMockAdapter(sessions: SessionSummary[]): RuntimeAdapter {
  return {
    discover: async () => null,
    listSessions: async () => sessions,
    readSession: async () => null,
    listArtifacts: async () => [],
    health: async () => ({ status: "healthy" }),
  };
}

function createSession(
  overrides: Partial<SessionSummary> = {},
): SessionSummary {
  return {
    sourceRuntime: "claude" as RuntimeId,
    sessionId: "session-1",
    title: "Test Session",
    cwd: "/test",
    projectPath: "/test/project",
    sourcePath: "/test/session.json",
    sourceMtime: new Date("2024-01-01T00:00:00Z"),
    startedAt: new Date("2024-01-01T00:00:00Z"),
    lastActiveAt: new Date("2024-01-01T01:00:00Z"),
    messageCount: 10,
    tags: [],
    ...overrides,
  };
}

test("first run: all sessions are added, cursor created", async () => {
  const sqliteDb = new Database(":memory:");
  sqliteDb.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      runtime_id TEXT NOT NULL,
      title TEXT NOT NULL,
      started_at TEXT NOT NULL,
      last_active_at TEXT NOT NULL,
      message_count INTEGER NOT NULL,
      source_path TEXT UNIQUE NOT NULL,
      source_mtime TEXT NOT NULL,
      source_hash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS artifacts (
      id TEXT PRIMARY KEY,
      runtime_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      name TEXT NOT NULL,
      path TEXT UNIQUE NOT NULL,
      mtime TEXT NOT NULL,
      size INTEGER NOT NULL,
      hash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      runtime_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      occurred_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sync_cursor (
      scope TEXT PRIMARY KEY,
      last_scan_at TEXT NOT NULL,
      last_mtime TEXT NOT NULL,
      last_hash TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_runtime_active ON sessions(runtime_id, last_active_at DESC);
    CREATE INDEX IF NOT EXISTS idx_artifacts_runtime_kind ON artifacts(runtime_id, kind);
    CREATE INDEX IF NOT EXISTS idx_events_occurred_at ON events(occurred_at DESC);
  `);
  const db = new RelayDatabase(sqliteDb);

  const sessions = [
    createSession({
      sessionId: "session-1",
      sourcePath: "/test/session1.json",
    }),
    createSession({
      sessionId: "session-2",
      sourcePath: "/test/session2.json",
    }),
  ];

  const adapter = createMockAdapter(sessions);
  const result = await syncSessions("claude", adapter, db);

  assert.strictEqual(result.added, 2);
  assert.strictEqual(result.updated, 0);
  assert.strictEqual(result.removed, 0);

  // Verify sessions were added
  const sessionRows = db.raw
    .prepare(`SELECT * FROM sessions WHERE runtime_id = ?`)
    .all("claude");
  assert.strictEqual(sessionRows.length, 2);

  // Verify events were created
  const events = db.raw
    .prepare(`SELECT * FROM events WHERE runtime_id = ? AND kind = ?`)
    .all("claude", "session_added");
  assert.strictEqual(events.length, 2);

  // Verify cursor was created
  const cursor = db.getCursor("sessions:claude");
  assert.ok(cursor);
  assert.strictEqual(cursor?.last_mtime, "2024-01-01T00:00:00.000Z");

  db.close();
});

test("second run with same data: no new adds, no updates (idempotent)", async () => {
  const sqliteDb = new Database(":memory:");
  sqliteDb.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      runtime_id TEXT NOT NULL,
      title TEXT NOT NULL,
      started_at TEXT NOT NULL,
      last_active_at TEXT NOT NULL,
      message_count INTEGER NOT NULL,
      source_path TEXT UNIQUE NOT NULL,
      source_mtime TEXT NOT NULL,
      source_hash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS artifacts (
      id TEXT PRIMARY KEY,
      runtime_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      name TEXT NOT NULL,
      path TEXT UNIQUE NOT NULL,
      mtime TEXT NOT NULL,
      size INTEGER NOT NULL,
      hash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      runtime_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      occurred_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sync_cursor (
      scope TEXT PRIMARY KEY,
      last_scan_at TEXT NOT NULL,
      last_mtime TEXT NOT NULL,
      last_hash TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_runtime_active ON sessions(runtime_id, last_active_at DESC);
    CREATE INDEX IF NOT EXISTS idx_artifacts_runtime_kind ON artifacts(runtime_id, kind);
    CREATE INDEX IF NOT EXISTS idx_events_occurred_at ON events(occurred_at DESC);
  `);
  const db = new RelayDatabase(sqliteDb);

  const sessions = [
    createSession({
      sessionId: "session-1",
      sourcePath: "/test/session1.json",
    }),
  ];

  const adapter = createMockAdapter(sessions);

  // First run
  await syncSessions("claude", adapter, db);

  // Second run with same data
  const result = await syncSessions("claude", adapter, db);

  assert.strictEqual(result.added, 0);
  assert.strictEqual(result.updated, 0);
  assert.strictEqual(result.removed, 0);

  // Verify no duplicate events
  const events = db.raw
    .prepare(`SELECT * FROM events WHERE runtime_id = ?`)
    .all("claude");
  assert.strictEqual(events.length, 1); // Only the initial "session_added" event

  db.close();
});

test("change one session's sourceMtime: only that one is updated", async () => {
  const sqliteDb = new Database(":memory:");
  sqliteDb.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      runtime_id TEXT NOT NULL,
      title TEXT NOT NULL,
      started_at TEXT NOT NULL,
      last_active_at TEXT NOT NULL,
      message_count INTEGER NOT NULL,
      source_path TEXT UNIQUE NOT NULL,
      source_mtime TEXT NOT NULL,
      source_hash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS artifacts (
      id TEXT PRIMARY KEY,
      runtime_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      name TEXT NOT NULL,
      path TEXT UNIQUE NOT NULL,
      mtime TEXT NOT NULL,
      size INTEGER NOT NULL,
      hash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      runtime_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      occurred_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sync_cursor (
      scope TEXT PRIMARY KEY,
      last_scan_at TEXT NOT NULL,
      last_mtime TEXT NOT NULL,
      last_hash TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_runtime_active ON sessions(runtime_id, last_active_at DESC);
    CREATE INDEX IF NOT EXISTS idx_artifacts_runtime_kind ON artifacts(runtime_id, kind);
    CREATE INDEX IF NOT EXISTS idx_events_occurred_at ON events(occurred_at DESC);
  `);
  const db = new RelayDatabase(sqliteDb);

  const sessions = [
    createSession({
      sessionId: "session-1",
      sourcePath: "/test/session1.json",
      sourceMtime: new Date("2024-01-01T00:00:00Z"),
    }),
    createSession({
      sessionId: "session-2",
      sourcePath: "/test/session2.json",
      sourceMtime: new Date("2024-01-01T00:00:00Z"),
    }),
  ];

  const adapter = createMockAdapter(sessions);

  // First run
  await syncSessions("claude", adapter, db);

  // Update one session's mtime
  sessions[0].sourceMtime = new Date("2024-01-02T00:00:00Z");

  // Second run
  const result = await syncSessions("claude", adapter, db);

  assert.strictEqual(result.added, 0);
  assert.strictEqual(result.updated, 1);
  assert.strictEqual(result.removed, 0);

  // Verify update event was created
  const updateEvents = db.raw
    .prepare(`SELECT * FROM events WHERE runtime_id = ? AND kind = ?`)
    .all("claude", "session_updated");
  assert.strictEqual(updateEvents.length, 1);

  db.close();
});

test("remove a session: removed session gets deleted + event", async () => {
  const sqliteDb = new Database(":memory:");
  sqliteDb.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      runtime_id TEXT NOT NULL,
      title TEXT NOT NULL,
      started_at TEXT NOT NULL,
      last_active_at TEXT NOT NULL,
      message_count INTEGER NOT NULL,
      source_path TEXT UNIQUE NOT NULL,
      source_mtime TEXT NOT NULL,
      source_hash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS artifacts (
      id TEXT PRIMARY KEY,
      runtime_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      name TEXT NOT NULL,
      path TEXT UNIQUE NOT NULL,
      mtime TEXT NOT NULL,
      size INTEGER NOT NULL,
      hash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      runtime_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      occurred_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sync_cursor (
      scope TEXT PRIMARY KEY,
      last_scan_at TEXT NOT NULL,
      last_mtime TEXT NOT NULL,
      last_hash TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_runtime_active ON sessions(runtime_id, last_active_at DESC);
    CREATE INDEX IF NOT EXISTS idx_artifacts_runtime_kind ON artifacts(runtime_id, kind);
    CREATE INDEX IF NOT EXISTS idx_events_occurred_at ON events(occurred_at DESC);
  `);
  const db = new RelayDatabase(sqliteDb);

  const sessions = [
    createSession({
      sessionId: "session-1",
      sourcePath: "/test/session1.json",
    }),
    createSession({
      sessionId: "session-2",
      sourcePath: "/test/session2.json",
    }),
  ];

  const adapter = createMockAdapter(sessions);

  // First run
  await syncSessions("claude", adapter, db);

  // Remove one session
  sessions.pop();

  // Second run
  const result = await syncSessions("claude", adapter, db);

  assert.strictEqual(result.added, 0);
  assert.strictEqual(result.updated, 0);
  assert.strictEqual(result.removed, 1);

  // Verify session was deleted from DB
  const sessionRows = db.raw
    .prepare(`SELECT * FROM sessions WHERE runtime_id = ?`)
    .all("claude");
  assert.strictEqual(sessionRows.length, 1);

  // Verify removal event was created
  const removalEvents = db.raw
    .prepare(`SELECT * FROM events WHERE runtime_id = ? AND kind = ?`)
    .all("claude", "session_removed");
  assert.strictEqual(removalEvents.length, 1);

  db.close();
});

test("handles empty session list", async () => {
  const sqliteDb = new Database(":memory:");
  sqliteDb.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      runtime_id TEXT NOT NULL,
      title TEXT NOT NULL,
      started_at TEXT NOT NULL,
      last_active_at TEXT NOT NULL,
      message_count INTEGER NOT NULL,
      source_path TEXT UNIQUE NOT NULL,
      source_mtime TEXT NOT NULL,
      source_hash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS artifacts (
      id TEXT PRIMARY KEY,
      runtime_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      name TEXT NOT NULL,
      path TEXT UNIQUE NOT NULL,
      mtime TEXT NOT NULL,
      size INTEGER NOT NULL,
      hash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      runtime_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      occurred_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sync_cursor (
      scope TEXT PRIMARY KEY,
      last_scan_at TEXT NOT NULL,
      last_mtime TEXT NOT NULL,
      last_hash TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_runtime_active ON sessions(runtime_id, last_active_at DESC);
    CREATE INDEX IF NOT EXISTS idx_artifacts_runtime_kind ON artifacts(runtime_id, kind);
    CREATE INDEX IF NOT EXISTS idx_events_occurred_at ON events(occurred_at DESC);
  `);
  const db = new RelayDatabase(sqliteDb);

  const adapter = createMockAdapter([]);
  const result = await syncSessions("claude", adapter, db);

  assert.strictEqual(result.added, 0);
  assert.strictEqual(result.updated, 0);
  assert.strictEqual(result.removed, 0);

  // Cursor should still be created
  const cursor = db.getCursor("sessions:claude");
  assert.ok(cursor);

  db.close();
});

test("handles hash changes", async () => {
  const sqliteDb = new Database(":memory:");
  sqliteDb.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      runtime_id TEXT NOT NULL,
      title TEXT NOT NULL,
      started_at TEXT NOT NULL,
      last_active_at TEXT NOT NULL,
      message_count INTEGER NOT NULL,
      source_path TEXT UNIQUE NOT NULL,
      source_mtime TEXT NOT NULL,
      source_hash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS artifacts (
      id TEXT PRIMARY KEY,
      runtime_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      name TEXT NOT NULL,
      path TEXT UNIQUE NOT NULL,
      mtime TEXT NOT NULL,
      size INTEGER NOT NULL,
      hash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      runtime_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      occurred_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sync_cursor (
      scope TEXT PRIMARY KEY,
      last_scan_at TEXT NOT NULL,
      last_mtime TEXT NOT NULL,
      last_hash TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_runtime_active ON sessions(runtime_id, last_active_at DESC);
    CREATE INDEX IF NOT EXISTS idx_artifacts_runtime_kind ON artifacts(runtime_id, kind);
    CREATE INDEX IF NOT EXISTS idx_events_occurred_at ON events(occurred_at DESC);
  `);
  const db = new RelayDatabase(sqliteDb);

  const sessions = [
    createSession({
      sessionId: "session-1",
      sourcePath: "/test/session1.json",
      sourceMtime: new Date("2024-01-01T00:00:00Z"),
      sourceHash: "hash1",
    }),
  ];

  const adapter = createMockAdapter(sessions);

  // First run
  await syncSessions("claude", adapter, db);

  // Update hash (same mtime)
  sessions[0].sourceHash = "hash2";

  // Second run
  const result = await syncSessions("claude", adapter, db);

  assert.strictEqual(result.added, 0);
  assert.strictEqual(result.updated, 1);
  assert.strictEqual(result.removed, 0);

  db.close();
});

function createInMemoryDb(): RelayDatabase {
  const sqliteDb = new Database(":memory:");
  sqliteDb.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      runtime_id TEXT NOT NULL,
      title TEXT NOT NULL,
      started_at TEXT NOT NULL,
      last_active_at TEXT NOT NULL,
      message_count INTEGER NOT NULL,
      source_path TEXT UNIQUE NOT NULL,
      source_mtime TEXT NOT NULL,
      source_hash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS artifacts (
      id TEXT PRIMARY KEY,
      runtime_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      name TEXT NOT NULL,
      path TEXT UNIQUE NOT NULL,
      mtime TEXT NOT NULL,
      size INTEGER NOT NULL,
      hash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      runtime_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      occurred_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sync_cursor (
      scope TEXT PRIMARY KEY,
      last_scan_at TEXT NOT NULL,
      last_mtime TEXT NOT NULL,
      last_hash TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_runtime_active ON sessions(runtime_id, last_active_at DESC);
    CREATE INDEX IF NOT EXISTS idx_artifacts_runtime_kind ON artifacts(runtime_id, kind);
    CREATE INDEX IF NOT EXISTS idx_events_occurred_at ON events(occurred_at DESC);
  `);
  return new RelayDatabase(sqliteDb);
}

function createArtifact(
  overrides: Partial<ArtifactRef> = {},
): ArtifactRef {
  return {
    kind: "skill",
    sourceRuntime: "claude" as RuntimeId,
    path: "/test/skill1.ts",
    name: "Skill 1",
    description: "Test skill",
    createdAt: new Date("2024-01-01T00:00:00Z"),
    mtime: new Date("2024-01-01T00:00:00Z"),
    size: 100,
    metadata: {},
    ...overrides,
  };
}

function createMockAdapterWithArtifacts(
  artifacts: ArtifactRef[],
): RuntimeAdapter {
  return {
    discover: async () => null,
    listSessions: async () => [],
    readSession: async () => null,
    listArtifacts: async () => artifacts,
    health: async () => ({ status: "healthy" }),
  };
}

test("artifacts - first run: all artifacts added, cursor created", async () => {
  const db = createInMemoryDb();

  const artifacts = [
    createArtifact({
      path: "/test/skill1.ts",
      name: "Skill 1",
      kind: "skill",
    }),
    createArtifact({
      path: "/test/prompt1.md",
      name: "Prompt 1",
      kind: "prompt",
    }),
  ];

  const adapter = createMockAdapterWithArtifacts(artifacts);
  const result = await syncArtifacts("claude", adapter, db);

  assert.strictEqual(result.added, 2);
  assert.strictEqual(result.updated, 0);
  assert.strictEqual(result.removed, 0);

  // Verify artifacts were added
  const artifactRows = db.raw
    .prepare(`SELECT * FROM artifacts WHERE runtime_id = ?`)
    .all("claude");
  assert.strictEqual(artifactRows.length, 2);

  // Verify events were created
  const events = db.raw
    .prepare(`SELECT * FROM events WHERE runtime_id = ? AND kind = ?`)
    .all("claude", "artifact_added");
  assert.strictEqual(events.length, 2);

  // Verify cursor was created
  const cursor = db.getCursor("artifacts:claude");
  assert.ok(cursor);
  assert.strictEqual(cursor?.last_mtime, "2024-01-01T00:00:00.000Z");

  db.close();
});

test("artifacts - second run same data: idempotent (0 changes)", async () => {
  const db = createInMemoryDb();

  const artifacts = [
    createArtifact({
      path: "/test/skill1.ts",
      name: "Skill 1",
      kind: "skill",
    }),
  ];

  const adapter = createMockAdapterWithArtifacts(artifacts);

  // First run
  await syncArtifacts("claude", adapter, db);

  // Second run with same data
  const result = await syncArtifacts("claude", adapter, db);

  assert.strictEqual(result.added, 0);
  assert.strictEqual(result.updated, 0);
  assert.strictEqual(result.removed, 0);

  // Verify no duplicate events
  const events = db.raw
    .prepare(`SELECT * FROM events WHERE runtime_id = ?`)
    .all("claude");
  assert.strictEqual(events.length, 1); // Only the initial "artifact_added" event

  db.close();
});

test("artifacts - change one artifact's mtime: only that one updated", async () => {
  const db = createInMemoryDb();

  const artifacts = [
    createArtifact({
      path: "/test/skill1.ts",
      name: "Skill 1",
      kind: "skill",
      mtime: new Date("2024-01-01T00:00:00Z"),
    }),
    createArtifact({
      path: "/test/skill2.ts",
      name: "Skill 2",
      kind: "skill",
      mtime: new Date("2024-01-01T00:00:00Z"),
    }),
  ];

  const adapter = createMockAdapterWithArtifacts(artifacts);

  // First run
  await syncArtifacts("claude", adapter, db);

  // Update one artifact's mtime
  artifacts[0].mtime = new Date("2024-01-02T00:00:00Z");

  // Second run
  const result = await syncArtifacts("claude", adapter, db);

  assert.strictEqual(result.added, 0);
  assert.strictEqual(result.updated, 1);
  assert.strictEqual(result.removed, 0);

  // Verify update event was created
  const updateEvents = db.raw
    .prepare(`SELECT * FROM events WHERE runtime_id = ? AND kind = ?`)
    .all("claude", "artifact_changed");
  assert.strictEqual(updateEvents.length, 1);

  db.close();
});

test("artifacts - remove an artifact: detected and deleted with artifact_removed event", async () => {
  const db = createInMemoryDb();

  const artifacts = [
    createArtifact({
      path: "/test/skill1.ts",
      name: "Skill 1",
      kind: "skill",
    }),
    createArtifact({
      path: "/test/skill2.ts",
      name: "Skill 2",
      kind: "skill",
    }),
  ];

  const adapter = createMockAdapterWithArtifacts(artifacts);

  // First run
  await syncArtifacts("claude", adapter, db);

  // Remove one artifact
  artifacts.pop();

  // Second run
  const result = await syncArtifacts("claude", adapter, db);

  assert.strictEqual(result.added, 0);
  assert.strictEqual(result.updated, 0);
  assert.strictEqual(result.removed, 1);

  // Verify artifact was deleted from DB
  const artifactRows = db.raw
    .prepare(`SELECT * FROM artifacts WHERE runtime_id = ?`)
    .all("claude");
  assert.strictEqual(artifactRows.length, 1);

  // Verify removal event was created
  const removalEvents = db.raw
    .prepare(`SELECT * FROM events WHERE runtime_id = ? AND kind = ?`)
    .all("claude", "artifact_removed");
  assert.strictEqual(removalEvents.length, 1);

  db.close();
});
