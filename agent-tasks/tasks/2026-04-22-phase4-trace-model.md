# [L2/基础] TraceContext 模型与 trace_id/span_id 生成

**Task**: `phase4-trace-model`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

定义 TraceContext 模型，为全链路追踪提供 trace_id / span_id 生成与传播基础。

## Scope

- 定义 `TraceContext` 接口：
  - `traceId: string` — 16 字节 hex（一个 relay job = 一条 trace）
  - `spanId: string` — 8 字节 hex（每个操作 = 一个 span）
  - `parentSpanId?: string`
  - `operationName: string`
  - `serviceName: string`（relay-service / indexer / monitor / adapter）
  - `startTime: Date`
  - `endTime?: Date`
  - `status: 'ok' | 'error'`
  - `attributes: Record<string, string | number | boolean>`
  - `events: SpanEvent[]`
- 定义 `SpanEvent` 接口：
  - `timestamp: Date`
  - `name: string`
  - `attributes: Record<string, string | number | boolean>`
- 实现 `generateTraceId()` 和 `generateSpanId()` 函数
- 实现 `createSpan(traceId, parentSpanId?, operationName, serviceName)` 工厂函数
- 实现 `SpanBuilder` 便捷类：`.setAttribute() / .addEvent() / .end()`

## Out of Scope

- 存储层（由 phase4-trace-storage 处理）
- 外部 OpenTelemetry 兼容

## Files or Modules

- `packages/core/src/models/trace.ts`（新建）
- `packages/core/src/models/index.ts`

## Acceptance

- [ ] TraceContext / SpanEvent 类型定义完整
- [ ] ID 生成函数随机且唯一
- [ ] SpanBuilder 可链式调用
- [ ] `pnpm typecheck` 通过

## Notes

- 这是 Epic B 的基石任务
- ID 格式参考 W3C Trace Context 标准（trace_id 32 hex chars, span_id 16 hex chars）

## Result

-

## Verification

- `pnpm typecheck`
- `pnpm build`

## Report

-
