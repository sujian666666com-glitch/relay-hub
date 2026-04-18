# Hermes Adapter: listArtifacts 实现

**Task**: `phase2-hermes-artifacts`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

实现 Hermes Adapter 的 `listArtifacts()`：读取 `skills/` 与 `config/`。

## Scope

- `packages/core/src/adapters/hermes.ts` 覆写 `listArtifacts()`
- kind 分类：`skill` / `config`
- fixture 测试

## Out of Scope

- 不写 DB；不做 sessions

## Files or Modules

- `packages/core/src/adapters/hermes.ts`
- `packages/core/src/adapters/__fixtures__/hermes/`

## Acceptance

- [ ] fixture 测试通过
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

- `<report-path>`
