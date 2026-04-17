# 新增 Git 提交规范与 commit-msg 钩子

**Task**: `commit-convention`
**Status**: `完成`
**Assigned Agent**: `claude`
**Collaborators**: `none`
**Created At**: `2026-04-17 17:00 +0800`
**Started At**: `2026-04-17 17:00 +0800`
**Completed At**: `2026-04-17 17:10 +0800`
**Condition**: `已完成并通过钩子验证`

---

## Goal

仿照 `/Users/ik/Desktop/agent/agents/docs/COMMIT_CONVENTION.md`，为本仓库新增 Git 提交规范文档和本地 commit-msg 钩子，强制执行 `type(scope): 中文描述` + 要点列表的提交格式。

## Scope

- 创建 `docs/COMMIT_CONVENTION.md` 提交规范文档
- 创建 `scripts/git-hooks/commit-msg` 钩子脚本
- 设置 `core.hooksPath` 指向 `scripts/git-hooks`

## Out of Scope

- 修改现有提交历史
- CI 侧校验（仅本地钩子）

## Files or Modules

- `docs/COMMIT_CONVENTION.md`
- `scripts/git-hooks/commit-msg`

## Acceptance

- [x] 规范文档已创建，包含格式说明、type 列表、示例
- [x] commit-msg 钩子可执行，能拒绝不合规消息、放行合规消息和 merge/revert
- [x] `core.hooksPath` 已指向 `scripts/git-hooks`

## Notes

- 钩子自动放行 `Merge ...` 和 `Revert "..."` 开头的提交
- scope 限定为 `core` / `web` / `cli` / `docs` / `repo`（与 AGENTS.md 一致）

## Result

- 新增 `docs/COMMIT_CONVENTION.md`
- 新增 `scripts/git-hooks/commit-msg`（可执行）
- `git config core.hooksPath` 已设为 `scripts/git-hooks`
- 测试通过：bad message → exit 1, valid message → exit 0, merge → exit 0

## Verification

- `scripts/git-hooks/commit-msg /tmp/test-bad-msg` → exit 1
- `scripts/git-hooks/commit-msg /tmp/test-good-msg` → exit 0
- `git config core.hooksPath` → `scripts/git-hooks`

## Report

- `reports/claude/2026-04-17-commit-convention.md`
