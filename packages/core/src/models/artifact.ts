import type { RuntimeId } from "./runtime";

export const ARTIFACT_KINDS = ["skill", "prompt", "task", "log", "flow", "agent", "command", "config"] as const;

export type ArtifactKind = (typeof ARTIFACT_KINDS)[number];

// Backward-compatible aliases for existing imports while Phase 2 callers migrate.
export const ARTIFACT_TYPES = ARTIFACT_KINDS;
export type ArtifactType = ArtifactKind;

export interface ArtifactRef {
  kind: ArtifactKind;
  sourceRuntime: RuntimeId;
  path: string;
  name: string;
  description: string;
  relatedSessionId?: string;
  relatedJobId?: string;
  createdAt: Date;
  lastUsedAt?: Date;
  mtime: Date;
  size: number;
  hash?: string;
  metadata: Record<string, unknown>;
}
