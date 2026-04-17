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
`;
