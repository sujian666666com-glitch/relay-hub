import type { RelayDatabase } from "../db/database.js";

export interface CursorState {
  scope: string;
  lastScanAt: string;
  lastMtime: string;
  lastHash: string;
}

export function readCursor(db: RelayDatabase, scope: string): CursorState | undefined {
  const row = db.getCursor(scope);
  if (!row) return undefined;
  return {
    scope: row.scope,
    lastScanAt: row.last_scan_at,
    lastMtime: row.last_mtime,
    lastHash: row.last_hash,
  };
}

export function writeCursor(db: RelayDatabase, state: CursorState): void {
  db.setCursor({
    scope: state.scope,
    last_scan_at: state.lastScanAt,
    last_mtime: state.lastMtime,
    last_hash: state.lastHash,
  });
}

export function toISO(date: Date | string): string {
  if (typeof date === "string") return date;
  return date.toISOString();
}
