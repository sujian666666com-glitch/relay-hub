# Web 控制台视觉美化

**Task**: `web-ui-polish`
**Status**: `完成`
**Assigned Agent**: `codex`
**Collaborators**: `none`
**Created At**: `2026-04-24 09:23 +0800`
**Started At**: `2026-04-24 09:23 +0800`
**Completed At**: `2026-04-24 09:40 +0800`
**Condition**: `已完成并通过类型检查、构建与浏览器验收`

---

## Goal

在不改动业务数据流、API 和 core 领域模型的前提下，对 Relay Hub Web 控制台做一轮小范围视觉美化，让 Dashboard、导航、卡片、表格和基础页面层级更适合作为本地 AI 控制台使用。

## Scope

- 优化 `packages/web` 的全局视觉变量、背景、导航、卡片、表格与响应式布局。
- 优化 Dashboard 首屏信息组织，保留现有 runtime 数据来源和状态判定逻辑。
- 使用本地浏览器打开 Web 页面做可视化验收。

## Out of Scope

- 不修改 `packages/core` 领域模型、adapter 或 SQLite 读写逻辑。
- 不新增包依赖，不引入 UI 框架。
- 不把 Analytics mock 数据改成真实数据。

## Files or Modules

- `packages/web/src/app/globals.css`
- `packages/web/src/components/nav.tsx`
- `packages/web/src/components/dashboard-page-content.tsx`
- `packages/web/src/components/status-badge.tsx`
- `agent-tasks/`
- `reports/codex/`

## Acceptance

- [x] Web 控制台保持可构建、可类型检查。
- [x] Dashboard、导航、卡片和表格具备更清晰的视觉层级与响应式表现。
- [x] 使用浏览器打开本地 Web 页面，无明显布局错位或首屏空白。
- [x] 任务总表、任务详情、排行榜与实施报告同步回填。

## Notes

- 当前 `packages/web/next-env.d.ts` 已存在本地脏改动，本任务不主动回退该文件。
- 本次为非破坏性 UI polish，不进入 OpenSpec 完整 proposal。

## Result

- 重做 Web 全局视觉变量、背景纹理、导航、卡片、表格、Badge 与响应式布局。
- Dashboard 新增 runtime 概览区，Runtime 卡片改为更清晰的状态、版本、路径、能力和来源结构。
- 同步优化 `RuntimeCard` / `RuntimeGrid` 的复用展示样式。
- 保留 `packages/web/next-env.d.ts` 任务开始前已有的 `.next-dev` 本地脏改动，不纳入本任务逻辑。

## Verification

- `pnpm --dir packages/web typecheck`
- `CI=1 NEXT_TELEMETRY_DISABLED=1 pnpm --dir packages/web build`
- `browser-use: http://localhost:8888/dashboard`
- `browser-use: /sessions /artifacts /relay /monitor /analytics 页面无 error/warn`

## Report

- `reports/codex/2026-04-24-web-ui-polish.md`
