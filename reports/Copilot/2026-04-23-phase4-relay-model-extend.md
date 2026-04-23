# Phase 4 — relay-model-extend 实施报告

**项目**: relay-hub
**模块**: `packages/core/src/models/relay.ts`
**日期**: 2026-04-23
**Agent**: Copilot (Claude Opus 4.7)
**提交**: `feat(core): 扩展 Relay 模型 retry/timeout/idempotency/failure 字段`

---

## 概述

为 Phase 4「可恢复执行」铺底，扩展 `RelayJob` / `RelayStep` / `HandoffPacket` 类型与状态枚举，新增失败类型与 retry 策略结构，所有新字段均为 optional，保持向后兼容。

## 新增 / 变更文件

- `packages/core/src/models/relay.ts`
  - `RELAY_JOB_STATUSES` 增补 `waiting_for_retry` / `waiting_for_human`。
  - `RELAY_STEP_STATUSES` 增补 `retrying` / `timed_out` / `cancelled`。
  - `RELAY_TIMELINE_EVENT_TYPES` 增补 4 个 `approval_*` 事件（与 approval-model 协同）。
  - 新增 `FAILURE_TYPES` 联合 + `FailureType` 类型。
  - 新增 `HANDOFF_PACKET_DELIVERY_STATUSES` + `HandoffPacketDeliveryStatus`。
  - 新增 `RetryPolicy` 接口。
  - `RelayStep` 新增：`retryPolicy?` / `timeoutMs?` / `idempotencyKey?` / `cancelledAt?` / `failureType?` / `errorCode?` / `errorMessage?` / `requiresApproval?` / `approvalId?`。
  - `RelayJob` 新增：`resumedFromStepId?` / `replayOf?`。
  - `HandoffPacket` 新增：`deliveryStatus?` / `deliveredAt?` / `acknowledgedAt?`。
- `packages/core/src/services/relay.service.ts`
  - `buildTimeline` 中 `typeOrder` 同步补齐 4 个 approval 事件键，使 `Record<RelayTimelineEventType, number>` 完整。
- `packages/web/src/components/status-badge.tsx` + `packages/web/src/i18n/translations.ts`
  - 同步补齐新状态的 badge class 与中英文文案，保持 `Record<BadgeStatus, string>` 完整，`pnpm build`（含 next 严格类型检查）通过。
- `packages/core/src/models/contracts.test.ts`
  - 新增契约测试：`RELAY_JOB_STATUSES` / `RELAY_STEP_STATUSES` / `RELAY_TIMELINE_EVENT_TYPES` / `FAILURE_TYPES` / `RelayStep` 新字段。

## 设计决策

- **全部新字段 optional**：避免破坏既有 `RelayService` 与 SQLite 行映射，列迁移留给 `phase4-relay-schema-migrate`。
- **`approval_*` timeline 事件类型与 approval-model 同步落地**：`RELAY_TIMELINE_EVENT_TYPES` 是只读元组，approval 任务也需要它，因此本任务一次性补齐避免冲突。
- **沿用 `as const` 元组 + `(typeof X)[number]` 模式**，与 Phase 2 模型保持一致。
- **状态 badge 与翻译同步扩展**：上游模型扩展会触发 web 包的严格 `Record` 校验，必须在同一交付内修复以满足"不破坏现有编译"验收项。

## 类型检查 / 测试

- `pnpm typecheck` ✅ (3/3 packages 通过)
- `pnpm build` ✅ (含 web `next build`)
- `npx tsx --test packages/core/src/models/contracts.test.ts` ✅ 10/10 通过

## 风险与后续

- 列存储未迁移：`relay_steps` / `handoff_packets` 表暂未新增列，新字段读写需配合 `phase4-relay-schema-migrate` 才能落库。
- `RelayService.advanceRelayJob` 当前仍按 `pending → in_progress → completed/failed` 推进，新增的 `retrying` / `waiting_for_*` 状态尚无写入路径，由 `phase4-retry-engine` 等核心服务任务消费。
