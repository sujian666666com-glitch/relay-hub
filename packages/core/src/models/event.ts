import type { RuntimeId } from "./runtime";

export const EVENT_TYPES = [
  "tool_call",
  "message",
  "error",
  "status_change",
  "session_start",
  "session_end"
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

export interface EventRecord {
  timestamp: Date;
  sourceRuntime: RuntimeId;
  eventType: EventType;
  summary: string;
  sessionId?: string;
  rawPreview: Record<string, unknown>;
}
