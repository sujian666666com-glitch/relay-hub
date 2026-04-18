import type { ArtifactRef } from "@relay-hub/core";
import { NextResponse } from "next/server";
import { mockArtifacts } from "@/lib/mock-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  let filtered = mockArtifacts;
  const kind = searchParams.get("kind") ?? searchParams.get("type");
  const sessionId = searchParams.get("sessionId");
  if (kind) filtered = filtered.filter((a: ArtifactRef) => a.kind === kind);
  if (sessionId) filtered = filtered.filter((a: ArtifactRef) => a.relatedSessionId === sessionId);
  return NextResponse.json(filtered);
}
