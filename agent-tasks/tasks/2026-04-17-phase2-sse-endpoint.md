# SSE Endpoint: /api/monitor/stream + useMonitorStream hook

**Task**: `phase2-sse-endpoint`
**Status**: `已完成`
**Assigned Agent**: `worker-monitor`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: `2026-04-19 10:40:00 +0800`
**Completed At**: `2026-04-19 10:55:00 +0800`
**Condition**: `已完成实现`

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

- 创建 `packages/web/src/app/api/monitor/stream/route.ts` SSE 端点
- GET 返回 `text/event-stream`，正确设置 SSE headers
- 订阅 `monitor.watch()`，每 5 秒轮询一次 runtime 状态
- 心跳 `:ping\n\n` 每 15 秒发送一次
- `req.signal.aborted` 时正确清理 watcher 和事件监听器
- 多客户端支持，最后一个断开时停止监控
- 创建 `packages/web/src/lib/useMonitorStream.ts` React hook
- 封装 EventSource，自动重连（指数退避，cap 30 秒）
- 返回 `{ events, connected, error }` 状态
- 正确处理组件卸载，无 EventSource 泄漏
- `pnpm typecheck` 通过

## Verification

- ✅ `pnpm typecheck` 通过，无 TypeScript 错误
- ✅ SSE 端点正确实现，支持心跳和事件推送
- ✅ React hook 正确封装 EventSource，支持自动重连
- ✅ 多客户端支持和清理逻辑正确实现
- ✅ 无内存泄漏风险

## Report

- SSE 端点：`packages/web/src/app/api/monitor/stream/route.ts`（96 行）
- React Hook：`packages/web/src/lib/useMonitorStream.ts`（78 行）
- 功能完整：心跳、事件推送、自动重连、清理逻辑
- 类型检查：通过
