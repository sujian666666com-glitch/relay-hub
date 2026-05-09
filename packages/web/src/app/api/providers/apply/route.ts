import { NextResponse } from "next/server";
import { ProviderService, RelayDatabase, type ProviderRuntimeTarget } from "@relay-hub/core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const input = await request.json() as {
    providerId?: string;
    runtimeTargets?: ProviderRuntimeTarget[];
    confirm?: boolean;
  };
  if (!input.providerId) {
    return NextResponse.json({ error: "providerId is required" }, { status: 400 });
  }
  if (input.confirm !== true) {
    return NextResponse.json({ error: "confirm=true is required before writing live configs" }, { status: 400 });
  }

  const db = RelayDatabase.create();
  const service = new ProviderService(db);
  try {
    return NextResponse.json(service.apply(input.providerId, input.runtimeTargets));
  } finally {
    db.close();
  }
}
