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
  id                   TEXT PRIMARY KEY,
  goal                 TEXT    NOT NULL DEFAULT '',
  status               TEXT    NOT NULL DEFAULT 'pending',
  created_at           TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at           TEXT    NOT NULL DEFAULT (datetime('now')),
  resumed_from_step_id TEXT,
  replay_of            TEXT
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
  operator_note             TEXT,
  retry_max                 INTEGER NOT NULL DEFAULT 0,
  retry_backoff_ms          INTEGER NOT NULL DEFAULT 1000,
  retry_attempt             INTEGER NOT NULL DEFAULT 0,
  timeout_ms                INTEGER,
  idempotency_key           TEXT,
  cancelled_at              TEXT,
  failure_type              TEXT,
  error_code                TEXT,
  error_message             TEXT,
  requires_approval         INTEGER NOT NULL DEFAULT 0,
  approval_id               TEXT
);

CREATE TABLE IF NOT EXISTS handoff_packets (
  step_id          TEXT PRIMARY KEY REFERENCES relay_steps(id) ON DELETE CASCADE,
  template         TEXT    NOT NULL DEFAULT 'relay-handoff-v1',
  packet_json      TEXT    NOT NULL DEFAULT '{}',
  created_at       TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at       TEXT    NOT NULL DEFAULT (datetime('now')),
  delivery_status  TEXT    NOT NULL DEFAULT 'pending',
  delivered_at     TEXT,
  acknowledged_at  TEXT
);

CREATE TABLE IF NOT EXISTS traces (
  trace_id         TEXT PRIMARY KEY,
  root_operation   TEXT    NOT NULL DEFAULT '',
  service_name     TEXT    NOT NULL DEFAULT '',
  status           TEXT    NOT NULL DEFAULT 'ok',
  started_at       TEXT    NOT NULL DEFAULT (datetime('now')),
  ended_at         TEXT,
  duration_ms      INTEGER,
  job_id           TEXT,
  attributes_json  TEXT    NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS spans (
  span_id          TEXT PRIMARY KEY,
  trace_id         TEXT    NOT NULL REFERENCES traces(trace_id) ON DELETE CASCADE,
  parent_span_id   TEXT,
  operation_name   TEXT    NOT NULL DEFAULT '',
  service_name     TEXT    NOT NULL DEFAULT '',
  status           TEXT    NOT NULL DEFAULT 'ok',
  started_at       TEXT    NOT NULL DEFAULT (datetime('now')),
  ended_at         TEXT,
  duration_ms      INTEGER,
  attributes_json  TEXT    NOT NULL DEFAULT '{}',
  events_json      TEXT    NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS approval_requests (
  approval_id           TEXT PRIMARY KEY,
  job_id                TEXT    NOT NULL REFERENCES relay_jobs(id) ON DELETE CASCADE,
  step_id               TEXT    NOT NULL REFERENCES relay_steps(id) ON DELETE CASCADE,
  status                TEXT    NOT NULL DEFAULT 'pending',
  request_reason        TEXT    NOT NULL DEFAULT '',
  reviewer_note         TEXT,
  original_packet_json  TEXT    NOT NULL DEFAULT '{}',
  edited_packet_json    TEXT,
  feedback_json         TEXT,
  requested_at          TEXT    NOT NULL DEFAULT (datetime('now')),
  resolved_at           TEXT
);

CREATE TABLE IF NOT EXISTS providers (
  id                       TEXT PRIMARY KEY,
  name                     TEXT    NOT NULL DEFAULT '',
  category                 TEXT    NOT NULL DEFAULT 'custom',
  base_url                 TEXT    NOT NULL DEFAULT '',
  encrypted_api_key        TEXT    NOT NULL DEFAULT '',
  model                    TEXT    NOT NULL DEFAULT '',
  api_format               TEXT    NOT NULL DEFAULT 'openai_responses',
  runtime_targets_json     TEXT    NOT NULL DEFAULT '[]',
  notes                    TEXT    NOT NULL DEFAULT '',
  created_at               TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at               TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS provider_runtime_bindings (
  runtime_id   TEXT    NOT NULL,
  provider_id  TEXT    NOT NULL REFERENCES providers(id) ON DELETE CASCADE,
  applied_at   TEXT    NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (runtime_id)
);

CREATE TABLE IF NOT EXISTS provider_apply_history (
  id                 TEXT PRIMARY KEY,
  provider_id        TEXT    NOT NULL,
  runtime_targets_json TEXT  NOT NULL DEFAULT '[]',
  status             TEXT    NOT NULL DEFAULT 'pending',
  summary            TEXT    NOT NULL DEFAULT '',
  error_message      TEXT,
  created_at         TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS provider_live_backups (
  id             TEXT PRIMARY KEY,
  history_id     TEXT    NOT NULL REFERENCES provider_apply_history(id) ON DELETE CASCADE,
  provider_id    TEXT    NOT NULL,
  runtime_id     TEXT    NOT NULL,
  config_path    TEXT    NOT NULL,
  backup_path    TEXT    NOT NULL,
  content_sha256 TEXT    NOT NULL DEFAULT '',
  created_at     TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_sessions_runtime_active ON sessions(runtime_id, last_active_at DESC);
CREATE INDEX IF NOT EXISTS idx_artifacts_runtime_kind  ON artifacts(runtime_id, kind);
CREATE INDEX IF NOT EXISTS idx_events_occurred_at      ON events(occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_relay_steps_job_index   ON relay_steps(job_id, step_index);
CREATE INDEX IF NOT EXISTS idx_relay_jobs_status_time  ON relay_jobs(status, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_handoff_packets_step_id ON handoff_packets(step_id);
CREATE INDEX IF NOT EXISTS idx_spans_trace_id          ON spans(trace_id);
CREATE INDEX IF NOT EXISTS idx_traces_job_id           ON traces(job_id);
CREATE INDEX IF NOT EXISTS idx_traces_started_at       ON traces(started_at);
CREATE INDEX IF NOT EXISTS idx_approvals_job_id        ON approval_requests(job_id);
CREATE INDEX IF NOT EXISTS idx_approvals_status        ON approval_requests(status);
CREATE INDEX IF NOT EXISTS idx_provider_history_time   ON provider_apply_history(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_provider_backups_time   ON provider_live_backups(created_at DESC);
`;

/**
 * 对已存在的 Phase 1/2/3 表使用 ALTER TABLE ADD COLUMN 补齐 Phase 4 新列。
 * SQLite 不支持 IF NOT EXISTS 于 ADD COLUMN，必须先检查。
 */
export const PHASE4_ALTER_COLUMNS: Array<{ table: string; column: string; ddl: string }> = [
  { table: "relay_jobs",       column: "resumed_from_step_id", ddl: "ALTER TABLE relay_jobs ADD COLUMN resumed_from_step_id TEXT" },
  { table: "relay_jobs",       column: "replay_of",            ddl: "ALTER TABLE relay_jobs ADD COLUMN replay_of TEXT" },
  { table: "relay_steps",      column: "retry_max",            ddl: "ALTER TABLE relay_steps ADD COLUMN retry_max INTEGER NOT NULL DEFAULT 0" },
  { table: "relay_steps",      column: "retry_backoff_ms",     ddl: "ALTER TABLE relay_steps ADD COLUMN retry_backoff_ms INTEGER NOT NULL DEFAULT 1000" },
  { table: "relay_steps",      column: "retry_attempt",        ddl: "ALTER TABLE relay_steps ADD COLUMN retry_attempt INTEGER NOT NULL DEFAULT 0" },
  { table: "relay_steps",      column: "timeout_ms",           ddl: "ALTER TABLE relay_steps ADD COLUMN timeout_ms INTEGER" },
  { table: "relay_steps",      column: "idempotency_key",      ddl: "ALTER TABLE relay_steps ADD COLUMN idempotency_key TEXT" },
  { table: "relay_steps",      column: "cancelled_at",         ddl: "ALTER TABLE relay_steps ADD COLUMN cancelled_at TEXT" },
  { table: "relay_steps",      column: "failure_type",         ddl: "ALTER TABLE relay_steps ADD COLUMN failure_type TEXT" },
  { table: "relay_steps",      column: "error_code",           ddl: "ALTER TABLE relay_steps ADD COLUMN error_code TEXT" },
  { table: "relay_steps",      column: "error_message",        ddl: "ALTER TABLE relay_steps ADD COLUMN error_message TEXT" },
  { table: "relay_steps",      column: "requires_approval",    ddl: "ALTER TABLE relay_steps ADD COLUMN requires_approval INTEGER NOT NULL DEFAULT 0" },
  { table: "relay_steps",      column: "approval_id",          ddl: "ALTER TABLE relay_steps ADD COLUMN approval_id TEXT" },
  { table: "handoff_packets",  column: "delivery_status",      ddl: "ALTER TABLE handoff_packets ADD COLUMN delivery_status TEXT NOT NULL DEFAULT 'pending'" },
  { table: "handoff_packets",  column: "delivered_at",         ddl: "ALTER TABLE handoff_packets ADD COLUMN delivered_at TEXT" },
  { table: "handoff_packets",  column: "acknowledged_at",      ddl: "ALTER TABLE handoff_packets ADD COLUMN acknowledged_at TEXT" },
];
