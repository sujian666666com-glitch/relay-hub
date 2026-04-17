# 补齐第一阶段 Runtime 总览验收

**Task**: `phase1-runtime-overview-acceptance`
**Status**: `完成`
**Assigned Agent**: `claw`
**Collaborators**: `none`
**Created At**: `2026-04-17 15:31 +0800`
**Started At**: `2026-04-17 16:04 +0800`
**Completed At**: `2026-04-17 16:09 +0800`
**Condition**: `已完成并通过 Runtime 验收脚本与 Web smoke 校验`

---

## Goal

让 Dashboard 和 `/api/runtimes` 在真实机器环境下满足第一阶段对 Runtime 总览的验收要求。

## Scope

- 修正 runtime 状态判定，区分“正在运行”“已安装但离线/空闲”“未检测到”
- 在 Dashboard 明确展示安装路径、版本与未安装提示
- 改造版本探测策略，避免仅依赖 `~/.*/package.json`
- 补充验收脚本或验证步骤，覆盖真实本机场景

## Out of Scope

- 不实现完整会话索引、资产索引和实时 SSE 监控
- 不推进 Relay、Analytics、Chat 等后续阶段功能

## Files or Modules

- `packages/core/src/collectors/discovery.ts`
- `packages/web/src/lib/runtimes.ts`
- `packages/web/src/components/dashboard-page-content.tsx`
- `packages/web/src/app/api/runtimes/route.ts`
- `scripts/`

## Acceptance

- [ ] Dashboard 能正确区分运行中、空闲/离线、未检测到
- [ ] 已安装 runtime 展示真实路径与可用版本信息或明确的版本回退说明
- [ ] 未安装 runtime 显示“未检测到”而不是误导性的通用状态
- [ ] 有可重复执行的验证命令或脚本覆盖第一阶段验收

## Notes

- 当前机器存在 `~/.claude`、`~/.codex`、`~/.openclaw`、`~/.hermes`，但这些目录下均无 `package.json`
- 当前 `discoverRuntimes()` 将已安装 runtime 一律标记为 `idle`

## Result

- 为 4 个 Runtime 增加了进程态状态判定，区分运行中、空闲与未检测到
- 版本探测改为“目录文件 + CLI 命令”组合，不再只依赖 `package.json`
- Dashboard 明确展示路径、版本回退说明和未检测到提示
- 新增 `pnpm verify:phase1:runtimes` 验收脚本，并修正 smoke 脚本的中英文兼容性

## Verification

- `pnpm typecheck`
- `pnpm verify:phase1:runtimes`
- `pnpm smoke:web`

## Report

- `reports/claw/2026-04-17-phase1-runtime-overview-acceptance.md`
