# 修复第一阶段 Runtime 验收脚本与 smoke 前置条件

**Task**: `phase1-runtime-acceptance-followup`
**Status**: `完成`
**Assigned Agent**: `claw`
**Collaborators**: `none`
**Created At**: `2026-04-17 16:50 +0800`
**Started At**: `2026-04-17 16:50 +0800`
**Completed At**: `2026-04-17 16:53 +0800`
**Condition**: `已完成，verify 与 standalone smoke 均通过；返工不单独计分`

---

## Goal

修复 `pnpm verify:phase1:runtimes` 的失败问题，并让 `pnpm smoke:web` 的前置条件明确可执行，或直接收敛成可一键复现的流程。

## Scope

- 复现并修复 `pnpm verify:phase1:runtimes` 当前失败问题
- 明确 `pnpm smoke:web` 所需前置条件，或改造成可直接启动后执行的验证流程
- 补充相关脚本、文档或命令说明

## Out of Scope

- 不扩展新的 Runtime 功能需求
- 不处理与 Phase 1 验收无关的页面功能问题

## Files or Modules

- `scripts/verify-phase1-runtime-overview.mjs`
- `scripts/print-phase1-runtime-overview.ts`
- `scripts/check-web-smoke.mjs`
- `scripts/run-web-smoke-standalone.mjs`
- `package.json`
- `README.md`

## Acceptance

- [x] `pnpm verify:phase1:runtimes` 可在当前仓库直接成功执行
- [x] `pnpm smoke:web` 的前置条件清晰，或可通过新增命令直接复现
- [x] 有明确可重复执行的验证命令

## Notes

- 该任务是对上一单验收反馈的返工修复
- 按当前团队口径，此类返工记录保留，但不单独计分
- 需要避免再次依赖人工口头说明作为 smoke 前置条件

## Result

- 修复了 `pnpm verify:phase1:runtimes` 直接执行 TS 源码时报 ESM 目录导入错误的问题
- 新增 `scripts/print-phase1-runtime-overview.ts`，通过 `node --import tsx` 输出 Runtime 总览验收结果
- 新增 `pnpm smoke:web:standalone`，可自动启动前端后执行 smoke
- 在 `README.md` 中补清了 `pnpm smoke:web` 的前置条件和直接复现方式

## Verification

- `pnpm install`
- `pnpm verify:phase1:runtimes`
- `pnpm smoke:web:standalone`

## Report

- `reports/claw/2026-04-17-phase1-runtime-acceptance-followup.md`
