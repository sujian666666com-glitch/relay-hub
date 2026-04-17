import { NextResponse } from "next/server";
import { mockRuntimes } from "@/lib/mock-data";

export async function GET() {
  return NextResponse.json(mockRuntimes);
}
