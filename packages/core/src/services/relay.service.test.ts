import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { RelayDatabase } from "../db/database.js";
import { RelayService } from "./relay.service.js";

const tmp = (): string =>
  fs.mkdtempSync(path.join(os.tmpdir(), "relay-service-"));

test("createRelayJob 创建 job/steps/packet，并返回 summary 所需字段", async () => {
  const dir = tmp();
  const db = RelayDatabase.create(path.join(dir, "relay.db"));
  const service = new RelayService(db);

  try {
    const detail = await service.createRelayJob({
      goal: "实现第三阶段 Relay 闭环",
      route: ["claude", "codex", "openclaw"],
      stepOutputs: ["产出设计方案", "产出安全审查结论"],
      constraints: ["禁止 mock", "保留 Phase 2 能力"],
      filesOrPaths: ["/tmp/spec.md"],
      operatorNote: "先补最小 happy path",
    });

    assert.equal(detail.job.status, "in_progress");
    assert.equal(detail.job.steps.length, 2);
    assert.equal(detail.job.steps[0].status, "in_progress");
    assert.equal(detail.job.steps[1].status, "pending");
    assert.deepEqual(detail.currentPacket?.constraints, ["禁止 mock", "保留 Phase 2 能力"]);
    assert.deepEqual(detail.currentPacket?.files_or_paths, ["/tmp/spec.md"]);

    const summaries = await service.listRelayJobs();
    assert.equal(summaries.length, 1);
    assert.equal(summaries[0].totalSteps, 2);
    assert.equal(summaries[0].completedSteps, 0);
    assert.equal(summaries[0].currentStepId, detail.job.steps[0].stepId);
  } finally {
    db.close();
  }
});

test("createRelayJob 拒绝非法 route", async () => {
  const dir = tmp();
  const db = RelayDatabase.create(path.join(dir, "relay.db"));
  const service = new RelayService(db);

  try {
    await assert.rejects(
      service.createRelayJob({
        goal: "非法 route",
        route: ["claude", "claude"],
        stepOutputs: ["不会执行"],
      }),
      /相邻 runtime 不能相同/
    );

    await assert.rejects(
      service.createRelayJob({
        goal: "step output 数量不匹配",
        route: ["claude", "codex", "openclaw"],
        stepOutputs: ["只有一个输出"],
      }),
      /stepOutputs 数量必须等于 route.length - 1/
    );
  } finally {
    db.close();
  }
});

test("advanceRelayJob 推进下一步并保留未解析 artifact 路径", async () => {
  const dir = tmp();
  const db = RelayDatabase.create(path.join(dir, "relay.db"));
  const service = new RelayService(db);

  try {
    db.upsertArtifact({
      id: "codex:/tmp/relay-output.md",
      runtime_id: "codex",
      kind: "prompt",
      name: "relay-output.md",
      path: "/tmp/relay-output.md",
      mtime: "2026-04-22T06:00:00.000Z",
      size: 512,
      hash: "sha256:relay-output",
    });

    const created = await service.createRelayJob({
      goal: "推进多步接力",
      route: ["claude", "codex", "openclaw"],
      stepOutputs: ["给出实现建议", "给出审查结论"],
      constraints: ["必须可回放"],
    });

    const advanced = await service.advanceRelayJob({
      jobId: created.job.jobId,
      actualOutput: "第一步已完成，附上实现建议",
      artifactPaths: ["/tmp/relay-output.md", "/tmp/unresolved.md"],
      relatedSessionIds: ["claude:session-1"],
      operatorNote: "交给 codex 实现",
    });

    assert.equal(advanced.job.status, "in_progress");
    assert.equal(advanced.job.steps[0].status, "completed");
    assert.equal(advanced.job.steps[1].status, "in_progress");
    assert.equal(advanced.currentPacket?.current_state, "第一步已完成，附上实现建议");
    assert.deepEqual(advanced.currentPacket?.files_or_paths, ["/tmp/relay-output.md", "/tmp/unresolved.md"]);
    assert.deepEqual(advanced.currentPacket?.previous_outputs, ["第一步已完成，附上实现建议"]);
    assert.equal(advanced.resolvedArtifacts.length, 1);
    assert.deepEqual(advanced.unresolvedArtifactPaths, ["/tmp/unresolved.md"]);
    assert.deepEqual(advanced.relatedSessionIds, ["claude:session-1"]);
  } finally {
    db.close();
  }
});

test("advanceRelayJob 最后一步完成后 job 置为 completed", async () => {
  const dir = tmp();
  const db = RelayDatabase.create(path.join(dir, "relay.db"));
  const service = new RelayService(db);

  try {
    const created = await service.createRelayJob({
      goal: "完成接力任务",
      route: ["claude", "codex", "openclaw"],
      stepOutputs: ["方案", "结论"],
    });

    await service.advanceRelayJob({
      jobId: created.job.jobId,
      actualOutput: "方案已完成",
    });

    const completed = await service.advanceRelayJob({
      jobId: created.job.jobId,
      actualOutput: "结论已完成",
      relatedSessionIds: ["openclaw:session-9"],
    });

    assert.equal(completed.job.status, "completed");
    assert.equal(completed.job.steps[1].status, "completed");
    assert.ok(completed.job.timeline.some((event) => event.eventType === "job_completed"));
    assert.deepEqual(completed.relatedSessionIds, ["openclaw:session-9"]);

    const summaries = await service.listRelayJobs("completed");
    assert.equal(summaries.length, 1);
    assert.equal(summaries[0].completedSteps, 2);
  } finally {
    db.close();
  }
});
