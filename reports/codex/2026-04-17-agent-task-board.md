# Agent 任务总板升级为全项目强制协作规则

**项目**: relay-hub
**模块**: 根目录协作流程、`AGENTS.md`、`agent-tasks/`、`tasks.md`
**日期**: 2026-04-17
**Agent**: Codex (GPT-5)
**提交**: `docs(repo): 升级 agent 任务总板为全局规则`

---

## 概述

将 `agent-tasks/` 从目录流转说明升级为全项目所有 agent 都必须遵守的强制协作规则，并补齐总任务表、任务详情、积分与实时排名。

## 新增/变更文件

- `AGENTS.md`：新增全项目强制生效的 Agent 任务规则。
- `agent-tasks/README.md`：改为操作手册，说明总表、详情、排行榜和回填流程。
- `agent-tasks/TASKS.md`：新增总任务表。
- `agent-tasks/SCOREBOARD.md`：新增积分与实时排名。
- `agent-tasks/TASK_TEMPLATE.md`：改为包含 `Time / Report Path / Condition` 的统一模板。
- `agent-tasks/tasks/2026-04-17-agent-task-governance.md`：新增首条已完成任务样例。
- `tasks.md`：记录本次协作规则升级。

## 设计决策

- 目录名继续使用英文 `agent-tasks`，放在根目录，便于所有 agent 统一访问。
- 取消 `published / in-progress / done` 目录流转，统一改为“总表 + 详情 + 排行榜”的单入口结构，避免状态和目录双重维护。
- 根级 `AGENTS.md` 作为最高优先级规则入口，`agent-tasks/README.md` 作为具体操作手册。
- 用本次改动本身作为第一条已完成任务，保证新结构不是空文档。
- 计分规则采用“主责 1 分，协作 0.5 分”，并要求任务状态变化时同步更新排行榜。

## 类型检查 / 测试

- `find agent-tasks -maxdepth 2 -type f | sort`：确认总表、模板、排行榜和示例任务文件已创建。
- 手工核对 `AGENTS.md`、`agent-tasks/README.md`、`TASK_TEMPLATE.md`、`TASKS.md`、`SCOREBOARD.md` 字段与规则一致。
- 本次为流程与文档改动，不涉及运行时代码和构建链路。

## 风险与后续

- 当前仍是人工维护任务总表和排行榜，后续如有需要可增加 pre-commit 或 CI 校验。
- 排行榜现在按文档规则手工更新，若后续任务量增大，可考虑增加自动汇总脚本。
