# Phase 4 — trace-storage 实施报告

**项目**: relay-hub
**模块**: `packages/core/src/db/schema.ts`、`packages/core/src/db/database.ts`
**日期**: 2026-04-23
**Agent**: Copilot (Claude Opus 4.7)
**提交**: `feat(core): SQLite traces / spans 表与 CRUD`

---

## 概述

为 Phase 4 可观测性提供持久化层：新增 `traces` 与 `spans` 两张表，并在 `RelayDatabase` 暴露 `insertTrace` / `updateTrace` / `getTrace` / `listTraces` / `listTracesByJob` / `insertSpan` / `listSpans`。

## 新增 / 变更文件

- `packages/core/src/db/schema.ts`
  - `traces` 表：`trace_id` 主键、`root_operation` / `service_name` / `status` / `started_at` / `ended_at` / `duration_ms` / `job_id` / `attributes_json`。
  - `spans` 表：`span_id` 主键、`trace_id` 外键级联删除、`parent_span_id` / `operation_name` / `service_name` / `status` / `started_at` / `ended_at` / `duration_ms` / `attributes_json` / `events_json`。
  - 索引：`idx_spans_trace_id` / `idx_traces_job_id` / `idx_traces_started_at`。
- `packages/core/src/db/database.ts`
  - `TraceRow` / `SpanRow` 类型。
  - 7 个 prepared statement 与对应 7 个公开方法。
  - `db/index.ts` 导出新 Row 类型。
- `packages/core/src/db/phase4.test.ts`：新增 `Phase 4 traces / spans CRUD` 用例。

## 设计决策

- **trace_id / span_id 类型 TEXT**：与 `models/trace.ts` 中 16/8 字节 hex 一致，便于直接落库。
- **`spans.events_json` 存 SpanEvent[] 序列化**：spans 行结构稳定，事件以 JSON blob 内嵌，避免新表 + 大量 join 导致查询复杂；后续若需要事件级查询可再拆 `span_events` 表。
- **`traces.job_id` 弱关联（不加 FK）**：trace 可能跨 job（例如 indexer / monitor 自身的 trace），不强绑定 relay_jobs，避免删 job 时连带删除有价值的可观测性数据。
- **`listTraces(limit)` 默认 100**：作为 Web/Trace API 的默认窗口大小。

## 类型检查 / 测试

- `pnpm typecheck` ✅
- `pnpm build` ✅
- `npx tsx --test packages/core/src/db/phase4.test.ts` ✅ 6/6（含 traces/spans CRUD 与 listTracesByJob）

## 风险与后续

- 自动清理策略未实现：长时间运行后 `traces`/`spans` 会持续增长；后续 `phase4-trace-api-page` 或专门的清理任务可加入按时间窗 TRUNCATE。
- 当前未提供 `getSpan(spanId)`：暂无单 span 直查需求，按 `trace_id` 列出后客户端筛选；如需可后补。
- 真正的埋点写入由 `phase4-trace-instrument` 负责。
