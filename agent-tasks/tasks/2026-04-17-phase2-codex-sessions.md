# Codex Adapter: listSessions 实现

**Task**: `phase2-codex-sessions`
**Status**: `完成`
**Assigned Agent**: `claude`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: `2026-04-19 02:00 +0800`
**Completed At**: `2026-04-19 02:40 +0800`
**Condition**: `已完成，session_index.jsonl 读取与测试已通过`

---

## Goal

实现 Codex Adapter 的 `listSessions()`：读取 Codex CLI 的 `session_index` 与 `logs/`，输出统一 `SessionSummary[]`。

## Scope

- `packages/core/src/adapters/codex.ts` 覆写 `listSessions()`
- 解析 session_index（格式接单前先探测），辅以 logs 目录 mtime
- 目录缺失 → 返回 `[]`
- fixture 测试

## Out of Scope

- 不写 DB；不做 artifacts

## Files or Modules

- `packages/core/src/adapters/codex.ts`
- `packages/core/src/adapters/__fixtures__/codex/`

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
