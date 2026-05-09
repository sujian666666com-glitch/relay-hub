import type { RuntimeId } from "./runtime";

export const PROVIDER_API_FORMATS = ["anthropic", "openai_chat", "openai_responses"] as const;

export type ProviderApiFormat = (typeof PROVIDER_API_FORMATS)[number];

export type ProviderRuntimeTarget = Extract<RuntimeId, "codex" | "claude" | "openclaw">;

export const PROVIDER_RUNTIME_TARGETS: ProviderRuntimeTarget[] = ["codex", "claude", "openclaw"];

export interface ProviderProfile {
  id: string;
  name: string;
  category: string;
  baseUrl: string;
  apiKey?: string;
  apiKeyPreview: string;
  model: string;
  apiFormat: ProviderApiFormat;
  runtimeTargets: ProviderRuntimeTarget[];
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProviderPreset {
  id: string;
  name: string;
  category: string;
  baseUrl: string;
  model: string;
  apiFormat: ProviderApiFormat;
  runtimeTargets: ProviderRuntimeTarget[];
  notes: string;
}

export interface ProviderUpsertInput {
  id?: string;
  name: string;
  category?: string;
  baseUrl: string;
  apiKey?: string;
  model: string;
  apiFormat?: ProviderApiFormat;
  runtimeTargets?: ProviderRuntimeTarget[];
  notes?: string;
}

export interface ProviderPreviewChange {
  runtimeId: ProviderRuntimeTarget;
  configPath: string;
  beforeText: string;
  afterText: string;
  changed: boolean;
}

export interface ProviderPreview {
  provider: ProviderProfile;
  changes: ProviderPreviewChange[];
}

export interface ProviderApplyHistory {
  id: string;
  providerId: string;
  runtimeTargets: ProviderRuntimeTarget[];
  status: "pending" | "completed" | "failed";
  summary: string;
  errorMessage?: string;
  createdAt: Date;
}

export interface ProviderLiveBackup {
  id: string;
  historyId: string;
  providerId: string;
  runtimeId: ProviderRuntimeTarget;
  configPath: string;
  backupPath: string;
  contentSha256: string;
  createdAt: Date;
}
