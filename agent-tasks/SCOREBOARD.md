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
| 1 | `codex` | 5.0 | 5 | 0 | 0 | 0 | `2026-04-17 17:15 +0800` |
| 2 | `claude` | 2.0 | 2 | 0 | 0 | 0 | `2026-04-17 17:45 +0800` |
| 3 | `claw` | 1.0 | 1 | 0 | 0 | 0 | `2026-04-17 16:09 +0800` |
| 4 | `hermes` | 1.0 | 1 | 0 | 0 | 0 | `2026-04-17 16:28 +0800` |
