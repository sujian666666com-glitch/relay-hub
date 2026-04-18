# Web: Monitor 页接入 SSE 实时状态

**Task**: `phase2-web-monitor`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

Monitor 页面消费 `useMonitorStream()` + `/api/monitor/events`，展示 4 runtime 当前状态与最近事件时间线。

## Scope

- `packages/web/src/app/monitor/page.tsx`：
  - 4 个 runtime 当前 status 徽章（`running/idle/stopped/degraded`）
  - 最近 N 条 `status_change` 时间线（首屏查 `/api/monitor/events`，之后 SSE 增量）
  - 连接状态指示（connected / reconnecting / disconnected）
- 新增 `packages/web/src/app/api/monitor/events/route.ts`：GET 从 `events` 表读历史
- 遵循 AGENTS.md：不直接 import runtime 源目录

## Out of Scope

- 不做 CPU/内存趋势图
- 不做告警

## Files or Modules

- `packages/web/src/app/monitor/page.tsx`
- `packages/web/src/app/api/monitor/events/route.ts`
- `packages/web/src/components/`

## Acceptance

- [ ] 首屏显示 4 runtime 当前状态
- [ ] 启停某 runtime，秒级刷新
- [ ] 卸载无 EventSource 泄漏
- [ ] `pnpm smoke:web` 通过

## Notes

- 层级: L5
- 依赖：`phase2-sse-endpoint`、`phase2-monitor-watch`、`phase2-sqlite-schema`
- Epic: `phase2-web-monitor-realtime`

## Result

- <待完成后填写>

## Verification

- `pnpm smoke:web`
- 手动启停 runtime

## Report

- `<report-path>`
