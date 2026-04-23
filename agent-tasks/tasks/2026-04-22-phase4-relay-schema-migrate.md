# [L2/基础] SQLite Schema 迁移：relay_steps 新增 retry/timeout 列

**Task**: `phase4-relay-schema-migrate`
**Status**: `完成`
**Assigned Agent**: `copilot`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: `2026-04-23 12:00 +0800`
**Completed At**: `2026-04-23 14:00 +0800`
**Condition**: `已完成并验证通过`

---

## Goal

扩展 SQLite schema，为 relay_jobs / relay_steps / handoff_packets 表新增可恢复执行所需的列。

## Scope

- `relay_steps` 新增列：
  - `retry_max INTEGER DEFAULT 0`
  - `retry_backoff_ms INTEGER DEFAULT 1000`
  - `retry_attempt INTEGER DEFAULT 0`
  - `timeout_ms INTEGER`
  - `idempotency_key TEXT`
  - `cancelled_at TEXT`
  - `failure_type TEXT` (user_error / runtime_unavailable / parse_failed / timeout / internal_error)
  - `error_code TEXT`
  - `error_message TEXT`
- `relay_jobs` 新增列：
  - `resumed_from_step_id TEXT`
  - `replay_of TEXT`
- `handoff_packets` 新增列：
  - `delivery_status TEXT NOT NULL DEFAULT 'pending'`
  - `delivered_at TEXT`
  - `acknowledged_at TEXT`
- RelayDatabase 类新增对应 Row 类型字段和读写方法
- 兼容已有数据的迁移策略（ALTER TABLE ADD COLUMN）

## Out of Scope

- 服务层逻辑变更
- CLI / Web 变更

## Files or Modules

- `packages/core/src/db/schema.ts`
- `packages/core/src/db/database.ts`

## Acceptance

- [ ] 新列在建库时自动创建
- [ ] 已有数据库可通过 ALTER TABLE 迁移
- [ ] Row 类型与模型对齐
- [ ] `pnpm typecheck` 通过
- [ ] `pnpm build` 通过

## Notes

- 依赖 `phase4-relay-model-extend` 完成
- SQLite 支持 ALTER TABLE ADD COLUMN，但不支持 DROP/RENAME COLUMN

## Result

- `relay_jobs` / `relay_steps` / `handoff_packets` 三表完成 Phase 4 所有新列；new DB 走 CREATE TABLE，legacy DB 走 `runPhase4Migrations` 的 ALTER TABLE ADD COLUMN。
- `RelayDatabase` 新增 `updateHandoffPacketDelivery`；`insert/update` 系列 prepared statement 同步扩展。
- `RelayService` 三个写入点补齐新列默认值；`mapRelayStep` 映射新字段。

## Verification

- `pnpm typecheck` ✅
- `pnpm build` ✅
- `npx tsx --test packages/core/src/db/{database,phase4}.test.ts` ✅ 11/11

## Report

- [reports/Copilot/2026-04-23-phase4-relay-schema-migrate.md](/Users/ik/Desktop/team/reports/Copilot/2026-04-23-phase4-relay-schema-migrate.md)
