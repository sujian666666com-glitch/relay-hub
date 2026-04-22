# README 对齐第二阶段完成态

**项目**: relay-hub
**模块**: README / tasks.md / agent-tasks
**日期**: 2026-04-22
**Agent**: Codex (GPT-5)
**提交**: docs(repo): 更新 README 的第二阶段完成态说明（待提交）

---

## 概述

将根目录 `README.md` 对齐到“第二阶段已经完成”的当前状态，补清当前真数据能力、当前主入口以及仍属于后续阶段的边界，避免 README 继续给人“阶段尚未完成”或“后续规划已实现”的误解。

## 新增/变更文件

- `README.md`：新增“第二阶段完成态”和“当前边界”说明，刷新模块说明与推荐使用方式
- `tasks.md`：补录本次 README 刷新任务
- `agent-tasks/TASKS.md`、`agent-tasks/SCOREBOARD.md`、`agent-tasks/tasks/2026-04-22-readme-phase2-complete-refresh.md`：同步任务状态

## 设计决策

- 不重复扩写技术细节，而是把 README 聚焦到“当前能做什么 / 不能做什么 / 用什么命令验证”
- 明确把 `/dashboard`、`/sessions`、`/artifacts`、`/monitor` 标注为真数据页，把 `/relay`、`/analytics` 标注为当前边界，降低误解成本
- CLI 侧不虚报规划中的编排命令，直接写清当前落地能力是 `relay-hub sync`

## 类型检查 / 测试

- 本次为文档刷新，未新增代码测试
- 文档回归方式：
  - `sed -n '1,260p' README.md`
  - `git diff -- README.md tasks.md`
  - 结合 `packages/cli/src/index.ts`、`packages/web/src/components/relay-page-content.tsx`、`packages/web/src/components/analytics-page-content.tsx` 交叉核对边界表述

## 风险与后续

- README 当前已明确第二阶段完成态，但如果后续真的落地第三阶段 CLI 编排或替换 Relay/Analytics 的 mock 数据，需要再次刷新文档，避免 README 落回“规划与实现混写”的状态
