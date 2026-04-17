import { NextResponse } from "next/server";
import { getRuntimeSnapshots } from "@/lib/runtimes";

export const dynamic = "force-dynamic";

export async function GET() {
  const runtimes = await getRuntimeSnapshots();
  return NextResponse.json(runtimes);
}
