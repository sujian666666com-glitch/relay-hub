# OpenClaw Adapter: listArtifacts 实现

**Task**: `phase2-claw-artifacts`
**Status**: `完成`
**Assigned Agent**: `claude`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: `2026-04-19 02:00 +0800`
**Completed At**: `2026-04-19 02:40 +0800`
**Condition**: `已完成，OpenClaw artifacts 扫描与测试已通过`

---

## Goal

实现 OpenClaw Adapter 的 `listArtifacts()`：读取 `skills/` / `tasks/` / `flows/` / `agents/`。

## Scope

- `packages/core/src/adapters/openclaw.ts` 覆写 `listArtifacts()`
- kind 分类：`skill` / `task` / `flow` / `agent`
- fixture 测试

## Out of Scope

- 不写 DB；不做 sessions

## Files or Modules

- `packages/core/src/adapters/openclaw.ts`
- `packages/core/src/adapters/__fixtures__/openclaw/`

## Acceptance

- [ ] 4 类 kind 正确分类
- [ ] `pnpm --filter @relay-hub/core test` 通过

## Notes

- 层级: L2
- 依赖：`phase2-models-extend`、`phase2-adapter-base-methods`
- Epic: `phase2-adapter-artifacts`

## Result

- <待完成后填写>

## Verification

- `pnpm --filter @relay-hub/core test`

## Report

- `reports/codex/2026-04-20-phase2-closeout.md`
