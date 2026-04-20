# OpenClaw Adapter: listSessions 实现

**Task**: `phase2-claw-sessions`
**Status**: `完成`
**Assigned Agent**: `claude`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: `2026-04-19 02:00 +0800`
**Completed At**: `2026-04-19 02:40 +0800`
**Condition**: `已完成，OpenClaw 会话读取已通过测试并补齐重复 sessionId 去重`

---

## Goal

实现 OpenClaw Adapter 的 `listSessions()`：从 `tasks/` / `agents/` / `flows/` 中提取会话级产物，输出 `SessionSummary[]`。

## Scope

- `packages/core/src/adapters/openclaw.ts` 覆写 `listSessions()`
- 将 task 运行记录视为 session（具体字段接单前探测）
- 目录缺失 → 返回 `[]`
- fixture 测试

## Out of Scope

- 不写 DB；不做 artifacts

## Files or Modules

- `packages/core/src/adapters/openclaw.ts`
- `packages/core/src/adapters/__fixtures__/openclaw/`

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
