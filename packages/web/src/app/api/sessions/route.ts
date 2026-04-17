import type { SessionSummary } from "@relay-hub/core";
import { NextResponse } from "next/server";
import { mockSessions } from "@/lib/mock-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const runtime = searchParams.get("runtime");
  const filtered = runtime
    ? mockSessions.filter((s: SessionSummary) => s.sourceRuntime === runtime)
    : mockSessions;
  return NextResponse.json(filtered);
}
