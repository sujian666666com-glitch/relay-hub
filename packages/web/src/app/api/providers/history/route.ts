import { NextResponse } from "next/server";
import { ProviderService, RelayDatabase } from "@relay-hub/core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const db = RelayDatabase.create();
  const service = new ProviderService(db);
  try {
    return NextResponse.json({
      history: service.listHistory(),
      backups: service.listBackups(),
    });
  } finally {
    db.close();
  }
}
