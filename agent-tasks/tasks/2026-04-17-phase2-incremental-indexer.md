# 增量索引器：adapter 数据同步到 SQLite

**Task**: `phase2-incremental-indexer`
**Status**: `完成`
**Assigned Agent**: `codex`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:00 +0800`
**Started At**: `2026-04-19 03:00 +0800`
**Completed At**: `2026-04-20 02:12 +0800`
**Condition**: `Epic 完成，增量索引与 relay-hub sync 已通过收口验证`

---

## Goal

在 `packages/core/src/collectors/` 增加索引器，将 adapter 的 `listSessions()` / `listArtifacts()` 产出增量写入 SQLite，避免每次全量扫描。

## Scope

- 新增 `collectors/indexer.ts`：`syncSessions(runtimeId)` / `syncArtifacts(runtimeId)` / `syncAll()`
- 利用 `sync_cursor` 表记录每个 runtime 上一次扫描时间或 mtime，下次只处理比 cursor 更新的源文件
- 变更检测：优先 mtime+size；需要时回退 hash
- 写入差异记录到 `events` 表（`session_added` / `artifact_changed` 等）
- 在 `packages/cli` 暴露 `relay-hub sync` 命令触发一次全量 / 按 runtime 的同步
- 处理边界：源文件删除 → 同步删除 DB 记录（软删/硬删二选一，写在 Notes）

## Out of Scope

- 不做实时监控（由 `phase2-process-monitor` 负责）
- 不做 Web 集成（由 Web 任务负责）

## Files or Modules

- `packages/core/src/collectors/indexer.ts`
- `packages/core/src/collectors/index.ts`
- `packages/core/src/index.ts`
- `packages/cli/src/index.ts`

## Acceptance

- [ ] `syncAll()` 幂等：连续两次调用，第二次只处理变化文件
- [ ] `relay-hub sync` CLI 可运行并打印同步摘要
- [ ] 单元测试：首轮写入、二轮无变化、修改 fixture 文件后只更新一条
- [ ] `pnpm typecheck` / `pnpm build` 通过

## Notes

- 依赖：`phase2-adapter-sessions`、`phase2-adapter-artifacts`、`phase2-sqlite-index-schema`
- 这是第二阶段的核心交付物之一（统一索引、增量）

## Result

- <待完成后填写>

## Verification

- `pnpm --filter @relay-hub/core test`
- `pnpm --filter @relay-hub/cli build`

## Report

- `reports/codex/2026-04-20-phase2-closeout.md`
