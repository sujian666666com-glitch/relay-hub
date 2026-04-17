# 提交信息增加 Agent 署名约束并补录遗留报告

**项目**: relay-hub
**模块**: `docs/`、`scripts/git-hooks/`、`agent-tasks/`、`reports/`
**日期**: 2026-04-17
**Agent**: codex (GPT-5)
**提交**: docs(repo): 限制提交信息必须包含 Agent 署名

---

## 概述

为仓库提交信息增加了显式 Agent 署名约束，并将当前工作区中有业务价值但尚未提交的 Claude / Copilot 报告一并补录入库。

## 新增/变更文件

- `docs/COMMIT_CONVENTION.md`：新增 `- Agent: <名称>` 规则与示例
- `scripts/git-hooks/commit-msg`：增加 Agent 署名校验，并保留至少一条普通说明 bullet 的限制
- `AGENTS.md`：同步仓库级 Git 提交约束
- `agent-tasks/TASKS.md`、`agent-tasks/tasks/2026-04-17-agent-commit-attribution.md`、`agent-tasks/SCOREBOARD.md`：登记并回填本次任务
- `tasks.md`：新增“提交规范增强”记录
- `reports/claude/*.md`、`reports/Copilot/ui-components.md`：补录遗留报告

## 设计决策

- 当前 Git author 为共享身份 `Jian`，无法稳定识别提交是否由 agent 发起，因此改为对所有常规提交统一要求显式写 `- Agent: <名称>`
- `- Agent: ...` 不能替代实际改动说明，避免提交信息退化成仅有元数据
- `.next-dev`、`.next-prod`、`next-env.d.ts`、`tsconfig.tsbuildinfo` 属于构建/生成产物，本次不纳入提交

## 类型检查 / 测试

- 使用临时消息文件验证 `commit-msg`：
  - 缺少 `- Agent: ...` 时应失败
  - 只有 `- Agent: ...`、没有其它说明 bullet 时应失败
  - 同时包含 `- Agent: Codex` 和普通说明 bullet 时应通过

## 风险与后续

- 当前规则对人工提交同样生效；若后续希望只对 agent 提交强制，需要引入可区分 agent/human 的独立 Git 身份或环境变量
- 构建产物仍会继续出现在工作区，后续可单独评估是否调整跟踪策略
