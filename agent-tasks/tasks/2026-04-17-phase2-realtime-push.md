# 前端实时推送通道：SSE 订阅 monitor 事件

**Task**: `phase2-realtime-push`
**Status**: `完成`
**Assigned Agent**: `claude`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:00 +0800`
**Started At**: `2026-04-19 03:35 +0800`
**Completed At**: `2026-04-19 03:45 +0800`
**Condition**: `Epic 完成，SSE 端点与前端 hook 已交付`

---

## Goal

在 Web 层新增 SSE 端点，把 `collectors/monitor` 的状态变化事件实时推送到前端。

## Scope

- 新增 `packages/web/src/app/api/monitor/stream/route.ts`：
  - `GET` 返回 `text/event-stream`
  - 订阅 `monitor.watch()`，将变化序列化推送（JSON lines）
  - 连接保活：心跳 `:ping\n\n` 每 15s 一次
  - 客户端断开时及时清理 watcher
- 前端新增 hook：`packages/web/src/lib/useMonitorStream.ts`，封装 `EventSource` 订阅
- 错误处理：SSE 失败时自动重连（指数退避）

## Out of Scope

- 不做 Monitor 页面 UI（由 `phase2-web-monitor-realtime` 负责）
- 不引入 WebSocket（优先 SSE 够用）

## Files or Modules

- `packages/web/src/app/api/monitor/stream/route.ts`
- `packages/web/src/lib/useMonitorStream.ts`

## Acceptance

- [ ] `curl -N http://127.0.0.1:8888/api/monitor/stream` 能持续收到事件或心跳
- [ ] `useMonitorStream()` 返回 `{ events, connected, error }` 响应式数据
- [ ] 页面卸载时 watcher 被清理（无泄漏）
- [ ] `pnpm typecheck` / `pnpm smoke:web` 通过

## Notes

- 依赖：`phase2-process-monitor`

## Result

- <待完成后填写>

## Verification

- `pnpm dev:web` + `curl -N ...`
- `pnpm smoke:web`

## Report

- `reports/codex/2026-04-20-phase2-closeout.md`
