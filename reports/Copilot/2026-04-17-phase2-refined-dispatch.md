# 第二阶段任务细化派发（L1 Epic → L2 Story）

**项目**: relay-hub
**模块**: agent-tasks, docs
**日期**: 2026-04-17
**Agent**: Copilot (Claude Opus 4.7)
**提交**: chore(repo): 第二阶段任务细化派发为 21 个 L2 Story

---

## 概述

对比用户提供的三份拆解方案（`task/1.md` ~31 任务 / `task/2.md` ~60 任务 / `task/3.md` 21 任务），评估后采用方案 3 的 21 任务六层骨架，并吸收方案 1 的"两层任务板"思想：原 10 个 `phase2-*` 保留为 L1 Epic（聚合视图，不计分、不单独派单），新增 21 个 L2 Story 作为真正的接单单元。

## 三方案评估对比

| 方案 | 任务数 | 优点 | 缺点 |
|---|---:|---|---|
| 1 | ~31 | contract/impl/test 分层清晰；提出两层任务板 | sessions/artifacts 契约-实现-测试模式重复；两层概念未细化 |
| 2 | ~60 | 粒度最细；调研与实现分离 | 过碎（每子任务 5-10 分钟）；纯调研任务污染 scoreboard；管理成本 > 执行成本 |
| **3（选中）** | **21** | **六层依赖清晰；L2 Adapter 8 个天然并行；粒度每任务半天到 1 天** | indexer-sessions/artifacts 分开可能重复造 cursor（→ 已通过任务约束解决） |

## 最终选型：方案 3 + 方案 1 两层思想

**关键改进**：
1. **两层任务板**：L1 原 10 个转为 Epic，L2 新增 21 个 Story，只派 L2。
2. **cursor helper 归属明确**：`phase2-indexer-sessions` 先落地 `cursor.ts` + `diffByMtime()`，`phase2-indexer-artifacts` 复用（在任务 Notes 中强约束），避免方案 3 的重复造轮子隐患。
3. **调研合并进实现**：不单独做"source 调研"任务（避免方案 2 的碎片化），接单 agent 在任务启动时自行探测源目录。

## 六层 L2 依赖图

```
L1 基础（可并行）
├─ phase2-models-extend
├─ phase2-adapter-base-methods  (依赖 models-extend)
└─ phase2-sqlite-schema

L2 Adapter（8 个并行）
├─ phase2-{claude,codex,claw,hermes}-sessions
└─ phase2-{claude,codex,claw,hermes}-artifacts

L3 Indexer
├─ phase2-indexer-sessions   (先落 cursor helper)
├─ phase2-indexer-artifacts  (复用 cursor)
└─ phase2-indexer-cli        (依赖以上两个)

L4 Monitor
├─ phase2-monitor-probe
├─ phase2-monitor-watch      (依赖 probe)
└─ phase2-sse-endpoint       (依赖 watch)

L5 Web
├─ phase2-web-sessions       (依赖 indexer-sessions)
├─ phase2-web-artifacts      (依赖 indexer-artifacts)
└─ phase2-web-monitor        (依赖 sse-endpoint)

L6 验收
└─ phase2-verify             (依赖 L5 全部)
```

## 新增/变更文件

- `agent-tasks/tasks/2026-04-17-phase2-refined-dispatch.md`（本派发任务）
- `agent-tasks/tasks/2026-04-17-phase2-models-extend.md`
- `agent-tasks/tasks/2026-04-17-phase2-adapter-base-methods.md`
- `agent-tasks/tasks/2026-04-17-phase2-sqlite-schema.md`
- `agent-tasks/tasks/2026-04-17-phase2-{claude,codex,claw,hermes}-sessions.md`（4 个）
- `agent-tasks/tasks/2026-04-17-phase2-{claude,codex,claw,hermes}-artifacts.md`（4 个）
- `agent-tasks/tasks/2026-04-17-phase2-indexer-{sessions,artifacts,cli}.md`（3 个）
- `agent-tasks/tasks/2026-04-17-phase2-monitor-{probe,watch}.md`（2 个）
- `agent-tasks/tasks/2026-04-17-phase2-sse-endpoint.md`
- `agent-tasks/tasks/2026-04-17-phase2-web-{sessions,artifacts,monitor}.md`（3 个）
- `agent-tasks/tasks/2026-04-17-phase2-verify.md`
- `agent-tasks/TASKS.md`：原 10 Epic 加 `[Epic]` 前缀并标注不派单；新增 21 L2 行；追加"Phase 2 依赖图"
- `agent-tasks/SCOREBOARD.md`：注释更新，说明 Epic 不计分
- `tasks.md`：追加"第二阶段任务细化"章节

## 设计决策

1. **Epic 保留不删**：保持登记历史完整，便于回溯。
2. **Epic 不计分（points=0）**：只有 L2 完成才有 1 分，避免重复计分。
3. **Epic 不单独派单**：Title 加 `[Epic]`，Condition 写"Epic，不单独派单"，防误接单。
4. **cursor helper 合并到 indexer-sessions**：不单独建任务，避免碎片化；通过任务 Notes 强约束。
5. **调研合入实现任务**：接单 agent 自主探测源目录，探测结论直接写进任务的 `Result` 与 Notes。
6. **Web 各页面 API + 页面合一任务**：一个 agent 端到端交付一个页面更高效，避免 API 与 UI 之间的来回对齐。

## 类型检查 / 测试

本次仅登记任务与文档，无代码改动。未执行 `pnpm typecheck` / `pnpm build`。

## 风险与后续

- 各 runtime 源目录结构接单前需探测，若与预设差异大，接单 agent 在 `Result` 段详细记录
- Epic 完工标记需要人工判定：L2 全部 `完成` 后由派发者（或最后完成 L2 的 agent）把 Epic 状态置为 `完成`
- 后续若发现某个 L2 仍然过大，可再拆，但不建议再增一层（避免任务板过深）
