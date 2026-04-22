# [L2/核心] Relay/Sync/Monitor 全链路 trace 埋点

**Task**: `phase4-trace-instrument`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

在 Relay、Sync、Monitor 三个核心链路中埋入 trace span，让每次操作都能被追踪。

## Scope

- **Relay 链路**：
  - `createRelayJob` → root span（traceId = jobId 衍生或新生成）
  - `advanceRelayJob` → child span
  - `retryStep` / `cancelStep` / `resumeJob` → child span
  - 每个 step 的 from/to runtime、duration、status 记录为 span attributes
- **Sync 链路**：
  - `syncSessions` → span per runtime
  - `syncArtifacts` → span per runtime
  - sync 总耗时、added/updated/removed 数量记录为 attributes
- **Monitor 链路**：
  - `probe` → span per runtime
  - `watch` 每次轮询 → span
  - 状态变化事件记录为 span events
- traceId 在 relay_jobs 表中持久化（新增 `trace_id` 列）
- 所有 span 通过 SpanBuilder 创建并写入存储

## Out of Scope

- Adapter 内部埋点（后续优化）
- 跨进程 trace 传播

## Files or Modules

- `packages/core/src/services/relay.service.ts`
- `packages/core/src/collectors/indexer.ts`
- `packages/core/src/collectors/monitor.ts`
- `packages/core/src/db/schema.ts`（relay_jobs 新增 trace_id 列）

## Acceptance

- [ ] relay 操作自动生成 trace + span
- [ ] sync 操作自动生成 span
- [ ] monitor probe/watch 自动生成 span
- [ ] span 数据写入存储
- [ ] `pnpm typecheck` 通过

## Notes

- 依赖 `phase4-trace-model`
- 埋点应尽量无侵入，不影响主流程性能

## Result

-

## Verification

- `pnpm typecheck`
- `pnpm build`
- 创建一个 relay job 后检查 traces 表有数据

## Report

-
