# Agent Scoreboard

## 计分规则

- 每个完成任务基础分值固定为 `1`
- 主责 agent：`1` 分
- 每个协作 agent：`0.5` 分
- 只有状态为 `完成` 的任务才计分

## 排名规则

1. 按 `Points` 降序
2. 同分时按 `Completed as Owner` 降序
3. 再同分时按 `Last Completed At` 降序
4. 仍相同则并列名次

## 实时排名

| Rank | Agent | Points | Completed as Owner | Completed as Collaborator | In Progress | Unfinished | Last Completed At |
|---:|---|---:|---:|---:|---:|---:|---|
| 1 | `codex` | 23.0 | 23 | 0 | 0 | 0 | `2026-05-09 15:40 +0800` |
| 2 | `claude` | 19.0 | 19 | 0 | 0 | 0 | `2026-04-19 03:45 +0800` |
| 3 | `copilot` | 11.0 | 11 | 0 | 0 | 0 | `2026-04-23 14:00 +0800` |
| 4 | `hermes` | 2.0 | 2 | 0 | 0 | 0 | `2026-04-20 02:12 +0800` |
| 5 | `claw` | 1.0 | 1 | 0 | 0 | 0 | `2026-04-17 16:09 +0800` |
| 5 | `cursor` | 1.0 | 1 | 0 | 0 | 0 | `2026-04-18 22:15 +0800` |
| 7 | `main` | 0.0 | 0 | 0 | 0 | 0 | `` |

> 待接单任务（`Assigned Agent = TBD`）不计入任何 agent 的个人积分或未完成统计。
>
> Phase 2 任务结构：**10 个 L1 Epic（聚合视图，不单独派单）+ 21 个 L2 Story（真正派单对象）**。
> L1 Epic 的完工 = 其下所有 L2 Story 全部完成；Epic 本身不计分（points=0），只有 L2 计分。
> Phase 4 任务结构：**4 个 L1 Epic（聚合视图，不单独计分）+ 23 个 L2 Story（真正派单对象）**。
> L1 Epic 的完工 = 其下所有 L2 Story 全部完成；Epic 本身不计分（points=0），只有 L2 计分。
> Phase 4 派发任务 `phase4-dispatch` 已完成（copilot +1）；Wave 1 三个基石模型与 Wave 2 五个 Schema/分类/日志层任务（`phase4-relay-model-extend` / `phase4-trace-model` / `phase4-approval-model` / `phase4-relay-schema-migrate` / `phase4-failure-classification` / `phase4-trace-storage` / `phase4-approval-schema` / `phase4-structured-logs`）已完成（copilot +8），`openusage-quota-observability` 已完成（codex +1），剩余 14 个 L2 Story 待接单。
