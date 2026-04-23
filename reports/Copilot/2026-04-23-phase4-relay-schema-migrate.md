# Phase 4 — relay-schema-migrate 实施报告

**项目**: relay-hub
**模块**: `packages/core/src/db/schema.ts`、`packages/core/src/db/database.ts`
**日期**: 2026-04-23
**Agent**: Copilot (Claude Opus 4.7)
**提交**: `feat(core): SQLite 扩列与 Phase 4 迁移 (relay/handoff)`

---

## 概述

把 Phase 4 模型层的 retry / timeout / idempotency / failure / approval / delivery 字段下沉到 SQLite：新建路径直接含新列，已有数据库通过 `ALTER TABLE ADD COLUMN` 幂等迁移。

## 新增 / 变更文件

- `packages/core/src/db/schema.ts`
  - `relay_jobs` 新增列：`resumed_from_step_id` / `replay_of`。
  - `relay_steps` 新增列：`retry_max` / `retry_backoff_ms` / `retry_attempt` / `timeout_ms` / `idempotency_key` / `cancelled_at` / `failure_type` / `error_code` / `error_message` / `requires_approval` / `approval_id`。
  - `handoff_packets` 新增列：`delivery_status` / `delivered_at` / `acknowledged_at`。
  - 导出 `PHASE4_ALTER_COLUMNS` 列迁移清单。
- `packages/core/src/db/database.ts`
  - `RelayJobRow` / `RelayStepRow` / `HandoffPacketRow` Row 类型扩列。
  - `insertRelayJob` / `updateRelayJob` / `insertRelayStep` / `updateRelayStep` / `upsertHandoffPacket` prepared statement 同步扩展。
  - 新增 `updateHandoffPacketDelivery`。
  - 新增 `runPhase4Migrations(db)`：基于 `PRAGMA table_info` 检查现有列后执行 ADD COLUMN，幂等可重入。
  - `RelayDatabase.create` 在 `db.exec(SCHEMA_SQL)` 之后调用迁移函数。
- `packages/core/src/services/relay.service.ts`
  - 三个写入点（`insertRelayJob` / `insertRelayStep` / `upsertHandoffPacket`）补齐新列默认值；`mapRelayStep` 输出新字段（retryPolicy/timeoutMs/idempotencyKey/cancelledAt/failureType/errorCode/errorMessage/requiresApproval/approvalId）。
- `packages/core/src/db/phase4.test.ts`（新建）
  - 6 个用例：新表存在、relay_steps 列齐全、ALTER 迁移幂等（裸 SQL 模拟旧库）、handoff delivery_status 默认值与更新。

## 设计决策

- **新建库与旧库走两条路径**：新建库走完整的 `CREATE TABLE` SQL；旧库按 `PHASE4_ALTER_COLUMNS` 列表逐列检查后添加，避免 SQLite ADD COLUMN 不支持 `IF NOT EXISTS` 的限制。
- **NOT NULL 列必须给 DEFAULT**：`retry_max` / `retry_backoff_ms` / `retry_attempt` / `requires_approval` / `delivery_status` 都是 NOT NULL，旧库 ALTER 时通过 `DEFAULT` 自动回填 0 / 1000 / 'pending'。
- **`updateRelayJob` 兼容旧调用**：用 `Pick & Partial` 让旧调用方（只传 4 字段）继续可用，`resumed_from_step_id` / `replay_of` 不显式传时回退已存在值，避免覆盖。
- **保持单数据库文件**：未引入版本表，迁移依赖 PRAGMA 检查，简单且对小型本机部署够用；后续若 schema 复杂可升级为版本号迁移。

## 类型检查 / 测试

- `pnpm typecheck` ✅ 3/3
- `pnpm build` ✅ 3/3
- `npx tsx --test packages/core/src/db/{database,phase4}.test.ts` ✅ 11/11（5 旧 + 6 新）

## 风险与后续

- 服务层尚未消费 retry/timeout/cancel 列（由 `phase4-retry-engine` / `phase4-timeout-cancel` 处理）。
- 未引入显式 schema_version 表；如未来需要 RENAME/DROP COLUMN 需要切到 SQLite "重建表" 模式。
