# 更新 README 以对齐第一阶段现状与启动说明

**项目**: relay-hub
**模块**: README, docs, agent-tasks
**日期**: 2026-04-17
**Agent**: codex / GPT-5
**提交**: docs(repo): 更新 README 第一阶段说明与启动入口

---

## 概述
将根目录 `README.md` 从“仅有验收命令”补成当前可直接使用的项目入口文档，并与第一阶段已经完成的实现、脚本和协作规则对齐。

## 新增/变更文件
- `README.md`：补充项目定位、第一阶段状态、仓库结构、快速开始、常用命令、验证命令和协作说明
- `tasks.md`：新增 README 收口说明，记录现象、期望行为与修复方式
- `agent-tasks/TASKS.md`、`agent-tasks/tasks/2026-04-17-readme-phase1-refresh.md`、`agent-tasks/SCOREBOARD.md`：登记并跟踪本次文档任务

## 设计决策
- 以当前仓库真实状态为准写 README，不回退到早期文档中已被淘汰的 UI 技术假设
- 强调第一阶段已收工、前端端口固定为 `8888`、纯 CSS 为当前 Web 基线
- 将最常用的启动、验收和协作入口前置，降低首次进入仓库的理解成本

## 类型检查 / 测试
- `pnpm typecheck`

## 风险与后续
- README 目前聚焦第一阶段和本地开发入口；第二阶段开始后，需要同步扩展编排、持久化和 CLI 实操示例
