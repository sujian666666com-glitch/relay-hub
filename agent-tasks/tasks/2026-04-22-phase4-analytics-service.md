# [L2/核心] 真实分析服务（成功率/耗时/失败分布）

**Task**: `phase4-analytics-service`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

实现真实的分析服务，从 SQLite 已有数据中计算成功率、耗时、失败分布等核心运行指标，替代 mock 数据。

## Scope

- 实现 `AnalyticsService` 类：
  - **Runtime 维度**：
    - `getRuntimeStability(runtimeId, timeRange)` — 在线率、离线次数、平均在线时长
    - `getRuntimeActivity(runtimeId, timeRange)` — 会话数、产物数、最近活跃时间
    - `getRuntimeRanking(timeRange)` — 按稳定性 / 活跃度排名
  - **Relay 维度**：
    - `getRouteSuccessRate(timeRange)` — 每条 route 的成功率
    - `getRouteLatency(timeRange)` — 每条 route 的平均 / P95 耗时
    - `getStepFailureDistribution(timeRange)` — step 失败类型分布
    - `getPacketDeliveryStats(timeRange)` — packet 投递成功率、平均延迟
  - **时间维度**：
    - `getSyncTrend(timeRange, interval)` — sync 数量趋势（按小时 / 天）
    - `getRuntimeStatusTrend(timeRange, interval)` — online/offline 变化趋势
    - `getFailureTrend(timeRange, interval)` — 失败数量趋势
  - **汇总**：
    - `getDashboardSummary(timeRange)` — 仪表盘概览数据包
- `timeRange` 支持：`'24h' | '7d' | '30d' | { from: Date; to: Date }`

## Out of Scope

- Web 页面（由 phase4-analytics-dashboard 处理）
- Evaluation / route scoring（Phase 7）

## Files or Modules

- `packages/core/src/services/analytics.service.ts`（新建）
- `packages/core/src/index.ts`（导出）

## Acceptance

- [ ] 所有分析方法可从 SQLite 查询真实数据
- [ ] timeRange 过滤有效
- [ ] 空数据场景返回合理默认值（0 / 空数组）
- [ ] `pnpm typecheck` 通过
- [ ] `pnpm build` 通过

## Notes

- 依赖 Epic A + B 部分完成（有真实 job / step / metrics 数据）
- 如果数据不足，可用现有 sessions / artifacts / events 表先行计算

## Result

-

## Verification

- `pnpm typecheck`
- `pnpm build`
- 单元测试

## Report

-
