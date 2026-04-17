# Reports 目录归档规则 — 实施记录

**Agent**: Codex  
**日期**: 2026-04-17  
**状态**: 已完成

## 目标

建立统一的 `reports/` 归档规则，确保后续所有 agent 在完成实际改动后，都能把实施记录写入固定目录。

## 涉及目录

- `reports/README.md`
- `reports/codex/`
- `reports/hermes/`
- `reports/shared/`

## 实施结果

- 明确了各 agent 与 `reports` 子目录的映射关系
- 补齐了 `reports/hermes/` 与 `reports/shared/` 目录
- 约定后续 Codex 的改动报告默认写入 `reports/codex/`
- 约定多 agent 联合改动优先写入 `reports/shared/`

## 验证

- 确认 `reports/README.md` 已写入目录规则
- 确认 `reports/codex/`、`reports/claude/`、`reports/claw/`、`reports/hermes/`、`reports/shared/` 均可用

## 风险与后续

- 当前规则只约定了目录归属和基础命名，尚未强制统一模板
- 如果后续报告数量变多，可以在各 agent 目录下再细分 `changes/`、`reviews/`、`tests/`
