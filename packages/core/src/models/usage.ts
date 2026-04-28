export const USAGE_SNAPSHOT_STATUSES = [
  "ok",
  "near_limit",
  "limited",
  "auth_required",
  "unsupported",
  "error",
  "unknown",
] as const;

export type UsageSnapshotStatus = (typeof USAGE_SNAPSHOT_STATUSES)[number];

export const USAGE_SOURCE_STATUSES = ["connected", "degraded", "unavailable"] as const;

export type UsageSourceStatus = (typeof USAGE_SOURCE_STATUSES)[number];

export interface UsageMetric {
  limit?: number;
  remaining?: number;
  used?: number;
  unit: string;
  window: string;
  percentRemaining?: number;
  percentUsed?: number;
}

export interface UsageSnapshot {
  snapshotId: string;
  providerId: string;
  accountId: string;
  capturedAt: string;
  status: UsageSnapshotStatus;
  metrics: Record<string, UsageMetric>;
  resets: Record<string, string>;
  attributes: Record<string, string>;
  diagnostics: Record<string, string>;
  message?: string;
  source: "openusage";
}

export interface UsageSourceInfo {
  id: "openusage";
  status: UsageSourceStatus;
  socketPath: string;
  checkedAt: string;
  daemonVersion?: string;
  apiVersion?: string;
  integrationVersion?: string;
  providerRegistryHash?: string;
  message?: string;
}

export interface UsageSummary {
  totalSnapshots: number;
  okSnapshots: number;
  limitedSnapshots: number;
  authRequiredSnapshots: number;
  errorSnapshots: number;
  providers: string[];
  generatedAt: string;
}

export interface UsageReadModel {
  source: UsageSourceInfo;
  snapshots: UsageSnapshot[];
  summary: UsageSummary;
}

export interface OpenUsageRawMetric {
  limit?: number | null;
  remaining?: number | null;
  used?: number | null;
  unit?: string;
  window?: string;
}

export interface OpenUsageRawSnapshot {
  provider_id?: string;
  account_id?: string;
  timestamp?: string;
  status?: string;
  metrics?: Record<string, OpenUsageRawMetric>;
  resets?: Record<string, string>;
  attributes?: Record<string, string>;
  diagnostics?: Record<string, string>;
  message?: string;
}

export interface OpenUsageReadModelResponse {
  snapshots?: Record<string, OpenUsageRawSnapshot>;
}

const SENSITIVE_KEY_PATTERN = /(api[_-]?key|token|secret|password|authorization|credential|cookie)/i;

function normalizeFiniteNumber(value: number | null | undefined): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return undefined;
  }
  return value;
}

function roundPercent(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value * 10) / 10));
}

function normalizeTimestamp(value: string | undefined): string {
  if (!value) {
    return new Date().toISOString();
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString();
  }
  return parsed.toISOString();
}

function buildMetric(raw: OpenUsageRawMetric | undefined): UsageMetric {
  const limit = normalizeFiniteNumber(raw?.limit);
  const remaining = normalizeFiniteNumber(raw?.remaining);
  const used = normalizeFiniteNumber(raw?.used);
  const metric: UsageMetric = {
    unit: String(raw?.unit ?? ""),
    window: String(raw?.window ?? ""),
  };

  if (limit !== undefined) {
    metric.limit = limit;
  }
  if (remaining !== undefined) {
    metric.remaining = remaining;
  }
  if (used !== undefined) {
    metric.used = used;
  }
  if (limit !== undefined && limit > 0 && remaining !== undefined) {
    metric.percentRemaining = roundPercent((remaining / limit) * 100);
  }
  if (limit !== undefined && limit > 0 && used !== undefined) {
    metric.percentUsed = roundPercent((used / limit) * 100);
  }

  return metric;
}

export function normalizeUsageSnapshotStatus(status: string | undefined): UsageSnapshotStatus {
  switch (String(status ?? "").trim().toUpperCase()) {
    case "OK":
      return "ok";
    case "NEAR_LIMIT":
      return "near_limit";
    case "LIMITED":
      return "limited";
    case "AUTH_REQUIRED":
      return "auth_required";
    case "UNSUPPORTED":
      return "unsupported";
    case "ERROR":
      return "error";
    default:
      return "unknown";
  }
}

export function sanitizeUsageStringMap(input: Record<string, string> | undefined): Record<string, string> {
  const output: Record<string, string> = {};
  for (const [key, value] of Object.entries(input ?? {})) {
    const normalizedKey = key.trim();
    if (!normalizedKey || SENSITIVE_KEY_PATTERN.test(normalizedKey)) {
      continue;
    }
    output[normalizedKey] = value;
  }
  return output;
}

export function normalizeOpenUsageSnapshots(
  snapshots: Record<string, OpenUsageRawSnapshot> | undefined,
): UsageSnapshot[] {
  return Object.entries(snapshots ?? {})
    .map(([fallbackId, raw]) => {
      const providerId = String(raw.provider_id ?? "unknown").trim() || "unknown";
      const accountId = String(raw.account_id ?? fallbackId ?? "default").trim() || "default";
      const capturedAt = normalizeTimestamp(raw.timestamp);
      const metrics = Object.fromEntries(
        Object.entries(raw.metrics ?? {})
          .filter(([key]) => key.trim() !== "")
          .map(([key, metric]) => [key.trim(), buildMetric(metric)]),
      );

      return {
        snapshotId: `${providerId}:${accountId}`,
        providerId,
        accountId,
        capturedAt,
        status: normalizeUsageSnapshotStatus(raw.status),
        metrics,
        resets: raw.resets ?? {},
        attributes: sanitizeUsageStringMap(raw.attributes),
        diagnostics: sanitizeUsageStringMap(raw.diagnostics),
        message: raw.message,
        source: "openusage" as const,
      };
    })
    .sort((left, right) => {
      if (left.providerId !== right.providerId) {
        return left.providerId.localeCompare(right.providerId);
      }
      return left.accountId.localeCompare(right.accountId);
    });
}

export function buildUsageSummary(snapshots: UsageSnapshot[]): UsageSummary {
  const providers = [...new Set(snapshots.map((snapshot) => snapshot.providerId))].sort();
  return {
    totalSnapshots: snapshots.length,
    okSnapshots: snapshots.filter((snapshot) => snapshot.status === "ok").length,
    limitedSnapshots: snapshots.filter((snapshot) => snapshot.status === "near_limit" || snapshot.status === "limited").length,
    authRequiredSnapshots: snapshots.filter((snapshot) => snapshot.status === "auth_required").length,
    errorSnapshots: snapshots.filter((snapshot) => snapshot.status === "error" || snapshot.status === "unknown").length,
    providers,
    generatedAt: new Date().toISOString(),
  };
}

export function createUnavailableUsageReadModel(socketPath: string, message: string): UsageReadModel {
  return {
    source: {
      id: "openusage",
      status: "unavailable",
      socketPath,
      checkedAt: new Date().toISOString(),
      message,
    },
    snapshots: [],
    summary: buildUsageSummary([]),
  };
}
