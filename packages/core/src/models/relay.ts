import type { ArtifactRef } from "./artifact";
import type { RuntimeId } from "./runtime";

export const RELAY_JOB_STATUSES = [
  "pending",
  "in_progress",
  "waiting_for_retry",
  "waiting_for_human",
  "completed",
  "failed",
  "cancelled",
] as const;

export type RelayJobStatus = (typeof RELAY_JOB_STATUSES)[number];

export const RELAY_STEP_STATUSES = [
  "pending",
  "in_progress",
  "retrying",
  "completed",
  "failed",
  "timed_out",
  "cancelled",
] as const;

export type RelayStepStatus = (typeof RELAY_STEP_STATUSES)[number];

export const RELAY_TIMELINE_EVENT_TYPES = [
  "job_created",
  "step_started",
  "step_completed",
  "packet_generated",
  "job_completed",
  "approval_requested",
  "approval_approved",
  "approval_rejected",
  "approval_edited",
] as const;

export type RelayTimelineEventType = (typeof RELAY_TIMELINE_EVENT_TYPES)[number];

export const FAILURE_TYPES = [
  "user_error",
  "runtime_unavailable",
  "parse_failed",
  "timeout",
  "internal_error",
] as const;

export type FailureType = (typeof FAILURE_TYPES)[number];

export const HANDOFF_PACKET_DELIVERY_STATUSES = [
  "pending",
  "acknowledged",
  "failed",
  "expired",
] as const;

export type HandoffPacketDeliveryStatus = (typeof HANDOFF_PACKET_DELIVERY_STATUSES)[number];

export interface RetryPolicy {
  maxRetries: number;
  backoffMs: number;
  currentAttempt: number;
}

export interface RelayTimelineEvent {
  timestamp: Date;
  eventType: RelayTimelineEventType;
  summary: string;
  stepId?: string;
  fromRuntime?: RuntimeId;
  toRuntime?: RuntimeId;
  metadata: Record<string, unknown>;
}

export interface RelayJobSummary {
  jobId: string;
  goal: string;
  status: RelayJobStatus;
  createdAt: Date;
  updatedAt: Date;
  currentStepId?: string;
  totalSteps: number;
  completedSteps: number;
}

export interface RelayJob {
  jobId: string;
  goal: string;
  status: RelayJobStatus;
  createdAt: Date;
  updatedAt: Date;
  steps: RelayStep[];
  artifacts: ArtifactRef[];
  timeline: RelayTimelineEvent[];
  resumedFromStepId?: string;
  replayOf?: string;
}

export interface RelayStep {
  stepId: string;
  fromRuntime: RuntimeId;
  toRuntime: RuntimeId;
  handoffPacket?: HandoffPacket;
  expectedOutput: string;
  actualOutput?: string;
  status: RelayStepStatus;
  artifactPaths: string[];
  relatedSessionIds: string[];
  operatorNote?: string;
  startedAt?: Date;
  finishedAt?: Date;
  retryPolicy?: RetryPolicy;
  timeoutMs?: number;
  idempotencyKey?: string;
  cancelledAt?: Date;
  failureType?: FailureType;
  errorCode?: string;
  errorMessage?: string;
  requiresApproval?: boolean;
  approvalId?: string;
}

export interface HandoffPacket {
  task_summary: string;
  current_state: string;
  constraints: string[];
  files_or_paths: string[];
  previous_outputs: string[];
  next_expected_output: string;
  operator_note?: string;
  deliveryStatus?: HandoffPacketDeliveryStatus;
  deliveredAt?: Date;
  acknowledgedAt?: Date;
}
