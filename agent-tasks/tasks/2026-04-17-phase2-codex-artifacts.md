# Codex Adapter: listArtifacts 实现

**Task**: `phase2-codex-artifacts`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

实现 Codex Adapter 的 `listArtifacts()`：读取 `prompts/` 与 `logs/`。

## Scope

- `packages/core/src/adapters/codex.ts` 覆写 `listArtifacts()`
- kind 分类：`prompt` / `log`
- fixture 测试

## Out of Scope

- 不写 DB；不做 sessions

## Files or Modules

- `packages/core/src/adapters/codex.ts`
- `packages/core/src/adapters/__fixtures__/codex/`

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
