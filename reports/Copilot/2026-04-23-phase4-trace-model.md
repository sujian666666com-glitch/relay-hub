# Phase 4 — trace-model 实施报告

**项目**: relay-hub
**模块**: `packages/core/src/models/trace.ts`
**日期**: 2026-04-23
**Agent**: Copilot (Claude Opus 4.7)
**提交**: `feat(core): 新增 TraceContext / SpanBuilder 与 trace_id/span_id 生成`

---

## 概述

为 Phase 4「真正的可观测性」奠基：定义 W3C Trace Context 兼容的 `TraceContext` / `SpanEvent` 模型，提供 `generateTraceId` / `generateSpanId` / `createSpan` / `SpanBuilder`，未来 RelayService、Indexer、Monitor 可统一在其上做埋点。

## 新增 / 变更文件

- `packages/core/src/models/trace.ts`（新建）
  - `TraceContext` 接口：`traceId` / `spanId` / `parentSpanId` / `operationName` / `serviceName` / `startTime` / `endTime` / `status` / `attributes` / `events`。
  - `SpanEvent` 接口：`timestamp` / `name` / `attributes`。
  - `generateTraceId()` → 16 字节 hex（32 字符），`generateSpanId()` → 8 字节 hex（16 字符），均使用 `crypto.randomBytes`。
  - `createSpan(traceId, parentSpanId?, operationName, serviceName)` 工厂函数。
  - `SpanBuilder` 链式 API：`setAttribute / addEvent / setStatus / end / context`。
  - 便捷入口 `startSpan(...)` 直接返回 `SpanBuilder`。
- `packages/core/src/models/index.ts`：导出 `./trace`。
- `packages/core/src/models/contracts.test.ts`：新增 trace ID 正则匹配 + SpanBuilder 链式调用契约测试。

## 设计决策

- **遵循 W3C Trace Context 长度**：`trace_id` 32 hex chars / `span_id` 16 hex chars，便于未来对接 OpenTelemetry。
- **不引入 OTel SDK**：本任务仅落地纯 TS 模型与 ID 生成，避免给 `@relay-hub/core` 引入重依赖；外部兼容留给后续 `phase4-trace-instrument`。
- **属性值类型收敛为 `string | number | boolean`**：足以覆盖 relay/sync/monitor 场景，避免任意 `unknown` 增加序列化复杂度。
- **`SpanBuilder` 持有同一 `TraceContext` 引用**：链式调用 + `.end()` 直接返回最终对象，调用方无需关心可变性。

## 类型检查 / 测试

- `pnpm typecheck` ✅
- `pnpm build` ✅
- `npx tsx --test packages/core/src/models/contracts.test.ts` ✅ 10/10 通过（含 trace 契约用例：`generateTraceId` 匹配 `^[0-9a-f]{32}$`、`generateSpanId` 匹配 `^[0-9a-f]{16}$`、`SpanBuilder` 链式 + `endTime` 设置）。

## 风险与后续

- 持久化未落地：`traces` / `spans` 表由 `phase4-trace-storage` 处理。
- 埋点未接入：RelayService / Indexer / Monitor 真正生成 span 由 `phase4-trace-instrument` 完成。
- 当前 `randomBytes` 同步实现，对热路径性能无明显影响；如未来切异步可在不破坏 API 的前提下扩展 `generateSpanIdAsync`。
