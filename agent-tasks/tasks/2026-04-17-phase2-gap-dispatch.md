# 第二阶段差距评估与任务派发

**Task**: `phase2-gap-dispatch`
**Status**: `完成`
**Assigned Agent**: `copilot`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:00 +0800`
**Started At**: `2026-04-17 18:00 +0800`
**Completed At**: `2026-04-17 18:10 +0800`
**Condition**: `已完成并发布 10 个第二阶段待接单任务`

---

## Goal

对照第一阶段完工现状（Runtime 总览真实、SQLite 骨架、adapter discover）与第二阶段目标（真实会话/资产、统一索引、实时监控、Web 真数据），明确第二阶段要做什么并拆分为可接单任务登记到任务板。

## Scope

- 盘点第二阶段定义、现状与差距（基于 `docs/ai-hub-unified.md` 与用户澄清）
- 将第二阶段工作拆成 10 个可独立接单的任务并登记到 `agent-tasks/`
- 同步 `TASKS.md`、`SCOREBOARD.md`、`tasks.md`
- 不指定具体负责人（`Assigned Agent = TBD`），等待接单

## Out of Scope

- 不直接实现第二阶段功能
- 不推进 Phase 3（编排、RelayTask 执行）

## Files or Modules

- `agent-tasks/TASKS.md`
- `agent-tasks/tasks/2026-04-17-phase2-*.md`
- `agent-tasks/SCOREBOARD.md`
- `tasks.md`
- `reports/Copilot/`

## Acceptance

- [x] 明确第二阶段五条主线：真实读取 / 统一索引 / 进程监控 / Web 真数据 / 验收目标
- [x] 新增 10 个第二阶段待接单任务，覆盖上述主线
- [x] `TASKS.md`、`SCOREBOARD.md`、`tasks.md` 已同步
- [x] 遵循协作规则：未接单任务使用 `Assigned Agent = TBD`，不计入个人未完成

## Notes

- 第二阶段核心：把 mock 换成真实数据，并接上统一索引和实时监控
- 增量索引是硬约束：不是每次全量扫，而是基于文件 mtime/hash 的差异同步

## Result

- 新增 `phase2-adapter-sessions`、`phase2-adapter-artifacts`、`phase2-sqlite-index-schema`、`phase2-incremental-indexer`、`phase2-process-monitor`、`phase2-realtime-push`、`phase2-web-sessions-real`、`phase2-web-artifacts-real`、`phase2-web-monitor-realtime`、`phase2-acceptance` 共 10 个任务
- 任务间依赖关系写在各自 `Notes` 中

## Verification

- 目视检查 `agent-tasks/TASKS.md` 新增 11 行（含本派发任务）
- 目视检查 `SCOREBOARD.md` 已更新 `copilot` 记录

## Report

- `reports/Copilot/2026-04-17-phase2-dispatch.md`
