# 忽略本地 openusage 目录

**项目**: relay-hub
**模块**: `repo`
**日期**: `2026-04-28`
**Agent**: `Codex`
**提交**: `chore(repo): gitignore-openusage 忽略本地 openusage 目录`

---

## 概述

本次将仓库根目录的 `openusage/` 加入 Git 忽略规则，避免本地旁路目录被误纳入 Relay Hub 仓库提交。

## 新增/变更文件

- `.gitignore`：新增 `/openusage/` 忽略规则。
- `agent-tasks/`：登记并回填 `gitignore-openusage` 任务状态。
- `tasks.md`：追加本次配置修复的现象、期望行为和处理方式。
- `reports/codex/2026-04-28-gitignore-openusage.md`：记录本次任务报告。

## 设计决策

- 使用 `/openusage/` 而不是 `openusage/`，将规则限定在仓库根目录，避免误伤其它子目录下可能合法存在的同名目录。
- 不修改 `openusage/` 目录内部内容，也不处理当前工作树中已有的前端与历史任务板改动。

## 类型检查 / 测试

- `git status --short`：通过，输出中不再出现 `?? openusage/`。

## 风险与后续

- 本次只调整 Git 忽略配置，不影响运行时代码、构建配置或业务逻辑。
- 当前工作树仍有其它既有未提交改动，未纳入本次处理范围。
