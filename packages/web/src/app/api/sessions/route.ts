import type { SessionSummary, RuntimeId } from "@relay-hub/core";
import { NextResponse } from "next/server";
import { RelayDatabase } from "@relay-hub/core/db";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const runtime = searchParams.get("runtime");
  const limit = parseInt(searchParams.get("limit") || "50", 10);
  const since = searchParams.get("since");

  const db = RelayDatabase.create();

  try {
    let query = "SELECT * FROM sessions";
    const conditions: string[] = [];
    const params: any[] = [];

    if (runtime) {
      conditions.push("runtime_id = ?");
      params.push(runtime);
    }

    if (since) {
      conditions.push("last_active_at > ?");
      params.push(since);
    }

    if (conditions.length > 0) {
      query += " WHERE " + conditions.join(" AND ");
    }

    query += " ORDER BY last_active_at DESC LIMIT ?";
    params.push(limit);

    const rows = db.raw.prepare(query).all(...params) as Array<{
      id: string;
      runtime_id: string;
      title: string;
      started_at: string;
      last_active_at: string;
      message_count: number;
      source_path: string;
      source_mtime: string;
      source_hash: string;
    }>;

    const sessions: SessionSummary[] = rows.map((row) => {
      const [sourceRuntime, sessionId] = row.id.split(":");
      return {
        sourceRuntime: (sourceRuntime || row.runtime_id) as RuntimeId,
        sessionId: sessionId || row.id,
        title: row.title,
        cwd: "", // Not available in DB, using empty string
        projectPath: "", // Not available in DB, using empty string
        sourcePath: row.source_path,
        sourceMtime: new Date(row.source_mtime),
        sourceHash: row.source_hash,
        startedAt: new Date(row.started_at),
        lastActiveAt: new Date(row.last_active_at),
        messageCount: row.message_count,
        tags: [], // Not available in DB, using empty array
      };
    });

    return NextResponse.json(sessions);
  } finally {
    db.close();
  }
}
