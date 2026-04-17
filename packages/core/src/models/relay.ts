import type { ArtifactRef } from "./artifact";
import type { EventRecord } from "./event";
import type { RuntimeId } from "./runtime";

export const RELAY_JOB_STATUSES = ["pending", "in_progress", "completed", "failed", "cancelled"] as const;

export type RelayJobStatus = (typeof RELAY_JOB_STATUSES)[number];

export const RELAY_STEP_STATUSES = ["pending", "in_progress", "completed", "failed"] as const;

export type RelayStepStatus = (typeof RELAY_STEP_STATUSES)[number];

export interface RelayJob {
  jobId: string;
  goal: string;
  status: RelayJobStatus;
  createdAt: Date;
  updatedAt: Date;
  steps: RelayStep[];
  artifacts: ArtifactRef[];
  timeline: EventRecord[];
}

export interface RelayStep {
  stepId: string;
  fromRuntime: RuntimeId;
  toRuntime: RuntimeId;
  handoffPacket: HandoffPacket;
  expectedOutput: string;
  actualOutput?: string;
  status: RelayStepStatus;
  startedAt?: Date;
  finishedAt?: Date;
}

export interface HandoffPacket {
  task_summary: string;
  current_state: string;
  constraints: string[];
  files_or_paths: string[];
  previous_outputs: string[];
  next_expected_output: string;
  operator_note?: string;
}
