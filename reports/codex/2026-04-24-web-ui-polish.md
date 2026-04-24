# Web 控制台视觉美化

**项目**: relay-hub
**模块**: `packages/web`
**日期**: `2026-04-24`
**Agent**: `Codex`
**提交**: `chore(web): web-ui-polish 控制台视觉美化`

---

## 概述

本次在不改动 API、core 模型和数据读取逻辑的前提下，对 Relay Hub Web 控制台做了一轮视觉美化。重点提升 Dashboard 首屏、侧边导航、Runtime 卡片、Badge、表格和移动端布局密度。

## 新增/变更文件

- `packages/web/src/app/globals.css`：重做主题变量、背景、导航、卡片、表格、Badge、Dashboard 和响应式样式。
- `packages/web/src/components/nav.tsx`：增加品牌标识结构和导航链接容器。
- `packages/web/src/components/dashboard-page-content.tsx`：增加 Dashboard 概览指标区，重排 Runtime 卡片信息结构。
- `packages/web/src/components/RuntimeCard.tsx`：复用新的 Runtime 卡片视觉系统。
- `packages/web/src/components/RuntimeGrid.tsx`：改用统一 `runtime-grid` 布局类。
- `agent-tasks/`：登记并回填本次任务状态。

## 设计决策

- 采用偏工业控制台风格的深色底、石灰绿、青色和暖黄组合，避免继续沿用单一蓝紫调。
- 保留纯 CSS 和现有 React/Next.js 结构，不新增依赖，不引入 UI 框架。
- Dashboard 只重组已有 runtime 数据，不改变状态判断、版本回退、路径显示和来源可用性语义。
- 移动端保留顶部横向导航，Dashboard 概览卡保持两列，减少首屏纵向滚动压力。

## 类型检查 / 测试

- `pnpm --dir packages/web typecheck`：通过。
- `CI=1 NEXT_TELEMETRY_DISABLED=1 pnpm --dir packages/web build`：通过；仍出现项目既有 Node SQLite ExperimentalWarning。
- `browser-use` 打开 `http://localhost:8888/dashboard`：Dashboard 首屏渲染正常，无前端 error/warn。
- `browser-use` 检查 `/sessions`、`/artifacts`、`/relay`、`/monitor`、`/analytics`：页面可访问，无前端 error/warn。

## 风险与后续

- 本次主要提升视觉层级，未触碰数据查询和写入路径，业务风险较低。
- `packages/web/next-env.d.ts` 在任务开始前已有 `.next-dev` 本地脏改动；构建会临时改成 `.next-prod`，本次已恢复为开始时状态，未作为本任务内容处理。
- 后续若要继续精修，可单独给 Sessions、Artifacts、Relay 增加更适合宽屏的筛选栏和密度控制。
