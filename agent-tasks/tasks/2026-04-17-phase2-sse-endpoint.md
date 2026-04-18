# SSE Endpoint: /api/monitor/stream + useMonitorStream hook

**Task**: `phase2-sse-endpoint`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

实现 SSE 端点把 `monitor.watch()` 事件推送给前端，并提供 React hook 封装。

## Scope

- `packages/web/src/app/api/monitor/stream/route.ts`：
  - `GET` 返回 `text/event-stream`
  - 订阅 `monitor.watch()`
  - 心跳 `:ping\n\n` 每 15s
  - `req.signal.aborted` 时清理 watcher
- `packages/web/src/lib/useMonitorStream.ts`：
  - 封装 `EventSource`
  - 自动重连（指数退避，cap 30s）
  - 返回 `{ events, connected, error }`

## Out of Scope

- 不做页面 UI（由 `phase2-web-monitor` 负责）

## Files or Modules

- `packages/web/src/app/api/monitor/stream/route.ts`
- `packages/web/src/lib/useMonitorStream.ts`

## Acceptance

- [ ] `curl -N http://127.0.0.1:8888/api/monitor/stream` 收到心跳与事件
- [ ] 页面卸载无 EventSource 泄漏
- [ ] `pnpm smoke:web` 通过

## Notes

- 层级: L4
- 依赖：`phase2-monitor-watch`
- Epic: `phase2-realtime-push`

## Result

- <待完成后填写>

## Verification

- `curl -N` 手验
- `pnpm smoke:web`

## Report

- `<report-path>`
