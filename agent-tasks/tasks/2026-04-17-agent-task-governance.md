# Agent 任务规则升级为全项目强制协作规则

**Task**: `agent-task-governance`
**Status**: `完成`
**Assigned Agent**: `codex`
**Collaborators**: `none`
**Created At**: `2026-04-17 15:06 +0800`
**Started At**: `2026-04-17 15:06 +0800`
**Completed At**: `2026-04-17 15:06 +0800`
**Condition**: `已完成并验证通过`

---

## Goal

将 `agent-tasks` 从目录流转说明升级为全项目所有 agent 都必须遵守的强制协作规则，并写入根级 `AGENTS.md`。

## Scope

- 重构 `agent-tasks` 目录结构为总表、详情、排行榜
- 在根级 `AGENTS.md` 写入强制任务登记、状态回填、积分排行规则
- 提供一条真实示例任务，验证新结构可用

## Out of Scope

- 不实现自动脚本或 CI 强制校验
- 不修改业务代码或产品行为

## Files or Modules

- `AGENTS.md`
- `agent-tasks/README.md`
- `agent-tasks/TASKS.md`
- `agent-tasks/SCOREBOARD.md`
- `agent-tasks/TASK_TEMPLATE.md`
- `agent-tasks/tasks/2026-04-17-agent-task-governance.md`

## Acceptance

- [x] `AGENTS.md` 明确规定所有 agent 的所有仓库改动必须先登记任务
- [x] `agent-tasks` 采用总表 + 详情 + 排行榜结构
- [x] 任务状态统一为 `未完成 / 推进中 / 完成`
- [x] 完成任务必须包含 `Time / Report Path / Condition`
- [x] 排行榜支持主责 `1` 分、协作 `0.5` 分

## Notes

- 本任务同时作为新任务结构的首条示例任务

## Result

- 已将规则写入 `AGENTS.md`
- 已新增 `TASKS.md` 和 `SCOREBOARD.md`
- 已废弃旧的 `published / in-progress / done` 目录流转逻辑

## Verification

- `find agent-tasks -maxdepth 2 -type f | sort`
- 手工核对 `AGENTS.md`、`TASKS.md`、`SCOREBOARD.md`、任务详情字段一致

## Report

- [reports/codex/2026-04-17-agent-task-board.md](/Users/ik/Desktop/team/reports/codex/2026-04-17-agent-task-board.md)
