export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS runtimes (
  id            TEXT PRIMARY KEY,
  install_path  TEXT    NOT NULL DEFAULT '',
  version       TEXT    NOT NULL DEFAULT '',
  capabilities  TEXT    NOT NULL DEFAULT '[]',
  config_json   TEXT    NOT NULL DEFAULT '{}',
  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS runtime_snapshots (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  runtime_id      TEXT    NOT NULL REFERENCES runtimes(id),
  status          TEXT    NOT NULL DEFAULT 'stopped',
  source_json     TEXT    NOT NULL DEFAULT '{}',
  snapshot_at     TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_snapshots_runtime_id ON runtime_snapshots(runtime_id);
CREATE INDEX IF NOT EXISTS idx_snapshots_snapshot_at ON runtime_snapshots(snapshot_at);

CREATE TABLE IF NOT EXISTS sessions (
  id              TEXT PRIMARY KEY,
  runtime_id      TEXT    NOT NULL,
  title           TEXT    NOT NULL DEFAULT '',
  started_at      TEXT    NOT NULL DEFAULT (datetime('now')),
  last_active_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  message_count   INTEGER NOT NULL DEFAULT 0,
  source_path     TEXT    NOT NULL UNIQUE,
  source_mtime    TEXT    NOT NULL DEFAULT '',
  source_hash     TEXT    NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS artifacts (
  id          TEXT PRIMARY KEY,
  runtime_id  TEXT    NOT NULL,
  kind        TEXT    NOT NULL DEFAULT 'file',
  name        TEXT    NOT NULL DEFAULT '',
  path        TEXT    NOT NULL UNIQUE,
  mtime       TEXT    NOT NULL DEFAULT '',
  size        INTEGER NOT NULL DEFAULT 0,
  hash        TEXT    NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS events (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  runtime_id    TEXT    NOT NULL,
  kind          TEXT    NOT NULL DEFAULT 'message',
  payload_json  TEXT    NOT NULL DEFAULT '{}',
  occurred_at   TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sync_cursor (
  scope        TEXT PRIMARY KEY,
  last_scan_at TEXT    NOT NULL DEFAULT (datetime('now')),
  last_mtime   TEXT    NOT NULL DEFAULT '',
  last_hash    TEXT    NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS relay_jobs (
  id          TEXT PRIMARY KEY,
  goal        TEXT    NOT NULL DEFAULT '',
  status      TEXT    NOT NULL DEFAULT 'pending',
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS relay_steps (
  id                        TEXT PRIMARY KEY,
  job_id                    TEXT    NOT NULL REFERENCES relay_jobs(id) ON DELETE CASCADE,
  step_index                INTEGER NOT NULL,
  from_runtime              TEXT    NOT NULL,
  to_runtime                TEXT    NOT NULL,
  expected_output           TEXT    NOT NULL DEFAULT '',
  actual_output             TEXT,
  status                    TEXT    NOT NULL DEFAULT 'pending',
  started_at                TEXT,
  finished_at               TEXT,
  artifact_paths_json       TEXT    NOT NULL DEFAULT '[]',
  related_session_ids_json  TEXT    NOT NULL DEFAULT '[]',
  operator_note             TEXT
);

CREATE TABLE IF NOT EXISTS handoff_packets (
  step_id      TEXT PRIMARY KEY REFERENCES relay_steps(id) ON DELETE CASCADE,
  template     TEXT    NOT NULL DEFAULT 'relay-handoff-v1',
  packet_json  TEXT    NOT NULL DEFAULT '{}',
  created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at   TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_sessions_runtime_active ON sessions(runtime_id, last_active_at DESC);
CREATE INDEX IF NOT EXISTS idx_artifacts_runtime_kind  ON artifacts(runtime_id, kind);
CREATE INDEX IF NOT EXISTS idx_events_occurred_at      ON events(occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_relay_steps_job_index   ON relay_steps(job_id, step_index);
CREATE INDEX IF NOT EXISTS idx_relay_jobs_status_time  ON relay_jobs(status, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_handoff_packets_step_id ON handoff_packets(step_id);
`;
