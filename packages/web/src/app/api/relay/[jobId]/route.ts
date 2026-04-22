import { NextResponse } from "next/server";
import { RelayDatabase, RelayService } from "@relay-hub/core";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ jobId: string }> },
) {
  const { jobId } = await context.params;
  const db = RelayDatabase.create();
  const service = new RelayService(db);

  try {
    const detail = await service.getRelayJob(jobId);
    return NextResponse.json(detail);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const status = message.includes("not found") ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  } finally {
    db.close();
  }
}
