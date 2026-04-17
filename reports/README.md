# Reports 目录说明

从 2026-04-17 起，所有 agent 在完成实际改动后，都需要把对应实施记录写入 `reports/` 下的对应目录。

## 目录映射

- `reports/<AgentName>/`：对应 agent 的改动报告目录
- 常见目录包括：`reports/codex/`、`reports/claude/`、`reports/claw/`、`reports/hermes/`、`reports/Copilot/`
- `reports/shared/`：多 agent 协作、无法归属单一 agent 的联合报告

## 选择规则

- 只有一个 agent 实施改动：写入该 agent 对应目录
- 多个 agent 协作完成同一项改动：优先写入 `reports/shared/`
- 某 agent 只是提供建议，没有实际落库改动：不单独写实施报告

## 命名规则

建议统一使用：

`YYYY-MM-DD-主题名.md`

示例：

- `2026-04-17-report-directory-rule.md`
- `2026-04-17-phase1-web-shell-api.md`

说明：

- 历史报告如果尚未按该命名规则整理，可后续逐步迁移，不要求本次一次性清理。
- 多 worker / 多 agent 联合产出，优先写入 `reports/shared/`；如果历史文件已落在单 agent 目录，可后续再统一迁移。

## 最低内容要求

每份报告至少包含：

- 改动目标
- 涉及文件或模块
- 实施结果
- 验证方式
- 风险或后续事项
