# [L2/Web] 真数据 Analytics 仪表盘

**Task**: `phase4-analytics-dashboard`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

将 Analytics 页面从 mock 展示升级为真实数据仪表盘，展示系统运行质量的核心指标。

## Scope

- **仪表盘概览卡片**：
  - 总 Job 数 / 成功率 / 平均耗时 / 活跃 Runtime 数
  - 与上一周期对比的变化趋势（↑↓）
- **Runtime 健康度排名**：
  - 4 个 runtime 的健康度评分 + 等级（A/B/C/D/F）
  - 各评分因素的雷达图或条形图（纯 CSS 实现）
  - 最稳定 / 最不稳定 runtime 高亮
- **Route 分析**：
  - route 成功率排名表格
  - 平均耗时对比
  - 最常失败的 step 高亮
- **趋势图**：
  - 最近 7d 的 sync 数量趋势（纯 CSS 柱状图或折线）
  - 最近 7d 的失败趋势
  - Runtime online/offline 状态变化时间线
- **时间范围选择器**：24h / 7d / 30d 切换

## Out of Scope

- 第三方图表库（echarts / d3 / recharts）
- 导出 / 报表生成

## Files or Modules

- `packages/web/src/app/analytics/page.tsx`（改造）
- `packages/web/src/components/analytics/summary-cards.tsx`（新建）
- `packages/web/src/components/analytics/runtime-health.tsx`（新建）
- `packages/web/src/components/analytics/route-analysis.tsx`（新建）
- `packages/web/src/components/analytics/trend-chart.tsx`（新建）

## Acceptance

- [ ] 仪表盘展示真实数据
- [ ] Runtime 健康度排名正确显示
- [ ] Route 成功率可查看
- [ ] 趋势图有数据展示
- [ ] 时间范围切换有效
- [ ] 无图表库依赖
- [ ] `pnpm typecheck` 通过
- [ ] `pnpm build` 通过

## Notes

- 依赖 `phase4-analytics-api`
- 图表全部用纯 CSS 实现，保持与项目现有 UI 风格一致

## Result

-

## Verification

- `pnpm typecheck`
- `pnpm build`
- 浏览器访问 /analytics 页面

## Report

-
