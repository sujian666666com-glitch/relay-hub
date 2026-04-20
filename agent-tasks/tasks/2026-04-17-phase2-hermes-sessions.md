# Hermes Adapter: listSessions 实现

**Task**: `phase2-hermes-sessions`
**Status**: `完成`
**Assigned Agent**: `claude`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: `2026-04-19 02:00 +0800`
**Completed At**: `2026-04-19 02:40 +0800`
**Condition**: `已完成，Hermes sessions 读取与测试已通过`

---

## Goal

实现 Hermes Adapter 的 `listSessions()`：读取 `sessions/` 与 `config/` 中的会话元信息。

## Scope

- `packages/core/src/adapters/hermes.ts` 覆写 `listSessions()`
- 目录缺失 → 返回 `[]`
- fixture 测试

## Out of Scope

- 不写 DB；不做 artifacts

## Files or Modules

- `packages/core/src/adapters/hermes.ts`
- `packages/core/src/adapters/__fixtures__/hermes/`

## Acceptance

- [ ] fixture 测试通过
- [ ] `pnpm --filter @relay-hub/core test` 通过

## Notes

- 层级: L2
- 依赖：`phase2-models-extend`、`phase2-adapter-base-methods`
- Epic: `phase2-adapter-sessions`

## Result

- <待完成后填写>

## Verification

- `pnpm --filter @relay-hub/core test`

## Report

- `reports/codex/2026-04-20-phase2-closeout.md`
