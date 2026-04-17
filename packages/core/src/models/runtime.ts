export const RUNTIME_IDS = ["claude", "codex", "openclaw", "hermes"] as const;

export type RuntimeId = (typeof RUNTIME_IDS)[number];

export const RUNTIME_STATUSES = ["running", "idle", "stopped", "degraded"] as const;

export type RuntimeStatus = (typeof RUNTIME_STATUSES)[number];

export interface RuntimeSnapshot {
  runtimeId: RuntimeId;
  status: RuntimeStatus;
  version: string;
  installPath: string;
  capabilities: string[];
  lastActiveAt: Date;
  sourceAvailability: Record<string, boolean>;
  configSummary: Record<string, unknown>;
}
