# [L2/高层] Job resume/replay/restart-from-step

**Task**: `phase4-resume-replay`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

实现 relay job 的恢复与回放能力，让被打断的任务可以从断点恢复、从头重放、或从指定步骤重新开始。

## Scope

- `RelayService.resumeJob(jobId)` — 从最后一个 failed/timed_out step 恢复执行
  - 将 failed/timed_out step 重置为 pending
  - 重新生成 handoff packet
  - job 状态改回 in_progress
  - 记录 `resumed_from_step_id`
- `RelayService.replayJob(jobId)` — 创建一个新 job，复制原 job 的 route 和参数
  - 新 job 的 `replayOf` 字段指向原 jobId
  - 所有 steps 重新开始
  - 保留原 job 完整历史
- `RelayService.restartFromStep(jobId, stepIndex)` — 从指定步骤重新开始
  - stepIndex 之前的 step 保留 completed 状态
  - stepIndex 及之后的 step 重置为 pending
  - 重新生成对应的 handoff packet

## Out of Scope

- 部分 step 结果的合并策略

## Files or Modules

- `packages/core/src/services/relay.service.ts`

## Acceptance

- [ ] resume 可从 failed step 恢复
- [ ] replay 可创建完整副本
- [ ] restartFromStep 可从指定步骤重开
- [ ] 原 job 历史完整保留
- [ ] timeline 记录 `job_resumed` / `job_replayed` / `job_restarted` 事件
- [ ] 单元测试覆盖
- [ ] `pnpm typecheck` 通过

## Notes

- 依赖 `phase4-retry-engine`
- resume 与 retry 的区别：retry 重试当前 step，resume 从失败点继续整个 job

## Result

-

## Verification

- `pnpm typecheck`
- `pnpm build`
- 单元测试

## Report

-
