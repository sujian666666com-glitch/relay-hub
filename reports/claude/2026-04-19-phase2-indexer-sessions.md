# Indexer: sessions 增量同步 + cursor helper

**项目**: relay-hub
**模块**: packages/core/src/collectors
**日期**: 2026-04-19
**Agent**: Claude (Team l3-indexer, worker-1)
**提交**: pending

---

## 概述

实现共享 cursor helper 与 session 增量同步器，支持首次全量写入、幂等重跑、变更检测与删除检测。

## 新增/变更文件

- `packages/core/src/collectors/cursor.ts` — 共享 cursor 读写（readCursor / writeCursor / toISO）
- `packages/core/src/collectors/indexer.ts` — syncSessions 增量同步函数
- `packages/core/src/collectors/indexer.test.ts` — 6 个单元测试
- `packages/core/src/collectors/index.ts` — 新增 cursor + indexer 导出

## 设计决策

- cursor scope 使用 `sessions:<runtimeId>` 格式，artifacts 任务复用 `artifacts:<runtimeId>`
- 变更检测采用 DB 查询对比而非仅依赖 cursor mtime，确保删除检测准确
- 使用 `existingPaths` Set 对比 adapter 产出与 DB 现有行，识别消失的 source path
- event 类型：session_added / session_updated / session_removed

## 类型检查 / 测试

- 6 个 node:test 测试全部通过
- pnpm --filter @relay-hub/core typecheck 通过

## 风险与后续

- 首次全量 sync 对大量 session 可能较慢（逐行 upsert），后续可考虑批量事务
