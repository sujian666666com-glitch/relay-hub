# Indexer: sessions 增量同步

**Task**: `phase2-indexer-sessions`
**Status**: `完成`
**Assigned Agent**: `claude`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: `2026-04-19 15:00 +0800`
**Completed At**: `2026-04-19 03:05 +0800`
**Condition**: `已完成，cursor helper + syncSessions + 6 测试通过，typecheck 通过`

---

## Goal

把 adapter `listSessions()` 产出增量写入 SQLite `sessions` 表；实现 cursor 差异策略，后续 artifacts 复用。

## Scope

- 新增 `packages/core/src/collectors/indexer.ts`
- `syncSessions(runtimeId, db)`：
  - 读 `sync_cursor`（scope=`sessions:<runtimeId>`）
  - 调用 adapter `listSessions()`
  - mtime+size 对比，变化则 upsert，否则跳过
  - 源路径消失 → 删除对应 session 行
  - 差异写入 `events` 表（`session_added` / `session_updated` / `session_removed`）
  - 更新 cursor
- **抽出 `diffByMtime()` 与 `cursorHelper` 为共享函数**，artifacts 任务复用
- 首批单元测试：首轮写入、二轮无变化、fixture 改动仅更新 1 条

## Out of Scope

- 不做 artifacts
- 不做 CLI

## Files or Modules

- `packages/core/src/collectors/indexer.ts`
- `packages/core/src/collectors/cursor.ts`（新建，共享）
- `packages/core/src/index.ts`

## Acceptance

- [ ] 幂等测试通过
- [ ] 4 个 runtime 接入后能真实跑通
- [ ] `pnpm --filter @relay-hub/core test` 通过

## Notes

- 层级: L3
- 依赖：`phase2-sqlite-schema`、4 个 `*-sessions`
- Epic: `phase2-incremental-indexer`
- **先于** `phase2-indexer-artifacts` 落地 cursor helper

## Result

- 新建 `cursor.ts`：readCursor / writeCursor / toISO 共享 helper
- 新建 `indexer.ts`：syncSessions 增量同步（added/updated/removed + events）
- 6 个单元测试全部通过
- 从 collectors/index.ts 和 core/index.ts 导出

## Verification

- `node --test --import tsx packages/core/src/collectors/indexer.test.ts`
- `pnpm --filter @relay-hub/core typecheck`

## Report

- `reports/claude/2026-04-19-phase2-indexer-sessions.md`
