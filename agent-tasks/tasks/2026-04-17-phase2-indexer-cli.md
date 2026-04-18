# CLI: relay-hub sync 命令

**Task**: `phase2-indexer-cli`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

在 `packages/cli` 暴露 `relay-hub sync` 命令，触发 `syncSessions` + `syncArtifacts`，打印每 runtime 的处理摘要。

## Scope

- `packages/cli/src/index.ts` 注册 commander 子命令 `sync`
- 参数：`--runtime <id>`（可选，默认全量）、`--verbose`
- 输出：每 runtime `{added, updated, removed, elapsedMs}`
- 退出码：有异常返回非 0

## Out of Scope

- 不做常驻 daemon（后续 Phase 3）

## Files or Modules

- `packages/cli/src/index.ts`
- `packages/cli/package.json`（如需 bin）

## Acceptance

- [ ] `pnpm --filter @relay-hub/cli build` 通过
- [ ] 本地跑 `node packages/cli/dist/index.js sync` 有输出
- [ ] 连跑两次第二次处理量显著减少

## Notes

- 层级: L3
- 依赖：`phase2-indexer-sessions`、`phase2-indexer-artifacts`
- Epic: `phase2-incremental-indexer`

## Result

- <待完成后填写>

## Verification

- `pnpm --filter @relay-hub/cli build`
- 手动执行 `sync`

## Report

- `<report-path>`
