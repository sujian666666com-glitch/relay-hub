# [L2/核心] Runtime 健康度评分

**Task**: `phase4-runtime-health-score`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

为每个 Runtime 计算健康度评分，综合在线率、任务成功率、响应延迟等指标给出 0-100 分的健康分。

## Scope

- 定义 `RuntimeHealthScore` 接口：
  - `runtimeId: RuntimeId`
  - `score: number` (0-100)
  - `grade: 'A' | 'B' | 'C' | 'D' | 'F'`
  - `factors: HealthFactor[]`
  - `calculatedAt: Date`
  - `timeRange: string`
- 定义 `HealthFactor` 接口：
  - `name: string` — 指标名（online_ratio / step_success_rate / avg_step_duration / session_activity / artifact_freshness）
  - `value: number` — 原始值
  - `weight: number` — 权重
  - `contribution: number` — 对总分的贡献
- 评分维度与权重：
  - 在线率（30%）：最近 7d 的 online 时间占比
  - 任务成功率（25%）：作为 from/to runtime 参与的 step 成功率
  - 平均响应延迟（20%）：step 平均耗时
  - 会话活跃度（15%）：最近 7d 新增/更新的会话数
  - 产物新鲜度（10%）：最近 7d 新增/更新的产物数
- 实现 `AnalyticsService.getRuntimeHealthScores(timeRange)` — 返回所有 runtime 的健康度评分
- 等级映射：A(90-100), B(80-89), C(60-79), D(40-59), F(0-39)

## Out of Scope

- 健康度告警
- 健康度趋势追踪

## Files or Modules

- `packages/core/src/services/analytics.service.ts`
- `packages/core/src/models/analytics.ts`（新建，定义 RuntimeHealthScore / HealthFactor）

## Acceptance

- [ ] 4 个 runtime 都能计算出健康度评分
- [ ] 评分在 0-100 范围内
- [ ] 各因素权重之和为 100%
- [ ] 无数据 runtime 得分为 0 / F
- [ ] `pnpm typecheck` 通过

## Notes

- 依赖 `phase4-analytics-service`
- 权重可后续配置化，当前硬编码

## Result

-

## Verification

- `pnpm typecheck`
- `pnpm build`
- 单元测试

## Report

-
