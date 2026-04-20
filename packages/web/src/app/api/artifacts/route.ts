import type { ArtifactRef, RuntimeId } from "@relay-hub/core";
import { NextResponse } from "next/server";
import { RelayDatabase } from "@relay-hub/core/db";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const runtime = searchParams.get("runtime");
  const kind = searchParams.get("kind");
  const limit = parseInt(searchParams.get("limit") ?? "100", 10);

  const db = RelayDatabase.create();

  try {
    let query = "SELECT * FROM artifacts";
    const conditions: string[] = [];
    const params: any[] = [];

    if (runtime) {
      conditions.push("runtime_id = ?");
      params.push(runtime);
    }

    if (kind) {
      conditions.push("kind = ?");
      params.push(kind);
    }

    if (conditions.length > 0) {
      query += " WHERE " + conditions.join(" AND ");
    }

    query += " ORDER BY mtime DESC LIMIT ?";
    params.push(limit);

    const rows = db.raw.prepare(query).all(...params) as Array<{
      id: string;
      runtime_id: string;
      kind: string;
      name: string;
      path: string;
      mtime: string;
      size: number;
      hash: string;
    }>;

    const artifacts: ArtifactRef[] = rows.map((row) => ({
      kind: row.kind as any,
      sourceRuntime: row.runtime_id as RuntimeId,
      path: row.path,
      name: row.name,
      description: "",
      createdAt: new Date(row.mtime),
      mtime: new Date(row.mtime),
      size: row.size,
      hash: row.hash,
      metadata: {},
    }));

    return NextResponse.json(artifacts);
  } finally {
    db.close();
  }
}
