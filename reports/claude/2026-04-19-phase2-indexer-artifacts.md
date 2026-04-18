# Indexer: artifacts 增量同步

**项目**: relay-hub
**模块**: packages/core/src/collectors
**日期**: 2026-04-19
**Agent**: Claude (Team l3-indexer, worker-2)
**提交**: pending

---

## 概述

在 indexer.ts 新增 syncArtifacts 函数，复用 cursor helper 实现 artifact 增量同步。

## 新增/变更文件

- `packages/core/src/collectors/indexer.ts` — 新增 syncArtifacts 函数
- `packages/core/src/collectors/indexer.test.ts` — 新增 4 个 artifact 测试 + createInMemoryDb helper

## 设计决策

- 完全复用 syncSessions 的增量模式：DB 查询对比 + path Set 差异
- event 类型：artifact_added / artifact_changed / artifact_removed（与 task 详情保持一致）
- 抽取 createInMemoryDb() 减少测试中 schema SQL 重复

## 类型检查 / 测试

- 10 个测试全部通过（6 session + 4 artifact）
- pnpm --filter @relay-hub/core typecheck 通过

## 风险与后续

- 无特殊风险，与 sessions 模式一致
