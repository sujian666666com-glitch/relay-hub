# [L2/CLI] CLI relay resume/replay/cancel 命令

**Task**: `phase4-cli-recovery`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

为 CLI 增加 relay 恢复相关命令，让用户可以通过命令行恢复、重放、取消 relay job。

## Scope

- `relay resume <jobId>` — 从失败点恢复 job
  - 输出恢复后的 job 状态与当前 step
- `relay replay <jobId>` — 创建 job 的完整副本重新执行
  - 输出新 jobId 和初始状态
- `relay cancel <jobId>` — 取消 job
  - `--reason <text>` — 取消原因
  - 输出取消确认
- `relay retry <jobId>` — 重试当前 failed step
  - 输出重试状态
- `relay restart <jobId> --from-step <index>` — 从指定步骤重新开始
  - 输出重置后的 job 状态

## Out of Scope

- Web UI 操作按钮（后续任务）

## Files or Modules

- `packages/cli/src/commands/relay.ts`

## Acceptance

- [ ] 5 个命令可正常执行
- [ ] 错误场景有友好提示（job 不存在 / 状态不允许）
- [ ] 输出格式与现有 relay 命令一致
- [ ] `pnpm typecheck` 通过
- [ ] `pnpm build` 通过

## Notes

- 依赖 `phase4-resume-replay` + `phase4-timeout-cancel`
- 命令设计保持与现有 `relay new` / `relay next` / `relay show` 风格一致

## Result

-

## Verification

- `pnpm typecheck`
- `pnpm build`
- 手动测试各命令

## Report

-
