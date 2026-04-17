# 第一阶段差距评估与剩余任务派发

**项目**: relay-hub
**模块**: `agent-tasks/`、`tasks.md`、协作规则
**日期**: 2026-04-17
**Agent**: codex (GPT-5)
**提交**: docs(repo): 评估第一阶段缺口并派发剩余任务

---

## 概述

基于当前代码、阶段文档和本机真实 runtime 环境，对第一阶段完成度进行了盘点，并将剩余缺口拆分为 4 个待接单任务。

## 新增/变更文件

- `agent-tasks/tasks/2026-04-17-phase1-gap-dispatch.md`：本次评估任务详情
- `agent-tasks/tasks/2026-04-17-phase1-ui-baseline-alignment.md`：UI 技术基线对齐任务
- `agent-tasks/tasks/2026-04-17-phase1-runtime-overview-acceptance.md`：Runtime 总览验收补齐任务
- `agent-tasks/tasks/2026-04-17-phase1-runtime-adapters-discover.md`：4 个 adapter 的 discover 落地任务
- `agent-tasks/tasks/2026-04-17-phase1-sqlite-bootstrap.md`：SQLite 骨架任务
- `agent-tasks/TASKS.md`：登记当前任务与 4 个待接单任务
- `agent-tasks/README.md`、`agent-tasks/TASK_TEMPLATE.md`、`AGENTS.md`：补充 `Assigned Agent = TBD` 的未接单任务规则
- `tasks.md`：新增“第一阶段收口待办（已派发，待接单）”

## 设计决策

- 阶段基线以 `docs/ai-hub-unified.md` 和 `docs/ai-hub-orchestrator-plan.md` 为主，因为它们与当前 monorepo 结构、路由命名更一致
- 第一阶段按实现项估算约完成 `60%`：骨架、模型、基础 discovery、`/api/runtimes`、Dashboard 已有，但 adapter discover、SQLite 骨架、UI 基线对齐和 Runtime 总览验收仍未闭环
- 任务派发阶段按用户要求不指定负责人，因此扩展任务规则支持 `Assigned Agent = TBD`

## 类型检查 / 测试

- `pnpm typecheck`：通过
- `pnpm build`：通过
- 实机核查：
  - `~/.claude`、`~/.codex`、`~/.openclaw`、`~/.hermes` 都存在
  - 四个 runtime 家目录下均无 `package.json`
  - 当前 `discoverRuntimes()` 仍将“已安装”统一标记为 `idle`
  - 当前机器上存在 `claude`、`codex` 进程，说明 Runtime 运行态展示尚不准确

## 风险与后续

- 当前阶段文档与实现在 UI 技术栈上存在偏差，若不先对齐，第一阶段“完成”定义会继续漂移
- Runtime 版本探测依赖 `package.json`，在真实环境下基本失效，需要更稳妥的版本来源
- 新增的 4 个任务目前均为 `TBD`，后续接单时需要同步更新 `Assigned Agent`、状态与排行榜
