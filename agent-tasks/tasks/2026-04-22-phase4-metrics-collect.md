# [L2/核心] 核心指标采集层

**Task**: `phase4-metrics-collect`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

实现核心系统指标的采集与存储，为 Analytics 真数据化提供数据源。

## Scope

- 新增 `metrics` 表：
  - `id INTEGER PRIMARY KEY AUTOINCREMENT`
  - `name TEXT NOT NULL`
  - `value REAL NOT NULL`
  - `unit TEXT NOT NULL` (ms / count / ratio / bytes)
  - `labels_json TEXT NOT NULL DEFAULT '{}'` (runtime, job_id, step_id, route 等)
  - `recorded_at TEXT NOT NULL DEFAULT (datetime('now'))`
- 索引：`idx_metrics_name_time ON metrics(name, recorded_at)`
- 定义并采集的核心指标：
  - `sync_duration_ms` — 每次 sync 耗时
  - `sync_items_total` — sync 项目数
  - `relay_job_total` — 创建的 job 数
  - `relay_step_duration_ms` — step 执行耗时
  - `relay_step_fail_total` — step 失败数
  - `runtime_online_ratio` — runtime 在线率
  - `packet_delivery_latency_ms` — packet 投递延迟
- 实现 `MetricsCollector` 类：
  - `record(name, value, unit, labels)` — 记录一条指标
  - `query(name, timeRange, labels?)` — 查询指标
  - `aggregate(name, timeRange, fn: 'avg' | 'sum' | 'count' | 'p50' | 'p95' | 'max')` — 聚合查询
- 在 Relay / Sync / Monitor 关键路径自动记录指标

## Out of Scope

- Prometheus / StatsD 格式导出
- 指标报警

## Files or Modules

- `packages/core/src/db/schema.ts`
- `packages/core/src/db/database.ts`
- `packages/core/src/collectors/metrics.ts`（新建）
- `packages/core/src/services/relay.service.ts`
- `packages/core/src/collectors/indexer.ts`
- `packages/core/src/collectors/monitor.ts`

## Acceptance

- [ ] metrics 表建表正确
- [ ] MetricsCollector 可记录和查询指标
- [ ] 聚合查询可返回 avg / sum / count / max
- [ ] relay / sync / monitor 自动记录指标
- [ ] `pnpm typecheck` 通过

## Notes

- 依赖 `phase4-trace-storage`
- 指标存储暂不考虑清理策略，后续按需添加

## Result

-

## Verification

- `pnpm typecheck`
- `pnpm build`

## Report

-
