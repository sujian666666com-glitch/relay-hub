import type {
  ArtifactRef,
  HandoffPacket,
  RelayJob,
  RelayJobDetail,
  RelayJobSummary,
  RelayStep,
  RelayTimelineEvent,
  SessionSummary,
} from "@relay-hub/core";
import type { Locale } from "../i18n/translations";

type DateInput = Date | string | null | undefined;

export type SessionSummaryResponse = Omit<SessionSummary, "sourceMtime" | "startedAt" | "lastActiveAt"> & {
  sourceMtime: DateInput;
  startedAt: DateInput;
  lastActiveAt: DateInput;
};

export type SessionListItem = Omit<SessionSummary, "sourceMtime" | "startedAt" | "lastActiveAt"> & {
  sourceMtime?: Date;
  startedAt?: Date;
  lastActiveAt?: Date;
};

export type ArtifactRefResponse = Omit<ArtifactRef, "createdAt" | "lastUsedAt" | "mtime"> & {
  createdAt: DateInput;
  lastUsedAt?: DateInput;
  mtime: DateInput;
};

export type ArtifactListItem = Omit<ArtifactRef, "createdAt" | "lastUsedAt" | "mtime"> & {
  createdAt?: Date;
  lastUsedAt?: Date;
  mtime?: Date;
};

export type RelayJobSummaryResponse = Omit<RelayJobSummary, "createdAt" | "updatedAt"> & {
  createdAt: DateInput;
  updatedAt: DateInput;
};

export type RelayJobSummaryListItem = Omit<RelayJobSummary, "createdAt" | "updatedAt"> & {
  createdAt?: Date;
  updatedAt?: Date;
};

export type RelayTimelineEventResponse = Omit<RelayTimelineEvent, "timestamp"> & {
  timestamp: DateInput;
};

export type RelayTimelineEventListItem = Omit<RelayTimelineEvent, "timestamp"> & {
  timestamp?: Date;
};

export type RelayStepResponse = Omit<RelayStep, "handoffPacket" | "startedAt" | "finishedAt"> & {
  handoffPacket?: HandoffPacket;
  startedAt?: DateInput;
  finishedAt?: DateInput;
};

export type RelayStepListItem = Omit<RelayStep, "handoffPacket" | "startedAt" | "finishedAt"> & {
  handoffPacket?: HandoffPacket;
  startedAt?: Date;
  finishedAt?: Date;
};

export type RelayJobResponse = Omit<RelayJob, "createdAt" | "updatedAt" | "steps" | "artifacts" | "timeline"> & {
  createdAt: DateInput;
  updatedAt: DateInput;
  steps: RelayStepResponse[];
  artifacts: ArtifactRefResponse[];
  timeline: RelayTimelineEventResponse[];
};

export type RelayJobListItem = Omit<RelayJob, "createdAt" | "updatedAt" | "steps" | "artifacts" | "timeline"> & {
  createdAt?: Date;
  updatedAt?: Date;
  steps: RelayStepListItem[];
  artifacts: ArtifactListItem[];
  timeline: RelayTimelineEventListItem[];
};

export type RelayJobDetailResponse = Omit<RelayJobDetail, "job" | "resolvedArtifacts"> & {
  job: RelayJobResponse;
  resolvedArtifacts: ArtifactRefResponse[];
};

export type RelayJobDetailItem = Omit<RelayJobDetail, "job" | "resolvedArtifacts"> & {
  job: RelayJobListItem;
  resolvedArtifacts: ArtifactListItem[];
};

export function parseOptionalDate(value: DateInput): Date | undefined {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? undefined : value;
  }

  if (typeof value !== "string" || value.trim().length === 0) {
    return undefined;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export function formatOptionalDateTime(value: DateInput, locale: Locale, fallback: string): string {
  const parsed = parseOptionalDate(value);
  if (!parsed) {
    return fallback;
  }

  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

export function mapSessionSummaryFromApi(record: SessionSummaryResponse): SessionListItem {
  return {
    ...record,
    sourceMtime: parseOptionalDate(record.sourceMtime),
    startedAt: parseOptionalDate(record.startedAt),
    lastActiveAt: parseOptionalDate(record.lastActiveAt),
  };
}

export function mapArtifactRefFromApi(record: ArtifactRefResponse): ArtifactListItem {
  return {
    ...record,
    createdAt: parseOptionalDate(record.createdAt),
    lastUsedAt: parseOptionalDate(record.lastUsedAt),
    mtime: parseOptionalDate(record.mtime),
  };
}

export function mapRelayJobSummaryFromApi(record: RelayJobSummaryResponse): RelayJobSummaryListItem {
  return {
    ...record,
    createdAt: parseOptionalDate(record.createdAt),
    updatedAt: parseOptionalDate(record.updatedAt),
  };
}

export function mapRelayTimelineEventFromApi(record: RelayTimelineEventResponse): RelayTimelineEventListItem {
  return {
    ...record,
    timestamp: parseOptionalDate(record.timestamp),
  };
}

export function mapRelayStepFromApi(record: RelayStepResponse): RelayStepListItem {
  return {
    ...record,
    startedAt: parseOptionalDate(record.startedAt),
    finishedAt: parseOptionalDate(record.finishedAt),
  };
}

export function mapRelayJobFromApi(record: RelayJobResponse): RelayJobListItem {
  return {
    ...record,
    createdAt: parseOptionalDate(record.createdAt),
    updatedAt: parseOptionalDate(record.updatedAt),
    steps: record.steps.map(mapRelayStepFromApi),
    artifacts: record.artifacts.map(mapArtifactRefFromApi),
    timeline: record.timeline.map(mapRelayTimelineEventFromApi),
  };
}

export function mapRelayJobDetailFromApi(record: RelayJobDetailResponse): RelayJobDetailItem {
  return {
    ...record,
    job: mapRelayJobFromApi(record.job),
    resolvedArtifacts: record.resolvedArtifacts.map(mapArtifactRefFromApi),
  };
}
