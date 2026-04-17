# 建立第一阶段 SQLite 骨架与 Runtime 快照持久化入口

**Task**: `phase1-sqlite-bootstrap`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-17 15:31 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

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

- [ ] `packages/core` 存在可初始化的 SQLite 骨架
- [ ] `runtimes` 与 `runtime_snapshots` 表结构明确
- [ ] 有最小验证命令或测试覆盖建库与基础访问
- [ ] 不影响现有 `pnpm typecheck` / `pnpm build`

## Notes

- 当前仓库还没有 `packages/core/src/db/` 目录，也未引入 SQLite 依赖

## Result

- 待完成后回填

## Verification

- `pnpm typecheck`
- `pnpm build`

## Report

- `TBD`
