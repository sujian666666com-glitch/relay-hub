import { NextResponse } from "next/server";
import { RelayDatabase } from "@relay-hub/core/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const db = RelayDatabase.create();

    // Get recent status_change events
    const events = db.raw
      .prepare(`
        SELECT * FROM events
        WHERE kind = 'status_change'
        ORDER BY occurred_at DESC
        LIMIT 50
      `)
      .all();

    db.close();

    // Parse payload_json for each event
    const parsedEvents = events.map((event: any) => {
      try {
        const payload = JSON.parse(event.payload_json);
        return {
          id: event.id,
          runtime_id: event.runtime_id,
          kind: event.kind,
          payload,
          occurred_at: event.occurred_at,
        };
      } catch {
        return {
          id: event.id,
          runtime_id: event.runtime_id,
          kind: event.kind,
          payload: null,
          occurred_at: event.occurred_at,
        };
      }
    });

    return NextResponse.json({ events: parsedEvents });
  } catch (error) {
    console.error("Failed to fetch monitor events:", error);
    return NextResponse.json({ events: [] }, { status: 500 });
  }
}
