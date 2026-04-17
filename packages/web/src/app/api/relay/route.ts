import { NextResponse } from "next/server";
import { mockRelayJobs } from "@/lib/mock-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const filtered = status ? mockRelayJobs.filter((j) => j.status === status) : mockRelayJobs;
  return NextResponse.json(filtered);
}
