import { NextResponse } from "next/server";
import { RELAY_JOB_STATUSES, RelayDatabase, RelayService, type RelayJobStatus } from "@relay-hub/core";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  if (status && !RELAY_JOB_STATUSES.includes(status as RelayJobStatus)) {
    return NextResponse.json({ error: `Invalid relay status: ${status}` }, { status: 400 });
  }

  const db = RelayDatabase.create();
  const service = new RelayService(db);

  try {
    const jobs = await service.listRelayJobs(status as RelayJobStatus | undefined);
    return NextResponse.json(jobs);
  } finally {
    db.close();
  }
}
