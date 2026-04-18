# Claude Adapter: listArtifacts 实现

**Task**: `phase2-claude-artifacts`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

实现 Claude Adapter 的 `listArtifacts()`：读取 `skills/` / `prompts/` / `agents/` / `commands/`。

## Scope

- `packages/core/src/adapters/claude.ts` 覆写 `listArtifacts()`
- 每条返回 runtime、kind、name、path、mtime、size
- 只看元信息，不读文件内容
- fixture 测试

## Out of Scope

- 不写 DB；不做 sessions

## Files or Modules

- `packages/core/src/adapters/claude.ts`
- `packages/core/src/adapters/__fixtures__/claude/`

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

- `<report-path>`
