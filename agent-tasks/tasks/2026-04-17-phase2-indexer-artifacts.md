# Indexer: artifacts 增量同步

**Task**: `phase2-indexer-artifacts`
**Status**: `完成`
**Assigned Agent**: `claude`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: `2026-04-19 15:01 +0800`
**Completed At**: `2026-04-19 03:05 +0800`
**Condition**: `已完成，syncArtifacts + 4 测试通过，复用 cursor helper`

---

## Goal

把 adapter `listArtifacts()` 产出增量写入 SQLite `artifacts` 表，复用 `phase2-indexer-sessions` 落地的 cursor helper。

## Scope

- `collectors/indexer.ts` 增加 `syncArtifacts(runtimeId, db)`
- 复用 `cursor.ts` 与 `diffByMtime()`
- 变化写入 `events`（`artifact_added` / `artifact_changed` / `artifact_removed`）
- 更新 cursor
- 单元测试：首轮 / 幂等 / 变更

## Out of Scope

- 不新建 cursor helper（由 `phase2-indexer-sessions` 提供）

## Files or Modules

- `packages/core/src/collectors/indexer.ts`

## Acceptance

- [ ] 幂等测试通过
- [ ] `pnpm --filter @relay-hub/core test` 通过

## Notes

- 层级: L3
- 依赖：`phase2-sqlite-schema`、4 个 `*-artifacts`、`phase2-indexer-sessions`
- Epic: `phase2-incremental-indexer`

## Result

- 在 indexer.ts 新增 syncArtifacts 函数，复用 cursor helper
- 增删改检测（mtime + hash 对比）+ artifact_added/artifact_changed/artifact_removed events
- 4 个单元测试通过，10 个测试合计通过

## Verification

- `node --test --import tsx packages/core/src/collectors/indexer.test.ts`
- `pnpm --filter @relay-hub/core typecheck`

## Report

- `reports/claude/2026-04-19-phase2-indexer-artifacts.md`
