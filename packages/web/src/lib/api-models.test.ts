import assert from "node:assert/strict";
import test from "node:test";
import {
  formatOptionalDateTime,
  mapArtifactRefFromApi,
  mapRelayJobDetailFromApi,
  mapRelayJobSummaryFromApi,
  mapSessionSummaryFromApi,
  parseOptionalDate,
} from "./api-models";

test("mapSessionSummaryFromApi 将 API 时间字符串转换为 Date", () => {
  const session = mapSessionSummaryFromApi({
    sourceRuntime: "codex",
    sessionId: "session-001",
    title: "Date hydration bugfix",
    cwd: "/Users/ik/Desktop/team",
    projectPath: "/Users/ik/Desktop/team",
    sourcePath: "/tmp/session.jsonl",
    sourceMtime: "2026-04-22T03:00:00.000Z",
    sourceHash: "sha256:test",
    startedAt: "2026-04-22T02:59:00.000Z",
    lastActiveAt: "2026-04-22T03:01:00.000Z",
    messageCount: 3,
    tags: ["bugfix"],
  });

  assert.ok(session.sourceMtime instanceof Date);
  assert.ok(session.startedAt instanceof Date);
  assert.ok(session.lastActiveAt instanceof Date);
  assert.equal(session.startedAt?.toISOString(), "2026-04-22T02:59:00.000Z");
});

test("mapArtifactRefFromApi 遇到非法时间时返回 undefined 而不是保留 Invalid Date", () => {
  const artifact = mapArtifactRefFromApi({
    kind: "log",
    sourceRuntime: "codex",
    path: "/tmp/logs_2.sqlite",
    name: "logs_2.sqlite",
    description: "",
    createdAt: "invalid-date",
    lastUsedAt: "2026-04-22T03:22:35.570Z",
    mtime: "2026-04-22T03:22:35.570Z",
    size: 1024,
    hash: "sha256:artifact",
    metadata: {},
  });

  assert.equal(artifact.createdAt, undefined);
  assert.ok(artifact.lastUsedAt instanceof Date);
  assert.ok(artifact.mtime instanceof Date);
});

test("formatOptionalDateTime 对非法或缺失值返回占位符", () => {
  assert.equal(formatOptionalDateTime("invalid-date", "zh", "—"), "—");
  assert.equal(formatOptionalDateTime(undefined, "en", "—"), "—");

  const formatted = formatOptionalDateTime("2026-04-22T03:22:35.570Z", "zh", "—");
  assert.notEqual(formatted, "—");
});

test("parseOptionalDate 不返回 Invalid Date", () => {
  assert.equal(parseOptionalDate(""), undefined);
  assert.equal(parseOptionalDate("not-a-date"), undefined);
  assert.equal(parseOptionalDate(new Date("invalid")), undefined);
});

test("mapRelayJobSummaryFromApi 将 summary 时间字符串转换为 Date", () => {
  const summary = mapRelayJobSummaryFromApi({
    jobId: "relay-001",
    goal: "第三阶段接力",
    status: "in_progress",
    createdAt: "2026-04-22T03:00:00.000Z",
    updatedAt: "2026-04-22T03:10:00.000Z",
    currentStepId: "step-001",
    totalSteps: 2,
    completedSteps: 1,
  });

  assert.ok(summary.createdAt instanceof Date);
  assert.ok(summary.updatedAt instanceof Date);
});

test("mapRelayJobDetailFromApi 能安全转换嵌套 relay 日期字段", () => {
  const detail = mapRelayJobDetailFromApi({
    job: {
      jobId: "relay-001",
      goal: "第三阶段接力",
      status: "completed",
      createdAt: "2026-04-22T03:00:00.000Z",
      updatedAt: "2026-04-22T03:20:00.000Z",
      steps: [
        {
          stepId: "step-001",
          fromRuntime: "claude",
          toRuntime: "codex",
          handoffPacket: {
            task_summary: "实现 relay",
            current_state: "",
            constraints: ["真实数据"],
            files_or_paths: ["/tmp/spec.md"],
            previous_outputs: [],
            next_expected_output: "实现方案",
          },
          expectedOutput: "实现方案",
          actualOutput: "方案完成",
          status: "completed",
          artifactPaths: ["/tmp/spec.md"],
          relatedSessionIds: ["claude:session-1"],
          startedAt: "2026-04-22T03:00:00.000Z",
          finishedAt: "2026-04-22T03:10:00.000Z",
        },
      ],
      artifacts: [],
      timeline: [
        {
          timestamp: "2026-04-22T03:00:00.000Z",
          eventType: "job_created",
          summary: "创建任务",
          metadata: {},
        },
      ],
    },
    currentPacket: {
      task_summary: "实现 relay",
      current_state: "方案完成",
      constraints: ["真实数据"],
      files_or_paths: ["/tmp/spec.md"],
      previous_outputs: ["方案完成"],
      next_expected_output: "实现方案",
    },
    resolvedArtifacts: [],
    unresolvedArtifactPaths: ["/tmp/unresolved.md"],
    relatedSessionIds: ["claude:session-1"],
  });

  assert.ok(detail.job.createdAt instanceof Date);
  assert.ok(detail.job.steps[0].startedAt instanceof Date);
  assert.ok(detail.job.timeline[0].timestamp instanceof Date);
});
