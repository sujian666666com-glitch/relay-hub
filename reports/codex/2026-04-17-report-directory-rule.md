# Reports 目录归档规则

**项目**: relay-hub  
**模块**: `reports/`  
**日期**: 2026-04-17  
**Agent**: Codex (GPT-5)  
**提交**: `e2da58a chore(reports-routing): 约定 agent 报告归档目录`

---

## 概述

- 现象：`reports/` 目录虽然已经存在部分 agent 子目录，但缺少统一的归档映射、命名规范和最低报告要求，且报告内容未完全对齐仓库 [AGENTS.md](/Users/ik/Desktop/team/AGENTS.md:1) 中的模板约束。
- 正确期望行为：每个 agent 在完成实质改动后，都能将实施报告写入固定目录，并按统一字段描述项目、模块、提交、验证方式与后续风险。
- 本次修复方式：为 `reports/` 建立统一目录说明，补齐缺失目录，并将 Codex 的本次实施记录落到 `reports/codex/` 下。
- 本次重写说明：当前文档仅重写报告结构和表述，不变更既有目录规则实现。

## 新增/变更文件

- `reports/README.md`：新增 `reports/` 使用说明，明确 agent 与子目录映射、命名规则和最低内容要求。
- `reports/claude/.gitkeep`：确保 `claude` 报告目录可被仓库追踪。
- `reports/claw/.gitkeep`：确保 `claw` 报告目录可被仓库追踪。
- `reports/codex/2026-04-17-report-directory-rule.md`：记录本次目录归档规则实施情况，并在本次任务中按 `AGENTS.md` 模板重写。
- `reports/hermes/.gitkeep`：补齐 `hermes` 报告目录。
- `reports/shared/.gitkeep`：补齐跨 agent 联合报告目录。

## 设计决策

- 按 agent 分目录，而不是按日期分目录：后续检索某个 agent 的历史报告更直接。
- 为联合改动单独保留 `reports/shared/`：避免多 agent 协作任务被强行归属到单个目录，导致责任边界混乱。
- 使用 `YYYY-MM-DD-主题名.md` 命名：兼顾时间排序与主题可读性。
- 对空目录使用 `.gitkeep`：保证目录结构可以进入版本控制，而不依赖后续第一次真实报告时再补目录。

## 类型检查 / 测试

- 本次属于报告与目录规则整理，没有改动运行时代码、构建配置或公共类型。
- 验证方式为文件级检查：
- 已确认 `reports/README.md` 存在且可读。
- 已确认 `reports/codex/`、`reports/claude/`、`reports/claw/`、`reports/hermes/`、`reports/shared/` 目录均可用。
- 未执行 `pnpm typecheck`、`pnpm lint` 或构建命令，因为本次改动不涉及代码行为。

## 风险与后续

- 当前规则只覆盖目录归属、命名与最低字段，尚未提供更细的报告分类模板。
- 如果后续报告数量增多，可以考虑在各 agent 目录下再细分 `changes/`、`reviews/`、`tests/`。
- 仓库当前存在其他未提交改动，本次任务未触碰这些文件，后续提交时仍需继续保持隔离。
