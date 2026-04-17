# 新增 Git 提交规范与 commit-msg 钩子

**项目**: relay-hub
**模块**: `docs/`、`scripts/git-hooks/`
**日期**: 2026-04-17
**Agent**: claude (Claude Opus 4)
**提交**: 待提交

---

## 概述

仿照 `/Users/ik/Desktop/agent/agents/docs/COMMIT_CONVENTION.md`，为 relay-hub 仓库新增 Git 提交规范文档和本地 commit-msg 钩子，强制执行 `type(scope): 中文描述` + 要点列表格式。

## 新增/变更文件

- `docs/COMMIT_CONVENTION.md` — 提交规范文档，包含格式说明、type 列表、合规/不合规示例、启用方式
- `scripts/git-hooks/commit-msg` — 本地 Git 钩子，校验首行格式和要点列表，自动放行 merge/revert

## 设计决策

- 钩子自动放行 `Merge ...` 和 `Revert "..."` 开头的提交，避免合并/回退操作被拦截
- scope 沿用 `AGENTS.md` 已约定的 `core` / `web` / `cli` / `docs` / `repo`
- 钩子通过 `core.hooksPath` 而非 `.git/hooks/` 管理，确保版本化且可共享

## 类型检查 / 测试

手动测试三种场景：
- 不合规消息（纯文本）→ 被拒绝，exit 1
- 合规消息（`feat(web): 新增前端中英切换\n- 支持运行时语言切换`）→ 通过，exit 0
- Merge 提交 → 自动放行，exit 0

## 风险与后续

- 钩子仅本地生效，协作方需手动执行 `git config core.hooksPath scripts/git-hooks`
- 如需 CI 侧也做校验，后续可增加 GitHub Action 检查
