# 扩展 SQLite Schema：sessions / artifacts / events / sync_cursor

**Task**: `phase2-sqlite-index-schema`
**Status**: `完成`
**Assigned Agent**: `codex`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:00 +0800`
**Started At**: `2026-04-18 21:00 +0800`
**Completed At**: `2026-04-20 02:12 +0800`
**Condition**: `Epic 完成，SQLite Phase 2 Schema 已通过收口验证`

---

## Goal

在第一阶段 SQLite 骨架之上，扩展第二阶段统一索引所需的表：`sessions`、`artifacts`、`events`，以及用于增量扫描的 `sync_cursor` 表。

## Scope

- 扩展 `packages/core/src/db/schema.ts`：
  - `sessions(id, runtime_id, title, started_at, last_active_at, message_count, source_path, source_mtime, source_hash)`
  - `artifacts(id, runtime_id, kind, name, path, mtime, size, hash)`
  - `events(id, runtime_id, kind, payload_json, occurred_at)`（kind: `status_change` / `session_added` / `artifact_changed` ...）
  - `sync_cursor(scope TEXT PRIMARY KEY, last_scan_at, last_mtime, last_hash)`
- 在 `database.ts` 增加基础 upsert / select helper，或至少暴露 prepared statement 入口
- 表/索引满足增量扫描的查询需求（按 `runtime_id`、`last_active_at` 查询）
- 保持向后兼容 `runtimes` / `runtime_snapshots`

## Out of Scope

- 不做 indexer 本身（由 `phase2-incremental-indexer` 负责）
- 不引入 ORM / 迁移框架

## Files or Modules

- `packages/core/src/db/schema.ts`
- `packages/core/src/db/database.ts`
- `packages/core/src/db/index.ts`

## Acceptance

- [ ] 新增 4 张表与必要索引
- [ ] `CREATE IF NOT EXISTS` 保证幂等
- [ ] 新增至少 1 个单元测试：建库 + 写 sessions/artifacts 一条 + 查询
- [ ] `pnpm typecheck` / `pnpm build` 通过

## Notes

- 依赖：无（先于 indexer）
- 与 `phase2-adapter-sessions` / `phase2-adapter-artifacts` 字段对齐

## Result

- <待完成后填写>

## Verification

- `pnpm --filter @relay-hub/core test`
- `pnpm typecheck`

## Report

- `reports/codex/2026-04-20-phase2-closeout.md`
