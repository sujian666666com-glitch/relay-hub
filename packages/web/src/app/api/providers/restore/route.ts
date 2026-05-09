import { NextResponse } from "next/server";
import { ProviderService, RelayDatabase } from "@relay-hub/core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const input = await request.json() as { backupId?: string; confirm?: boolean };
  if (!input.backupId) {
    return NextResponse.json({ error: "backupId is required" }, { status: 400 });
  }
  if (input.confirm !== true) {
    return NextResponse.json({ error: "confirm=true is required before restoring live configs" }, { status: 400 });
  }

  const db = RelayDatabase.create();
  const service = new ProviderService(db);
  try {
    return NextResponse.json(service.restoreBackup(input.backupId));
  } finally {
    db.close();
  }
}
