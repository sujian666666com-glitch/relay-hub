# [Epic] 真正的可观测性

**Task**: `phase4-observability`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `Epic 已创建，含 6 个 L2 Story`

---

## Goal

把 Monitor 从"看状态"升级成真正的 Observability 三件套（Trace + Metrics + Structured Logs），让任何一次异常都能顺着 trace 看清楚是哪个 runtime、哪一步、什么错误、耗时多少。

## Scope

- 全链路 trace_id / span_id 追踪
- 核心系统指标采集（sync_duration_ms, relay_step_duration_ms 等）
- 结构化日志（timestamp, level, trace_id, job_id, step_id, runtime, operation, result, error_code）
- Trace 存储与查询
- Web trace 视图

## Out of Scope

- 外部 APM 集成（Jaeger / Prometheus / Grafana）
- 分布式追踪（本机单机场景）

## L2 Stories

1. `phase4-trace-model` — TraceContext 模型与 ID 生成
2. `phase4-trace-instrument` — 全链路 trace 埋点
3. `phase4-trace-storage` — SQLite traces/spans 存储
4. `phase4-structured-logs` — 结构化日志层
5. `phase4-metrics-collect` — 核心指标采集
6. `phase4-trace-api-page` — Trace 查询 API 与 Web 视图

## Acceptance

- [ ] 每个 relay job 自动分配 trace_id
- [ ] 每个 relay step / sync / monitor 操作有 span_id
- [ ] 核心指标可采集、可查询
- [ ] 日志输出为结构化 JSON 格式
- [ ] Web 可按 trace_id 查看完整调用链

## Notes

- 这是 Phase 4 第二优先 Epic
- trace_id 是串联全部系统能力的基础
