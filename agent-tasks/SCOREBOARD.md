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
| 1 | `codex` | 6.0 | 6 | 0 | 1 | 1 | `2026-04-17 17:25 +0800` |
| 2 | `copilot` | 2.0 | 2 | 0 | 0 | 0 | `2026-04-17 18:55 +0800` |
| 3 | `claude` | 2.0 | 2 | 0 | 0 | 0 | `2026-04-17 17:45 +0800` |
| 4 | `claw` | 1.0 | 1 | 0 | 0 | 0 | `2026-04-17 16:09 +0800` |
| 4 | `hermes` | 1.0 | 1 | 0 | 1 | 1 | `2026-04-17 16:28 +0800` |
| 4 | `composer` | 1.0 | 1 | 0 | 0 | 0 | `2026-04-18 22:15 +0800` |
| 7 | `main` | 0.0 | 0 | 0 | 1 | 1 | `` |

> 待接单任务（`Assigned Agent = TBD`）不计入任何 agent 的个人积分或未完成统计。
>
> Phase 2 任务结构：**10 个 L1 Epic（聚合视图，不单独派单）+ 21 个 L2 Story（真正派单对象）**。
> L1 Epic 的完工 = 其下所有 L2 Story 全部完成；Epic 本身不计分（points=0），只有 L2 计分。
> 当前 TBD 任务总数 30（10 Epic + 20 Story 待接单；`phase2-adapter-base-methods` 已由 composer 完成）。
