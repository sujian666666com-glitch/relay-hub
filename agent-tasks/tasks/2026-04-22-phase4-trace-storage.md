# [L2/基础] SQLite traces/spans 存储表

**Task**: `phase4-trace-storage`
**Status**: `完成`
**Assigned Agent**: `copilot`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: `2026-04-23 12:00 +0800`
**Completed At**: `2026-04-23 14:00 +0800`
**Condition**: `已完成并验证通过`

---

## Goal

在 SQLite 中新增 traces 和 spans 存储表，为 trace 数据的持久化和查询提供基础。

## Scope

- 新增 `traces` 表：
  - `trace_id TEXT PRIMARY KEY`
  - `root_operation TEXT NOT NULL`
  - `service_name TEXT NOT NULL`
  - `status TEXT NOT NULL DEFAULT 'ok'`
  - `started_at TEXT NOT NULL`
  - `ended_at TEXT`
  - `duration_ms INTEGER`
  - `job_id TEXT` (可选关联 relay job)
  - `attributes_json TEXT NOT NULL DEFAULT '{}'`
- 新增 `spans` 表：
  - `span_id TEXT PRIMARY KEY`
  - `trace_id TEXT NOT NULL REFERENCES traces(trace_id) ON DELETE CASCADE`
  - `parent_span_id TEXT`
  - `operation_name TEXT NOT NULL`
  - `service_name TEXT NOT NULL`
  - `status TEXT NOT NULL DEFAULT 'ok'`
  - `started_at TEXT NOT NULL`
  - `ended_at TEXT`
  - `duration_ms INTEGER`
  - `attributes_json TEXT NOT NULL DEFAULT '{}'`
  - `events_json TEXT NOT NULL DEFAULT '[]'`
- 索引：`idx_spans_trace_id ON spans(trace_id)`、`idx_traces_job_id ON traces(job_id)`、`idx_traces_started_at ON traces(started_at)`
- Database 类新增 CRUD：`insertTrace / getTrace / listTraces / insertSpan / listSpans(traceId)`

## Out of Scope

- 查询 API（由 phase4-trace-api-page 处理）
- 自动清理策略

## Files or Modules

- `packages/core/src/db/schema.ts`
- `packages/core/src/db/database.ts`

## Acceptance

- [ ] 两表建表正确
- [ ] 索引有效
- [ ] CRUD 方法可正常读写
- [ ] `pnpm typecheck` 通过
- [ ] `pnpm build` 通过

## Notes

- 依赖 `phase4-trace-model`
- spans.events_json 存储 SpanEvent[] 的 JSON 序列化

## Result

- `traces` / `spans` 表及 3 个索引 `idx_spans_trace_id` / `idx_traces_job_id` / `idx_traces_started_at` 落地。
- `RelayDatabase` 新增 7 个 CRUD 方法；`db/index.ts` 导出 `TraceRow` / `SpanRow`。
- spans.events_json 存 SpanEvent[] JSON 序列化。

## Verification

- `pnpm typecheck` ✅
- `pnpm build` ✅
- `npx tsx --test packages/core/src/db/phase4.test.ts` ✅ 6/6

## Report

- [reports/Copilot/2026-04-23-phase4-trace-storage.md](/Users/ik/Desktop/team/reports/Copilot/2026-04-23-phase4-trace-storage.md)
