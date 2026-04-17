# 建立第一阶段 SQLite 骨架与 Runtime 快照持久化入口

**Task**: `phase1-sqlite-bootstrap`
**Status**: `完成`
**Assigned Agent**: `claude`
**Collaborators**: `none`
**Created At**: `2026-04-17 15:31 +0800`
**Started At**: `2026-04-17 17:30 +0800`
**Completed At**: `2026-04-17 17:45 +0800`
**Condition**: `已完成，typecheck 和 build 均通过`

---

## Goal

补齐第一阶段文档要求的 SQLite 基础层，为 `runtimes` 与 `runtime_snapshots` 建立最小可用骨架。

## Scope

- 在 `packages/core` 建立 SQLite 初始化入口与 schema
- 定义 `runtimes`、`runtime_snapshots` 的最小表结构
- 提供基础读写接口或初始化脚本，便于后续 discovery 结果落盘
- 补充最小验证，确认数据库可创建和访问

## Out of Scope

- 不实现第二阶段的 sessions/artifacts/event 全量索引
- 不引入复杂的迁移框架或后台增量索引器

## Files or Modules

- `packages/core/src/db/`
- `packages/core/src/index.ts`
- `packages/core/package.json`
- `docs/`

## Acceptance

- [x] `packages/core` 存在可初始化的 SQLite 骨架
- [x] `runtimes` 与 `runtime_snapshots` 表结构明确
- [x] 有最小验证命令或测试覆盖建库与基础访问
- [x] 不影响现有 `pnpm typecheck` / `pnpm build`

## Notes

- 当前仓库还没有 `packages/core/src/db/` 目录，也未引入 SQLite 依赖

## Result

- 新增 `packages/core/src/db/schema.ts`：runtimes 和 runtime_snapshots 表结构
- 新增 `packages/core/src/db/database.ts`：RelayDatabase 类，支持 create/close/raw 访问
- 新增 `packages/core/src/db/index.ts`：db 模块导出
- 更新 `packages/core/src/index.ts`：增加 db 导出
- 更新 `packages/core/package.json`：增加 better-sqlite3 依赖和 db export
- 顺便修了 `discovery.ts:166` 的 `??`/`||` 混用类型错误

## Verification

- `pnpm typecheck` — 通过
- `pnpm build` — 3 包全部通过
- 最小建库/访问验证（从 `packages/core` 目录执行 `node -e`）：
  - 建库成功，Tables: `runtime_snapshots`, `runtimes`, `sqlite_sequence`
  - runtimes 列: `id, install_path, version, capabilities, config_json, created_at, updated_at`
  - runtime_snapshots 列: `id, runtime_id, status, source_json, snapshot_at`
  - INSERT runtimes + SELECT 验证通过
  - INSERT runtime_snapshots + SELECT 验证通过（含外键约束）

## Report

- `reports/claude/2026-04-17-sqlite-bootstrap.md`
