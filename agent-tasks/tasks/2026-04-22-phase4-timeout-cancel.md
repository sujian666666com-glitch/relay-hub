# [L2/核心] 超时检测与取消流程

**Task**: `phase4-timeout-cancel`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

为 relay step 实现超时检测与取消能力，让长时间未完成的步骤可以被自动标记超时或被手动取消。

## Scope

- `RelayService.checkTimeouts()` — 扫描所有 in_progress steps，超过 timeout_ms 的标记为 `timed_out`
- `RelayService.cancelStep(jobId, stepId, reason?)` — 手动取消指定 step
- `RelayService.cancelJob(jobId, reason?)` — 取消整个 job（所有 pending/in_progress steps 标记 cancelled）
- 超时的 step 自动设置 `failureType: 'timeout'`
- 取消的 step 设置 `cancelledAt` 时间戳
- timeline 记录 `step_timed_out` / `step_cancelled` / `job_cancelled` 事件
- `RelayJobStatus` 新增状态：`'cancelled'`（已有）确认可用
- `RelayStepStatus` 新增 `'timed_out' | 'cancelled'` 已由 model-extend 定义

## Out of Scope

- 自动定时扫描调度（本阶段由 CLI 或 cron 触发 checkTimeouts）

## Files or Modules

- `packages/core/src/services/relay.service.ts`
- `packages/core/src/models/relay.ts`

## Acceptance

- [ ] 超时 step 正确标记 timed_out + failureType
- [ ] 手动取消 step/job 正确更新状态
- [ ] timeline 记录超时与取消事件
- [ ] 单元测试覆盖
- [ ] `pnpm typecheck` 通过

## Notes

- 依赖 `phase4-relay-schema-migrate`

## Result

-

## Verification

- `pnpm typecheck`
- `pnpm build`
- 单元测试

## Report

-
