import type { RuntimeAdapter } from "../adapters/base";
import type { RuntimeId } from "../models/runtime";
import type { SessionSummary } from "../models/session";
import type { ArtifactRef } from "../models/artifact";
import type { RelayDatabase } from "../db/database";
import { readCursor, writeCursor, toISO } from "./cursor";

export interface SyncResult {
  added: number;
  updated: number;
  removed: number;
}

export async function syncSessions(
  runtimeId: RuntimeId,
  adapter: RuntimeAdapter,
  db: RelayDatabase,
): Promise<SyncResult> {
  const sessions = await adapter.listSessions();
  const result: SyncResult = { added: 0, updated: 0, removed: 0 };
  const scope = `sessions:${runtimeId}`;
  const cursor = readCursor(db, scope);

  // Build set of current source paths
  const currentPaths = new Set(sessions.map((s) => s.sourcePath));

  // Get existing sessions from DB for this runtime to detect removals
  const existingSessions = db.raw
    .prepare(`SELECT source_path FROM sessions WHERE runtime_id = ?`)
    .all(runtimeId) as { source_path: string }[];

  const existingPaths = new Set(existingSessions.map((s) => s.source_path));

  // Process current sessions
  for (const session of sessions) {
    const id = `${runtimeId}:${session.sessionId}`;
    const row = {
      id,
      runtime_id: runtimeId,
      title: session.title,
      started_at: toISO(session.startedAt),
      last_active_at: toISO(session.lastActiveAt),
      message_count: session.messageCount,
      source_path: session.sourcePath,
      source_mtime: toISO(session.sourceMtime),
      source_hash: session.sourceHash ?? "",
    };

    const existedBefore = existingPaths.has(session.sourcePath);

    if (!existedBefore) {
      // New session
      db.upsertSession(row);
      db.insertEvent({
        runtime_id: runtimeId,
        kind: "session_added",
        payload_json: JSON.stringify({
          sessionId: session.sessionId,
          sourcePath: session.sourcePath,
        }),
        occurred_at: new Date().toISOString(),
      });
      result.added++;
    } else {
      // Check if session was updated by comparing mtime
      const existingRow = db.raw
        .prepare(`SELECT source_mtime, source_hash FROM sessions WHERE source_path = ?`)
        .get(session.sourcePath) as { source_mtime: string; source_hash: string } | undefined;

      const mtimeChanged = !existingRow || toISO(session.sourceMtime) !== existingRow.source_mtime;
      const hashChanged = !existingRow || (session.sourceHash ?? "") !== existingRow.source_hash;

      if (mtimeChanged || hashChanged) {
        db.upsertSession(row);
        db.insertEvent({
          runtime_id: runtimeId,
          kind: "session_updated",
          payload_json: JSON.stringify({
            sessionId: session.sessionId,
            sourcePath: session.sourcePath,
          }),
          occurred_at: new Date().toISOString(),
        });
        result.updated++;
      }
    }
  }

  // Detect removed sessions (paths that existed before but not in current list)
  for (const path of existingPaths) {
    if (!currentPaths.has(path)) {
      db.raw.prepare(`DELETE FROM sessions WHERE source_path = ?`).run(path);
      db.insertEvent({
        runtime_id: runtimeId,
        kind: "session_removed",
        payload_json: JSON.stringify({ sourcePath: path }),
        occurred_at: new Date().toISOString(),
      });
      result.removed++;
    }
  }

  // Update cursor with the latest mtime from all sessions
  const maxMtime =
    sessions.length > 0
      ? sessions.reduce((max, s) => {
          const m = toISO(s.sourceMtime);
          return m > max ? m : max;
        }, "")
      : "";

  writeCursor(db, {
    scope,
    lastScanAt: new Date().toISOString(),
    lastMtime: maxMtime,
    lastHash: "",
  });

  return result;
}

export async function syncArtifacts(
  runtimeId: RuntimeId,
  adapter: RuntimeAdapter,
  db: RelayDatabase,
): Promise<SyncResult> {
  const artifacts = await adapter.listArtifacts();
  const result: SyncResult = { added: 0, updated: 0, removed: 0 };
  const scope = `artifacts:${runtimeId}`;
  const cursor = readCursor(db, scope);

  // Build set of current paths
  const currentPaths = new Set(artifacts.map((a) => a.path));

  // Get existing artifacts from DB for this runtime to detect removals
  const existingArtifacts = db.raw
    .prepare(`SELECT path FROM artifacts WHERE runtime_id = ?`)
    .all(runtimeId) as { path: string }[];

  const existingPaths = new Set(existingArtifacts.map((a) => a.path));

  // Process current artifacts
  for (const artifact of artifacts) {
    const id = `${runtimeId}:${artifact.path}`;
    const row = {
      id,
      runtime_id: runtimeId,
      kind: artifact.kind,
      name: artifact.name,
      path: artifact.path,
      mtime: toISO(artifact.mtime),
      size: artifact.size,
      hash: artifact.hash ?? "",
    };

    const existedBefore = existingPaths.has(artifact.path);

    if (!existedBefore) {
      // New artifact
      db.upsertArtifact(row);
      db.insertEvent({
        runtime_id: runtimeId,
        kind: "artifact_added",
        payload_json: JSON.stringify({
          kind: artifact.kind,
          path: artifact.path,
          name: artifact.name,
        }),
        occurred_at: new Date().toISOString(),
      });
      result.added++;
    } else {
      // Check if artifact was updated by comparing mtime and hash
      const existingRow = db.raw
        .prepare(`SELECT mtime, hash FROM artifacts WHERE path = ?`)
        .get(artifact.path) as { mtime: string; hash: string } | undefined;

      const mtimeChanged = !existingRow || toISO(artifact.mtime) !== existingRow.mtime;
      const hashChanged = !existingRow || (artifact.hash ?? "") !== existingRow.hash;

      if (mtimeChanged || hashChanged) {
        db.upsertArtifact(row);
        db.insertEvent({
          runtime_id: runtimeId,
          kind: "artifact_changed",
          payload_json: JSON.stringify({
            kind: artifact.kind,
            path: artifact.path,
            name: artifact.name,
          }),
          occurred_at: new Date().toISOString(),
        });
        result.updated++;
      }
    }
  }

  // Detect removed artifacts (paths that existed before but not in current list)
  for (const path of existingPaths) {
    if (!currentPaths.has(path)) {
      db.raw.prepare(`DELETE FROM artifacts WHERE path = ?`).run(path);
      db.insertEvent({
        runtime_id: runtimeId,
        kind: "artifact_removed",
        payload_json: JSON.stringify({ path }),
        occurred_at: new Date().toISOString(),
      });
      result.removed++;
    }
  }

  // Update cursor with the latest mtime from all artifacts
  const maxMtime =
    artifacts.length > 0
      ? artifacts.reduce((max, a) => {
          const m = toISO(a.mtime);
          return m > max ? m : max;
        }, "")
      : "";

  writeCursor(db, {
    scope,
    lastScanAt: new Date().toISOString(),
    lastMtime: maxMtime,
    lastHash: "",
  });

  return result;
}
