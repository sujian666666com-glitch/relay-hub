# Monitor、Relay、Analytics 页面及 API 路由

**项目**: relay-hub
**模块**: packages/web（monitor、relay、analytics 页面及 API）
**日期**: 2026-04-17
**Agent**: worker-3 (executor)
**提交**: feat(web): 新增 Monitor、Relay、Analytics 页面及 API 路由

---

## 概述

新增 Monitor（系统健康监控）、Relay（任务管理）、Analytics（统计骨架）三个页面及其 API 路由。

## 新增/变更文件

| 文件 | 职责 |
|------|------|
| `packages/web/src/app/monitor/page.tsx` | 系统健康概览，运行时健康卡片 + 事件时间线 |
| `packages/web/src/app/relay/page.tsx` | Relay 任务列表，卡片式布局展示 Job 及步骤 |
| `packages/web/src/app/analytics/page.tsx` | 统计骨架，4 个指标卡片 + 运行时分布条形图 |
| `packages/web/src/app/api/monitor/route.ts` | GET /api/monitor，返回 runtimes + health + events |
| `packages/web/src/app/api/relay/route.ts` | GET /api/relay，支持 `?status=` 过滤 |
| `packages/web/src/app/api/analytics/route.ts` | GET /api/analytics，返回统计对象 |

## 设计决策

- **Monitor**: 上方卡片展示健康状态，下方表格展示事件时间线
- **Relay**: 因数据有嵌套结构（steps、artifacts），采用卡片布局而非表格
- **Analytics**: 骨架页面，4 个统计卡片 + 简易条形图，后续接入真实数据

## 类型检查 / 测试

- `next build` 通过，16 条路由全部编译成功
- 所有页面使用 Server Component 正确渲染

## 风险与后续

- Analytics 页面为骨架，后续需接入真实统计数据和图表库
- Relay 页面的步骤展示较简单，后续可增加展开/折叠详情
- 事件时间线暂无分页，数据量大时需优化
