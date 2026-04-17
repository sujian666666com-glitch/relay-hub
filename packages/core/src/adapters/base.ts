import type { ArtifactRef, ArtifactType, RuntimeSnapshot, SessionSummary } from "../models";

export interface ArtifactFilter {
  sessionId?: string;
  type?: ArtifactType;
}

export const RUNTIME_HEALTH_STATUSES = ["healthy", "degraded", "offline"] as const;

export type RuntimeHealthStatus = (typeof RUNTIME_HEALTH_STATUSES)[number];

export interface RuntimeHealthResult {
  status: RuntimeHealthStatus;
  details?: Record<string, unknown>;
}

export interface RuntimeAction {
  type: string;
  payload?: Record<string, unknown>;
}

export interface ActionResult {
  success: boolean;
  message?: string;
  data?: Record<string, unknown>;
}

export const CHUNK_TYPES = ["text", "metadata", "error"] as const;

export type ChunkType = (typeof CHUNK_TYPES)[number];

export interface Chunk {
  type: ChunkType;
  content: string;
  done?: boolean;
  metadata?: Record<string, unknown>;
}

export interface RuntimeAdapter {
  discover(): Promise<RuntimeSnapshot | null>;
  listSessions(): Promise<SessionSummary[]>;
  readSession(sessionId: string): Promise<SessionSummary | null>;
  listArtifacts(filter?: ArtifactFilter): Promise<ArtifactRef[]>;
  health(): Promise<RuntimeHealthResult>;
  runAction?(action: RuntimeAction): Promise<ActionResult>;
  sendMessage?(sessionId: string, message: string): AsyncIterable<Chunk>;
}
