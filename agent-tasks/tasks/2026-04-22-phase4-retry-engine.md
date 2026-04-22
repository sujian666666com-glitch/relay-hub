# [L2/核心] RelayService retry 引擎实现

**Task**: `phase4-retry-engine`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

在 RelayService 中实现 retry 引擎，让 step 失败后可以按照 retry policy 自动或手动重试。

## Scope

- `RelayService.retryStep(jobId, stepId)` — 重试指定 step
- 自动判断 FailureType 是否允许重试
- 检查 retry_attempt < retry_max
- 重试时 step 状态变为 `retrying`，attempt +1
- 重试成功后正常推进；重试耗尽后标记 `failed`
- job 状态随之变为 `waiting_for_retry` 或 `failed`
- 支持指数退避（backoff_ms * 2^attempt）
- timeline 记录 retry 事件：`step_retried`

## Out of Scope

- 自动异步重试调度（本阶段手动或 CLI 触发）
- timeout 检测（由 phase4-timeout-cancel 处理）

## Files or Modules

- `packages/core/src/services/relay.service.ts`
- `packages/core/src/models/relay.ts`（需要新增 `step_retried` 事件类型）

## Acceptance

- [ ] retryStep 可正确重试 failed step
- [ ] 重试次数不超过 retry_max
- [ ] 不可重试的 FailureType 被拒绝
- [ ] timeline 正确记录重试事件
- [ ] 单元测试覆盖：正常重试 / 超出限制 / 不可重试类型
- [ ] `pnpm typecheck` 通过

## Notes

- 依赖 `phase4-relay-schema-migrate` + `phase4-failure-classification`
- 指数退避只影响建议等待时间，不阻塞同步调用

## Result

-

## Verification

- `pnpm typecheck`
- `pnpm build`
- 单元测试

## Report

-
