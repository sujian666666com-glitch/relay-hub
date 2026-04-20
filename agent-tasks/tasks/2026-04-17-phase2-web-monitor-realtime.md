# Monitor 页面接入实时在线/离线变化

**Task**: `phase2-web-monitor-realtime`
**Status**: `完成`
**Assigned Agent**: `claude`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:00 +0800`
**Started At**: `2026-04-19 03:35 +0800`
**Completed At**: `2026-04-19 03:41 +0800`
**Condition**: `Epic 完成，Monitor 实时状态与 SSE 已交付`

---

## Goal

把 `packages/web/src/app/monitor/` 从 mock 升级为真实数据 + SSE 推送：展示 4 个 runtime 的实时在线/离线变化。

## Scope

- 消费 `useMonitorStream()` hook，订阅 `/api/monitor/stream`
- 展示：
  - 4 个 runtime 当前 status（`running/idle/stopped/degraded`）
  - 最近 N 条状态变化事件时间线（从 `events` 表拉 + SSE 增量）
  - 连接断开重连提示
- 新增 `/api/monitor/events/route.ts`（可选）拉历史事件

## Out of Scope

- 不做 CPU/内存趋势图（Phase 3）
- 不做告警配置

## Files or Modules

- `packages/web/src/app/monitor/page.tsx`
- `packages/web/src/app/api/monitor/events/route.ts`
- `packages/web/src/components/`

## Acceptance

- [ ] 页面首屏展示 4 个 runtime 当前状态
- [ ] SSE 接通后，状态变化能秒级刷新
- [ ] 页面卸载无 EventSource 泄漏
- [ ] `pnpm smoke:web` 通过

## Notes

- 依赖：`phase2-process-monitor`、`phase2-realtime-push`

## Result

- <待完成后填写>

## Verification

- `pnpm dev:web` + 人工启停某 runtime 观察 Monitor 页变化
- `pnpm smoke:web`

## Report

- `reports/codex/2026-04-20-phase2-closeout.md`
