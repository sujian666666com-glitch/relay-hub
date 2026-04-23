# [L2/基础] 扩展 Relay 模型：retry/timeout/idempotency/failure_type

**Task**: `phase4-relay-model-extend`
**Status**: `完成`
**Assigned Agent**: `copilot`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: `2026-04-23 10:00 +0800`
**Completed At**: `2026-04-23 11:30 +0800`
**Condition**: `已完成并验证通过`

---

## Goal

扩展 `packages/core/src/models/relay.ts` 中的 RelayJob / RelayStep / HandoffPacket 类型定义，为可恢复执行提供模型基础。

## Scope

- `RelayStep` 新增字段：
  - `retryPolicy?: { maxRetries: number; backoffMs: number; currentAttempt: number }`
  - `timeoutMs?: number`
  - `idempotencyKey?: string`
  - `cancelledAt?: Date`
  - `failureType?: FailureType`
  - `errorCode?: string`
  - `errorMessage?: string`
- `RelayJob` 新增字段：
  - `resumedFromStepId?: string`
  - `replayOf?: string` (原 jobId)
- `HandoffPacket` 新增字段：
  - `deliveryStatus: 'pending' | 'acknowledged' | 'failed' | 'expired'`
  - `deliveredAt?: Date`
  - `acknowledgedAt?: Date`
- 新增 `FailureType` 联合类型：`'user_error' | 'runtime_unavailable' | 'parse_failed' | 'timeout' | 'internal_error'`
- `RelayJobStatus` 新增状态：`'waiting_for_retry'`
- `RelayStepStatus` 新增状态：`'retrying' | 'timed_out' | 'cancelled'`

## Out of Scope

- SQLite 列变更（由 phase4-relay-schema-migrate 处理）
- 服务层逻辑变更

## Files or Modules

- `packages/core/src/models/relay.ts`
- `packages/core/src/models/index.ts`（导出新类型）

## Acceptance

- [ ] 新增类型定义编译通过（`pnpm typecheck`）
- [ ] 新增类型正确导出
- [ ] 不破坏现有 RelayService 编译

## Notes

- 这是 Epic A 的基石任务，所有其他 Story 依赖此
- 新增字段全部为 optional，保持向后兼容

## Result

- `RelayStep` 新增 retry/timeout/idempotency/failure/approval 字段全部为 optional。
- `RelayJob` 新增 `resumedFromStepId` / `replayOf`。
- `HandoffPacket` 新增 `deliveryStatus` / `deliveredAt` / `acknowledgedAt`。
- `RELAY_JOB_STATUSES` 新增 `waiting_for_retry` / `waiting_for_human`；`RELAY_STEP_STATUSES` 新增 `retrying` / `timed_out` / `cancelled`。
- `FAILURE_TYPES` / `FailureType` / `RetryPolicy` / `HandoffPacketDeliveryStatus` 已定义并从 `models/index.ts` 导出。
- 同步修复 `relay.service.ts` 中 `typeOrder` 与 `web/status-badge.tsx`、`web/i18n/translations.ts` 以适配新枚举。

## Verification

- `pnpm typecheck` ✅ (3/3)
- `pnpm build` ✅
- `npx tsx --test packages/core/src/models/contracts.test.ts` ✅ 10/10

## Report

- [reports/Copilot/2026-04-23-phase4-relay-model-extend.md](/Users/ik/Desktop/team/reports/Copilot/2026-04-23-phase4-relay-model-extend.md)
