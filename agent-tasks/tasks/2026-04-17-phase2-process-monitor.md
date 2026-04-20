# 真实进程态监控与在线/离线状态变化事件

**Task**: `phase2-process-monitor`
**Status**: `完成`
**Assigned Agent**: `claude`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:00 +0800`
**Started At**: `2026-04-19 03:30 +0800`
**Completed At**: `2026-04-19 03:45 +0800`
**Condition**: `Epic 完成，进程探测、watch 与事件写库已交付`

---

## Goal

比 discover 更细地检测 4 个 runtime 的运行态：进程是否存在、是否在线/离线变化，并生成事件供前端消费。

## Scope

- 在 `packages/core/src/collectors/` 新增 `monitor.ts`：
  - 提供 `probe(runtimeId)` 返回 `{ status: running | idle | stopped | degraded, pid?, startedAt?, cpu?, mem? }`
  - 提供 `watch(intervalMs, onChange)` 轮询并在状态变化时回调
- adapter 层增加 `getProcessSignature()`（比如匹配 exec 名/参数），由 monitor 用 `ps` / node 原生 API 检测
- 状态变化时写入 `events` 表（`kind=status_change`）
- 保留降级：ps 不可用 → 退回文件态 + 命令态
- 对外暴露 `EventEmitter` 或 async iterator，让 Web 层订阅

## Out of Scope

- 不做 SSE 通道（由 `phase2-realtime-push` 负责）
- 不做前端页面改造

## Files or Modules

- `packages/core/src/collectors/monitor.ts`
- `packages/core/src/adapters/*.ts`（补 `getProcessSignature`）
- `packages/core/src/index.ts`

## Acceptance

- [ ] `probe()` 能返回真实进程状态（至少 Claude/Codex 可验证）
- [ ] `watch()` 在状态变化时触发回调
- [ ] 状态变化写入 `events` 表
- [ ] 跨平台兜底：macOS 优先，Linux 可运行
- [ ] `pnpm typecheck` / `pnpm build` 通过

## Notes

- 依赖：`phase2-sqlite-index-schema`（events 表）
- 与 `phase2-realtime-push` 形成生产者-消费者

## Result

- <待完成后填写>

## Verification

- `pnpm --filter @relay-hub/core test`
- 手动：启动某 runtime 进程，观察 `events` 表新增 `status_change`

## Report

- `reports/codex/2026-04-20-phase2-closeout.md`
