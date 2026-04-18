# SQLite Schema：sessions / artifacts / events / sync_cursor

**Task**: `phase2-sqlite-schema`
**Status**: `完成`
**Assigned Agent**: `claude`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: `2026-04-18 21:10 +0800`
**Completed At**: `2026-04-18 21:20 +0800`
**Condition**: `已完成，4 表 + 3 索引 + 5 helper + 5 单测，typecheck/build 通过`

---

## Goal

在第一阶段骨架上扩展 4 张表，支撑第二阶段的统一索引与增量同步。

## Scope

- `packages/core/src/db/schema.ts`：新增
  - `sessions(id, runtime_id, title, started_at, last_active_at, message_count, source_path UNIQUE, source_mtime, source_hash)`
  - `artifacts(id, runtime_id, kind, name, path UNIQUE, mtime, size, hash)`
  - `events(id, runtime_id, kind, payload_json, occurred_at)`
  - `sync_cursor(scope PRIMARY KEY, last_scan_at, last_mtime, last_hash)`
- 索引：`(runtime_id, last_active_at DESC)`、`(runtime_id, kind)`、`(occurred_at DESC)`
- `database.ts` 暴露 prepared statement 或 helper：`upsertSession`、`upsertArtifact`、`insertEvent`、`getCursor`/`setCursor`
- `CREATE IF NOT EXISTS` 保证幂等

## Out of Scope

- 不做 indexer（由 `phase2-indexer-*` 负责）

## Files or Modules

- `packages/core/src/db/schema.ts`
- `packages/core/src/db/database.ts`
- `packages/core/src/db/index.ts`

## Acceptance

- [ ] 4 张表 + 索引建成
- [ ] 至少 1 个单测：建库、upsert、重复 upsert 幂等
- [ ] `pnpm typecheck` / `pnpm build` 通过

## Notes

- 层级: L1
- Epic: `phase2-sqlite-index-schema`
- 下游：所有 indexer / monitor / web 任务

## Result

- 4 张表 + 3 索引建成（schema.ts）
- 5 个 prepared statement helper（database.ts）
- 5 个单测全部通过（database.test.ts）
- typecheck / build 通过

## Verification

- `node --import tsx --test packages/core/src/db/database.test.ts` — 5/5 pass
- `pnpm --filter @relay-hub/core typecheck` — ✓

## Report

- [reports/claude/2026-04-18-phase2-sqlite-schema.md](/Users/ik/Desktop/team/reports/claude/2026-04-18-phase2-sqlite-schema.md)
