# [L2/Web] Trace 查询 API 与 Web 视图

**Task**: `phase4-trace-api-page`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

提供 Trace 查询 API 和 Web 可视化页面，让用户可以按 trace_id 查看完整调用链，理解每次操作的执行路径和耗时。

## Scope

- **API 端点**：
  - `GET /api/traces` — 列出最近的 traces，支持过滤：
    - `?service=relay-service` — 按服务过滤
    - `?status=error` — 按状态过滤
    - `?jobId=xxx` — 按关联 job 过滤
    - `?from=&to=` — 时间范围
    - `?limit=20` — 分页
  - `GET /api/traces/[traceId]` — 获取 trace 详情 + 所有 spans
- **Web 页面**：
  - `/traces` — Trace 列表页
    - 搜索栏 + 过滤器（service / status / time range）
    - 列表展示：operation、service、status、duration、time
  - `/traces/[traceId]` — Trace 详情页
    - 瀑布图（waterfall）展示 span 层级与时序
    - 每个 span 可展开查看 attributes 和 events
    - 显示总耗时和关键路径
- 导航栏新增 Traces 入口

## Out of Scope

- 实时 trace 推送（SSE）
- trace 对比功能

## Files or Modules

- `packages/web/src/app/api/traces/route.ts`（新建）
- `packages/web/src/app/api/traces/[traceId]/route.ts`（新建）
- `packages/web/src/app/traces/page.tsx`（新建）
- `packages/web/src/components/trace-waterfall.tsx`（新建）
- `packages/web/src/app/layout.tsx`（导航栏更新）

## Acceptance

- [ ] `/api/traces` 返回真实 trace 列表
- [ ] `/api/traces/[traceId]` 返回 spans 层级数据
- [ ] Web 列表页可搜索、过滤
- [ ] Web 详情页展示瀑布图
- [ ] 导航栏有 Traces 入口
- [ ] `pnpm typecheck` 通过
- [ ] `pnpm build` 通过

## Notes

- 依赖 `phase4-trace-storage` + `phase4-trace-instrument`
- 瀑布图用纯 CSS/HTML 实现，不引入第三方图表库

## Result

-

## Verification

- `pnpm typecheck`
- `pnpm build`
- 浏览器访问 /traces 页面

## Report

-
