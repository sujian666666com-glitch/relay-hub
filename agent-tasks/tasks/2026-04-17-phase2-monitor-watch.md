# Monitor: watch() 轮询 + events 写库

**Task**: `phase2-monitor-watch`
**Status**: `已完成`
**Assigned Agent**: `worker-monitor`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: `2026-04-19 10:20:00 +0800`
**Completed At**: `2026-04-19 10:35:00 +0800`
**Condition**: `已完成实现`

---

## Goal

在 `probe()` 之上实现 `watch(intervalMs, onChange)`：定时轮询 4 个 runtime，状态变化时回调并写入 `events` 表。

## Scope

- `collectors/monitor.ts` 新增 `watch()` 与 `stopWatch()`
- 内部维护 `lastStatus` map，仅在变化时触发
- 变化写 `events`（kind=`status_change`）
- 对外暴露 EventEmitter 或 async iterator
- 单元测试：模拟两次 probe 返回不同结果，onChange 被调用一次

## Out of Scope

- 不做 SSE（由 `phase2-sse-endpoint` 负责）

## Files or Modules

- `packages/core/src/collectors/monitor.ts`

## Acceptance

- [ ] watch 状态变化回调正确
- [ ] events 表有 status_change 写入
- [ ] `pnpm --filter @relay-hub/core test` 通过

## Notes

- 层级: L4
- 依赖：`phase2-monitor-probe`、`phase2-sqlite-schema`
- Epic: `phase2-process-monitor`

## Result

- <待完成后填写>

## Verification

- `pnpm --filter @relay-hub/core test`

## Report

- `<report-path>`
