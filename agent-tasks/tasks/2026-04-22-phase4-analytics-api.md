# [L2/Web] 替换 mock /api/analytics 为真实查询

**Task**: `phase4-analytics-api`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

用 AnalyticsService 的真实查询替换 /api/analytics 的 mock 数据，让 Analytics 页面展示真实运行数据。

## Scope

- **改造 `GET /api/analytics`**：
  - 调用 `AnalyticsService.getDashboardSummary(timeRange)` 获取真实数据
  - `?range=24h|7d|30d` — 时间范围选择
  - 返回结构：
    ```json
    {
      "summary": { "totalJobs": N, "successRate": 0.85, "avgDuration": 1234, ... },
      "runtimeScores": [...],
      "routeStats": [...],
      "trends": { "sync": [...], "failures": [...], "status": [...] }
    }
    ```
- **新增 API 端点**：
  - `GET /api/analytics/runtimes` — Runtime 维度分析
    - 返回各 runtime 健康度评分 + 活跃度排名
  - `GET /api/analytics/routes` — Route 维度分析
    - 返回各 route 成功率 + 平均耗时
  - `GET /api/analytics/trends` — 趋势数据
    - `?metric=sync|failures|status` — 指标类型
    - `?range=24h|7d|30d` — 时间范围
    - `?interval=hour|day` — 聚合粒度

## Out of Scope

- 前端图表（由 phase4-analytics-dashboard 处理）

## Files or Modules

- `packages/web/src/app/api/analytics/route.ts`（改造）
- `packages/web/src/app/api/analytics/runtimes/route.ts`（新建）
- `packages/web/src/app/api/analytics/routes/route.ts`（新建）
- `packages/web/src/app/api/analytics/trends/route.ts`（新建）

## Acceptance

- [ ] /api/analytics 返回真实数据（不再是 mock）
- [ ] 时间范围过滤有效
- [ ] 空数据场景返回合理结构
- [ ] `pnpm typecheck` 通过
- [ ] `pnpm build` 通过

## Notes

- 依赖 `phase4-analytics-service`

## Result

-

## Verification

- `pnpm typecheck`
- `pnpm build`
- curl /api/analytics 验证返回真实数据

## Report

-
