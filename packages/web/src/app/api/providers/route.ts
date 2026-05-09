import { NextResponse } from "next/server";
import { ProviderService, RelayDatabase, type ProviderUpsertInput } from "@relay-hub/core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const db = RelayDatabase.create();
  const service = new ProviderService(db);
  try {
    return NextResponse.json({
      providers: service.listProviders(),
      presets: service.presets(),
    });
  } finally {
    db.close();
  }
}

export async function POST(request: Request) {
  const input = await request.json() as ProviderUpsertInput & { presetId?: string };
  const db = RelayDatabase.create();
  const service = new ProviderService(db);
  try {
    const provider = input.presetId
      ? service.createFromPreset(input.presetId, input.apiKey ?? "", input)
      : service.upsertProvider(input);
    return NextResponse.json(provider, { status: 201 });
  } finally {
    db.close();
  }
}
