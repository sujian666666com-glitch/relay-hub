import crypto from "node:crypto";
import type { ArtifactRef, ArtifactKind } from "../models/artifact";
import type {
  HandoffPacket,
  RelayJob,
  RelayJobStatus,
  RelayJobSummary,
  RelayStep,
  RelayTimelineEvent,
} from "../models/relay";
import type { RuntimeId } from "../models/runtime";
import type {
  ArtifactRow,
  HandoffPacketRow,
  RelayDatabase,
  RelayJobRow,
  RelayStepRow,
} from "../db/database";

export interface CreateRelayJobInput {
  goal: string;
  route: RuntimeId[];
  stepOutputs: string[];
  constraints?: string[];
  filesOrPaths?: string[];
  operatorNote?: string;
  /** 与 route 同长度，可选；标记每一步是否需要人工审批。 */
  stepRequiresApproval?: boolean[];
}

export interface AdvanceRelayJobInput {
  jobId: string;
  actualOutput: string;
  artifactPaths?: string[];
  relatedSessionIds?: string[];
  operatorNote?: string;
}

export interface RelayJobDetail {
  job: RelayJob;
  currentPacket?: HandoffPacket;
  resolvedArtifacts: ArtifactRef[];
  unresolvedArtifactPaths: string[];
  relatedSessionIds: string[];
}

const RELAY_HANDOFF_TEMPLATE = "relay-handoff-v1";

function nowIso(date: Date = new Date()): string {
  return date.toISOString();
}

function parseJsonArray(value: string | null | undefined): string[] {
  if (!value) {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function parsePacket(row?: HandoffPacketRow): HandoffPacket | undefined {
  if (!row) {
    return undefined;
  }

  return JSON.parse(row.packet_json) as HandoffPacket;
}

function mapArtifactRow(row: ArtifactRow): ArtifactRef {
  return {
    kind: row.kind as ArtifactKind,
    sourceRuntime: row.runtime_id as RuntimeId,
    path: row.path,
    name: row.name,
    description: "",
    createdAt: new Date(row.mtime),
    mtime: new Date(row.mtime),
    size: row.size,
    hash: row.hash || undefined,
    metadata: {},
  };
}

function buildTimeline(jobRow: RelayJobRow, steps: RelayStep[], packetRows: Map<string, HandoffPacketRow>): RelayTimelineEvent[] {
  const events: RelayTimelineEvent[] = [
    {
      timestamp: new Date(jobRow.created_at),
      eventType: "job_created",
      summary: `创建接力任务：${jobRow.goal}`,
      metadata: {},
    },
  ];

  for (const step of steps) {
    if (step.startedAt) {
      events.push({
        timestamp: step.startedAt,
        eventType: "step_started",
        summary: `开始步骤：${step.fromRuntime} -> ${step.toRuntime}`,
        stepId: step.stepId,
        fromRuntime: step.fromRuntime,
        toRuntime: step.toRuntime,
        metadata: { status: step.status },
      });
    }

    const packetRow = packetRows.get(step.stepId);
    if (packetRow) {
      events.push({
        timestamp: new Date(packetRow.created_at),
        eventType: "packet_generated",
        summary: `生成交接包：${step.fromRuntime} -> ${step.toRuntime}`,
        stepId: step.stepId,
        fromRuntime: step.fromRuntime,
        toRuntime: step.toRuntime,
        metadata: { template: packetRow.template },
      });
    }

    if (step.finishedAt) {
      events.push({
        timestamp: step.finishedAt,
        eventType: "step_completed",
        summary: `完成步骤：${step.fromRuntime} -> ${step.toRuntime}`,
        stepId: step.stepId,
        fromRuntime: step.fromRuntime,
        toRuntime: step.toRuntime,
        metadata: { actualOutput: step.actualOutput ?? "" },
      });
    }
  }

  if (jobRow.status === "completed") {
    events.push({
      timestamp: new Date(jobRow.updated_at),
      eventType: "job_completed",
      summary: `接力任务已完成：${jobRow.goal}`,
      metadata: {},
    });
  }

  const typeOrder: Record<RelayTimelineEvent["eventType"], number> = {
    job_created: 0,
    step_started: 1,
    packet_generated: 2,
    step_completed: 3,
    job_completed: 4,
    approval_requested: 5,
    approval_approved: 6,
    approval_rejected: 7,
    approval_edited: 8,
  };

  return events.sort((left, right) => {
    const delta = left.timestamp.getTime() - right.timestamp.getTime();
    if (delta !== 0) {
      return delta;
    }
    return typeOrder[left.eventType] - typeOrder[right.eventType];
  });
}

function ensureRoute(route: RuntimeId[], stepOutputs: string[]): void {
  if (route.length < 2) {
    throw new Error("route 至少需要 2 个 runtime");
  }
  if (stepOutputs.length !== route.length - 1) {
    throw new Error("stepOutputs 数量必须等于 route.length - 1");
  }
  for (let index = 0; index < route.length - 1; index += 1) {
    if (route[index] === route[index + 1]) {
      throw new Error("相邻 runtime 不能相同");
    }
  }
}

function chooseCurrentStepId(jobStatus: RelayJobStatus, steps: RelayStep[]): string | undefined {
  const inProgress = steps.find((step) => step.status === "in_progress");
  if (inProgress) {
    return inProgress.stepId;
  }

  if (jobStatus === "completed" || jobStatus === "failed" || jobStatus === "cancelled") {
    return steps.at(-1)?.stepId;
  }

  return steps.find((step) => step.status === "pending")?.stepId;
}

export class RelayService {
  constructor(private readonly db: RelayDatabase) {}

  async createRelayJob(input: CreateRelayJobInput): Promise<RelayJobDetail> {
    ensureRoute(input.route, input.stepOutputs);

    const createdAt = nowIso();
    const jobId = crypto.randomUUID();
    const constraints = input.constraints ?? [];
    const filesOrPaths = input.filesOrPaths ?? [];

    this.db.transaction(() => {
      this.db.insertRelayJob({
        id: jobId,
        goal: input.goal,
        status: "in_progress",
        created_at: createdAt,
        updated_at: createdAt,
        resumed_from_step_id: null,
        replay_of: null,
      });

      const stepApprovalFlags = input.stepRequiresApproval ?? [];
      for (let index = 0; index < input.stepOutputs.length; index += 1) {
        const stepId = crypto.randomUUID();
        const isFirstStep = index === 0;
        this.db.insertRelayStep({
          id: stepId,
          job_id: jobId,
          step_index: index,
          from_runtime: input.route[index],
          to_runtime: input.route[index + 1],
          expected_output: input.stepOutputs[index],
          actual_output: null,
          status: isFirstStep ? "in_progress" : "pending",
          started_at: isFirstStep ? createdAt : null,
          finished_at: null,
          artifact_paths_json: "[]",
          related_session_ids_json: "[]",
          operator_note: isFirstStep ? input.operatorNote ?? null : null,
          retry_max: 0,
          retry_backoff_ms: 1000,
          retry_attempt: 0,
          timeout_ms: null,
          idempotency_key: null,
          cancelled_at: null,
          failure_type: null,
          error_code: null,
          error_message: null,
          requires_approval: stepApprovalFlags[index] ? 1 : 0,
          approval_id: null,
        });

        if (isFirstStep) {
          const packet: HandoffPacket = {
            task_summary: input.goal,
            current_state: "",
            constraints,
            files_or_paths: filesOrPaths,
            previous_outputs: [],
            next_expected_output: input.stepOutputs[index],
            operator_note: input.operatorNote,
          };

          this.db.upsertHandoffPacket({
            step_id: stepId,
            template: RELAY_HANDOFF_TEMPLATE,
            packet_json: JSON.stringify(packet),
            created_at: createdAt,
            updated_at: createdAt,
            delivery_status: "pending",
            delivered_at: null,
            acknowledged_at: null,
          });
        }
      }
    });

    return this.getRelayJob(jobId);
  }

  async listRelayJobs(status?: RelayJobStatus): Promise<RelayJobSummary[]> {
    return this.db.listRelayJobs(status).map((jobRow) => {
      const steps = this.db.listRelaySteps(jobRow.id);
      const mappedSteps = steps.map((stepRow) => this.mapRelayStep(stepRow, undefined));
      return {
        jobId: jobRow.id,
        goal: jobRow.goal,
        status: jobRow.status as RelayJobStatus,
        createdAt: new Date(jobRow.created_at),
        updatedAt: new Date(jobRow.updated_at),
        currentStepId: chooseCurrentStepId(jobRow.status as RelayJobStatus, mappedSteps),
        totalSteps: mappedSteps.length,
        completedSteps: mappedSteps.filter((step) => step.status === "completed").length,
      };
    });
  }

  async getRelayJob(jobId: string): Promise<RelayJobDetail> {
    const jobRow = this.db.getRelayJob(jobId);
    if (!jobRow) {
      throw new Error(`Relay job not found: ${jobId}`);
    }

    const stepRows = this.db.listRelaySteps(jobId);
    const packetRows = new Map(
      this.db.listHandoffPackets(jobId).map((row) => [row.step_id, row] as const)
    );
    const steps = stepRows.map((row) => this.mapRelayStep(row, parsePacket(packetRows.get(row.id))));

    const artifactPaths = Array.from(new Set(steps.flatMap((step) => step.artifactPaths)));
    const resolvedArtifacts = this.db.findArtifactsByPaths(artifactPaths).map(mapArtifactRow);
    const resolvedPaths = new Set(resolvedArtifacts.map((artifact) => artifact.path));
    const unresolvedArtifactPaths = artifactPaths.filter((artifactPath) => !resolvedPaths.has(artifactPath));
    const relatedSessionIds = Array.from(new Set(steps.flatMap((step) => step.relatedSessionIds)));

    const currentStepId = chooseCurrentStepId(jobRow.status as RelayJobStatus, steps);
    const currentPacket = currentStepId
      ? parsePacket(packetRows.get(currentStepId))
      : parsePacket(packetRows.get(steps.at(-1)?.stepId ?? ""));

    const job: RelayJob = {
      jobId: jobRow.id,
      goal: jobRow.goal,
      status: jobRow.status as RelayJobStatus,
      createdAt: new Date(jobRow.created_at),
      updatedAt: new Date(jobRow.updated_at),
      steps,
      artifacts: resolvedArtifacts,
      timeline: buildTimeline(jobRow, steps, packetRows),
    };

    return {
      job,
      currentPacket,
      resolvedArtifacts,
      unresolvedArtifactPaths,
      relatedSessionIds,
    };
  }

  async advanceRelayJob(input: AdvanceRelayJobInput): Promise<RelayJobDetail> {
    const job = this.db.getRelayJob(input.jobId);
    if (!job) {
      throw new Error(`Relay job not found: ${input.jobId}`);
    }
    if (job.status !== "in_progress") {
      throw new Error(`Relay job is not in progress: ${input.jobId}`);
    }

    const currentStep = this.db.getCurrentRelayStep(input.jobId);
    if (!currentStep) {
      throw new Error(`Relay job has no in-progress step: ${input.jobId}`);
    }

    const packetRow = this.db.getHandoffPacket(currentStep.id);
    const currentPacket = parsePacket(packetRow);
    const timestamp = nowIso();
    const artifactPaths = input.artifactPaths ?? [];
    const relatedSessionIds = input.relatedSessionIds ?? [];

    this.db.transaction(() => {
      this.db.updateRelayStep({
        ...currentStep,
        actual_output: input.actualOutput,
        status: "completed",
        finished_at: timestamp,
        artifact_paths_json: JSON.stringify(artifactPaths),
        related_session_ids_json: JSON.stringify(relatedSessionIds),
        operator_note: input.operatorNote ?? currentStep.operator_note,
      });

      const stepRows = this.db.listRelaySteps(input.jobId);
      const nextStep = stepRows.find((step) => step.step_index === currentStep.step_index + 1);

      if (nextStep) {
        this.db.updateRelayStep({
          ...nextStep,
          status: "in_progress",
          started_at: timestamp,
          operator_note: input.operatorNote ?? nextStep.operator_note,
        });

        const completedSteps = this.db
          .listRelaySteps(input.jobId)
          .filter((step) => step.step_index <= currentStep.step_index);
        const previousOutputs = completedSteps
          .map((step) => step.step_index === currentStep.step_index ? input.actualOutput : step.actual_output)
          .filter((value): value is string => typeof value === "string" && value.length > 0);

        const nextPacket: HandoffPacket = {
          task_summary: job.goal,
          current_state: input.actualOutput,
          constraints: currentPacket?.constraints ?? [],
          files_or_paths: artifactPaths,
          previous_outputs: previousOutputs,
          next_expected_output: nextStep.expected_output,
          operator_note: input.operatorNote,
        };

        this.db.upsertHandoffPacket({
          step_id: nextStep.id,
          template: RELAY_HANDOFF_TEMPLATE,
          packet_json: JSON.stringify(nextPacket),
          created_at: timestamp,
          updated_at: timestamp,
          delivery_status: "pending",
          delivered_at: null,
          acknowledged_at: null,
        });

        this.db.updateRelayJob({
          id: job.id,
          goal: job.goal,
          status: "in_progress",
          updated_at: timestamp,
        });
        return;
      }

      this.db.updateRelayJob({
        id: job.id,
        goal: job.goal,
        status: "completed",
        updated_at: timestamp,
      });
    });

    return this.getRelayJob(input.jobId);
  }

  private mapRelayStep(row: RelayStepRow, handoffPacket?: HandoffPacket): RelayStep {
    return {
      stepId: row.id,
      fromRuntime: row.from_runtime as RuntimeId,
      toRuntime: row.to_runtime as RuntimeId,
      handoffPacket,
      expectedOutput: row.expected_output,
      actualOutput: row.actual_output ?? undefined,
      status: row.status as RelayStep["status"],
      artifactPaths: parseJsonArray(row.artifact_paths_json),
      relatedSessionIds: parseJsonArray(row.related_session_ids_json),
      operatorNote: row.operator_note ?? undefined,
      startedAt: row.started_at ? new Date(row.started_at) : undefined,
      finishedAt: row.finished_at ? new Date(row.finished_at) : undefined,
      retryPolicy: row.retry_max > 0 || row.retry_attempt > 0
        ? { maxRetries: row.retry_max, backoffMs: row.retry_backoff_ms, currentAttempt: row.retry_attempt }
        : undefined,
      timeoutMs: row.timeout_ms ?? undefined,
      idempotencyKey: row.idempotency_key ?? undefined,
      cancelledAt: row.cancelled_at ? new Date(row.cancelled_at) : undefined,
      failureType: (row.failure_type ?? undefined) as RelayStep["failureType"],
      errorCode: row.error_code ?? undefined,
      errorMessage: row.error_message ?? undefined,
      requiresApproval: row.requires_approval === 1 ? true : undefined,
      approvalId: row.approval_id ?? undefined,
    };
  }
}
