import assert from "node:assert/strict";
import test from "node:test";
import {
  ARTIFACT_KINDS,
  APPROVAL_STATUSES,
  type ApprovalRequest,
  type ArtifactKind,
  type ArtifactRef,
  FAILURE_TYPES,
  type FailureType,
  type FeedbackPacket,
  HANDOFF_PACKET_DELIVERY_STATUSES,
  type HandoffPacket,
  RELAY_JOB_STATUSES,
  RELAY_STEP_STATUSES,
  RELAY_TIMELINE_EVENT_TYPES,
  type RelayStep,
  type SessionSummary,
  type SpanEvent,
  type TraceContext,
  generateSpanId,
  generateTraceId,
  startSpan,
} from "../index";

test("SessionSummary 契约包含 Phase 2 索引字段", () => {
  const session: SessionSummary = {
    sourceRuntime: "hermes",
    sessionId: "session-1",
    title: "Hermes session",
    cwd: "/tmp/workspace",
    projectPath: "/tmp/project",
    sourcePath: "/tmp/project/sessions/session-1.jsonl",
    sourceMtime: new Date("2026-04-18T12:00:00.000Z"),
    sourceHash: "sha256:session",
    startedAt: new Date("2026-04-18T11:00:00.000Z"),
    lastActiveAt: new Date("2026-04-18T12:30:00.000Z"),
    messageCount: 42,
    tags: ["phase2", "relay-hub"],
  };

  assert.equal(session.sourcePath, "/tmp/project/sessions/session-1.jsonl");
  assert.equal(session.messageCount, 42);
  assert.equal(session.sourceHash, "sha256:session");
});

test("ArtifactRef 契约包含 kind 与文件元信息字段", () => {
  const kind: ArtifactKind = "command";
  const artifact: ArtifactRef = {
    kind,
    sourceRuntime: "hermes",
    path: "/tmp/project/prompts/phase2.md",
    name: "phase2.md",
    description: "Phase 2 prompt",
    relatedSessionId: "session-1",
    relatedJobId: "job-1",
    createdAt: new Date("2026-04-18T11:30:00.000Z"),
    lastUsedAt: new Date("2026-04-18T12:30:00.000Z"),
    mtime: new Date("2026-04-18T12:31:00.000Z"),
    size: 2048,
    hash: "sha256:artifact",
    metadata: { category: "prompt" },
  };

  assert.equal(artifact.kind, "command");
  assert.equal(artifact.size, 2048);
  assert.equal(artifact.hash, "sha256:artifact");
});

test("ARTIFACT_KINDS 暴露第二阶段统一种类枚举", () => {
  assert.deepEqual(ARTIFACT_KINDS, [
    "skill",
    "prompt",
    "task",
    "log",
    "flow",
    "agent",
    "command",
    "config",
  ]);
});

test("Phase 4 RELAY_JOB_STATUSES 包含 waiting_for_retry / waiting_for_human", () => {
  assert.ok(RELAY_JOB_STATUSES.includes("waiting_for_retry"));
  assert.ok(RELAY_JOB_STATUSES.includes("waiting_for_human"));
  assert.ok(RELAY_JOB_STATUSES.includes("cancelled"));
});

test("Phase 4 RELAY_STEP_STATUSES 包含 retrying / timed_out / cancelled", () => {
  assert.ok(RELAY_STEP_STATUSES.includes("retrying"));
  assert.ok(RELAY_STEP_STATUSES.includes("timed_out"));
  assert.ok(RELAY_STEP_STATUSES.includes("cancelled"));
});

test("Phase 4 RELAY_TIMELINE_EVENT_TYPES 包含 4 个 approval 事件", () => {
  assert.ok(RELAY_TIMELINE_EVENT_TYPES.includes("approval_requested"));
  assert.ok(RELAY_TIMELINE_EVENT_TYPES.includes("approval_approved"));
  assert.ok(RELAY_TIMELINE_EVENT_TYPES.includes("approval_rejected"));
  assert.ok(RELAY_TIMELINE_EVENT_TYPES.includes("approval_edited"));
});

test("Phase 4 FAILURE_TYPES 列举 5 种失败分类", () => {
  const failureType: FailureType = "timeout";
  assert.equal(failureType, "timeout");
  assert.deepEqual([...FAILURE_TYPES].sort(), [
    "internal_error",
    "parse_failed",
    "runtime_unavailable",
    "timeout",
    "user_error",
  ]);
});

test("Phase 4 RelayStep 支持 retry/timeout/idempotency/failure 字段", () => {
  const packet: HandoffPacket = {
    task_summary: "task",
    current_state: "in_progress",
    constraints: [],
    files_or_paths: [],
    previous_outputs: [],
    next_expected_output: "next",
    deliveryStatus: "pending",
  };
  const step: RelayStep = {
    stepId: "step-1",
    fromRuntime: "claude",
    toRuntime: "codex",
    expectedOutput: "out",
    status: "retrying",
    artifactPaths: [],
    relatedSessionIds: [],
    handoffPacket: packet,
    retryPolicy: { maxRetries: 3, backoffMs: 1000, currentAttempt: 1 },
    timeoutMs: 60_000,
    idempotencyKey: "abc",
    failureType: "timeout",
    errorCode: "E_TIMEOUT",
    errorMessage: "step exceeded timeout",
    requiresApproval: true,
    approvalId: "approval-1",
  };

  assert.equal(step.retryPolicy?.maxRetries, 3);
  assert.equal(step.timeoutMs, 60_000);
  assert.equal(step.failureType, "timeout");
  assert.equal(step.requiresApproval, true);
  assert.equal(step.handoffPacket?.deliveryStatus, "pending");
  assert.ok(HANDOFF_PACKET_DELIVERY_STATUSES.includes("acknowledged"));
});

test("Phase 4 TraceContext / SpanBuilder 可生成 trace 与链式调用", () => {
  const traceId = generateTraceId();
  const parentSpanId = generateSpanId();
  assert.match(traceId, /^[0-9a-f]{32}$/);
  assert.match(parentSpanId, /^[0-9a-f]{16}$/);

  const span: TraceContext = startSpan(traceId, parentSpanId, "relay.execute", "relay-service")
    .setAttribute("job_id", "job-1")
    .addEvent("step_started", { step_id: "step-1" })
    .setStatus("ok")
    .end();

  assert.equal(span.traceId, traceId);
  assert.equal(span.parentSpanId, parentSpanId);
  assert.equal(span.attributes.job_id, "job-1");
  assert.equal(span.events.length, 1);
  const evt: SpanEvent = span.events[0]!;
  assert.equal(evt.name, "step_started");
  assert.ok(span.endTime instanceof Date);
});

test("Phase 4 ApprovalRequest / FeedbackPacket 类型完整", () => {
  const packet: HandoffPacket = {
    task_summary: "task",
    current_state: "needs review",
    constraints: [],
    files_or_paths: [],
    previous_outputs: [],
    next_expected_output: "next",
  };
  const request: ApprovalRequest = {
    approvalId: "approval-1",
    jobId: "job-1",
    stepId: "step-1",
    requestedAt: new Date("2026-04-23T10:00:00.000Z"),
    status: "pending",
    requestReason: "需要人工审核 packet 内容",
    originalPacket: packet,
  };
  const feedback: FeedbackPacket = {
    fromApprovalId: request.approvalId,
    reason: "字段缺失",
    suggestions: ["补充 files_or_paths"],
    rejectedFields: ["files_or_paths"],
  };

  assert.equal(request.status, "pending");
  assert.ok(APPROVAL_STATUSES.includes("approved"));
  assert.equal(feedback.fromApprovalId, "approval-1");
  assert.equal(feedback.rejectedFields[0], "files_or_paths");
});
