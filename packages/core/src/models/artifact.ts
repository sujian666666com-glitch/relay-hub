import type { RuntimeId } from "./runtime";

export const ARTIFACT_TYPES = ["skill", "prompt", "file", "task", "config", "log", "output"] as const;

export type ArtifactType = (typeof ARTIFACT_TYPES)[number];

export interface ArtifactRef {
  type: ArtifactType;
  sourceRuntime: RuntimeId;
  path: string;
  name: string;
  description: string;
  relatedSessionId?: string;
  relatedJobId?: string;
  createdAt: Date;
  lastUsedAt?: Date;
  metadata: Record<string, unknown>;
}
