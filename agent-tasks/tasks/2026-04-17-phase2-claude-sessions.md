# Claude Adapter: listSessions 实现

**Task**: `phase2-claude-sessions`
**Status**: `完成`
**Assigned Agent**: `claude`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: `2026-04-19 02:00 +0800`
**Completed At**: `2026-04-19 02:40 +0800`
**Condition**: `已完成，读取 sessions 目录与 history.jsonl 并通过测试`

---

## Goal

实现 Claude Adapter 的 `listSessions()`：真实读取 `~/.claude/sessions/` 与 `~/.claude/history/`，输出统一 `SessionSummary[]`。

## Scope

- `packages/core/src/adapters/claude.ts` 覆写 `listSessions()`
- 解析会话元信息：title（或首条 user 消息摘要）、startedAt、lastActiveAt、messageCount
- 目录不存在 → 返回 `[]`，不抛错
- 只读，不写源目录
- 补 fixture 测试（可在 `adapters/__fixtures__/claude/sessions/` 放样例）

## Out of Scope

- 不写 DB
- 不做 artifacts

## Files or Modules

- `packages/core/src/adapters/claude.ts`
- `packages/core/src/adapters/__fixtures__/claude/`
- `packages/core/src/adapters/claude.test.ts` 或 `index.test.ts`

## Acceptance

- [ ] fixture 场景通过：正常目录、空目录、损坏 JSON 跳过
- [ ] `pnpm --filter @relay-hub/core test` 通过

## Notes

- 层级: L2
- 依赖：`phase2-models-extend`、`phase2-adapter-base-methods`
- Epic: `phase2-adapter-sessions`
- 与 `phase2-codex/claw/hermes-sessions` 可并行

## Result

- <待完成后填写>

## Verification

- `pnpm --filter @relay-hub/core test`

## Report

- `reports/codex/2026-04-20-phase2-closeout.md`
