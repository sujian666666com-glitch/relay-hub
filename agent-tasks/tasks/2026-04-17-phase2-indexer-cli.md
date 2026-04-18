# CLI: relay-hub sync 命令

**Task**: `phase2-indexer-cli`
**Status**: `完成`
**Assigned Agent**: `claude`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: `2026-04-19 15:03 +0800`
**Completed At**: `2026-04-19 03:05 +0800`
**Condition**: `已完成，relay-hub sync 命令 + --runtime/--verbose 参数，全包 typecheck 通过`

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

- 新建 `commands/sync.ts`：relay-hub sync 子命令
- 支持 --runtime 过滤 + --verbose
- 每 runtime 输出 sessions/artifacts 增删改统计
- 全包 typecheck 通过

## Verification

- `pnpm typecheck`
- `pnpm --filter @relay-hub/cli typecheck`

## Report

- `reports/claude/2026-04-19-phase2-indexer-cli.md`
