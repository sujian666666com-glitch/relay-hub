import { NextResponse } from "next/server";
import { mockRuntimes, mockHealthResults, mockEvents } from "@/lib/mock-data";

export async function GET() {
  return NextResponse.json({
    runtimes: mockRuntimes,
    health: mockHealthResults,
    events: mockEvents,
  });
}
