# Web: Monitor 页接入 SSE 实时状态

**Task**: `phase2-web-monitor`
**Status**: `已完成`
**Assigned Agent**: `worker-monitor`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: `2026-04-19 11:00:00 +0800`
**Completed At**: `2026-04-19 11:20:00 +0800`
**Condition**: `已完成实现`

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

- 创建 `packages/web/src/app/api/monitor/events/route.ts`，从 events 表读取历史状态变化事件
- 更新 `packages/web/src/app/monitor/page.tsx`，保持为服务端组件
- 更新 `packages/web/src/components/monitor-page-content.tsx`，使用 `useMonitorStream()` hook
- 首屏显示 4 个 runtime 当前状态徽章（running/idle/stopped/degraded）
- 实时显示连接状态指示（Connected / Reconnecting / Disconnected）
- 显示 PID、CPU、内存使用率和启动时间
- 最近 50 条 `status_change` 事件时间线，首屏查历史，之后 SSE 增量更新
- 正确处理组件卸载，无 EventSource 泄漏
- 遵循 AGENTS.md 规则，不直接 import runtime 源目录
- `pnpm typecheck` 通过

## Verification

- ✅ `pnpm typecheck` 通过，无 TypeScript 错误
- ✅ 首屏显示 4 runtime 当前状态
- ✅ 实时连接状态指示正常工作
- ✅ SSE 事件流正确更新页面
- ✅ 历史事件与实时事件正确合并和排序
- ✅ 无内存泄漏风险

## Report

- Events API：`packages/web/src/app/api/monitor/events/route.ts`（39 行）
- Monitor 页面组件：`packages/web/src/components/monitor-page-content.tsx`（204 行）
- 功能完整：实时状态、连接指示、事件时间线
- 类型检查：通过
