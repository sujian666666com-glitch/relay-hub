import { collectOpenUsageReadModel, type OpenUsageTimeWindow } from "@relay-hub/core";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function parseTimeWindow(value: string | null): OpenUsageTimeWindow {
  switch (value) {
    case "1d":
    case "7d":
    case "30d":
    case "all":
      return value;
    case "24h":
      return "1d";
    default:
      return "7d";
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const timeWindow = parseTimeWindow(searchParams.get("range"));
  const usage = await collectOpenUsageReadModel({ timeWindow });

  return NextResponse.json(usage);
}
