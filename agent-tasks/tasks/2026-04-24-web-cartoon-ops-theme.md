# 前端切换 Cartoon Ops 主题

**Task**: `web-cartoon-ops-theme`
**Status**: `推进中`
**Assigned Agent**: `codex`
**Collaborators**: `none`
**Created At**: `2026-04-24 17:21 +0800`
**Started At**: `2026-04-24 17:21 +0800`
**Completed At**: `2026-04-24 17:24 +0800`
**Condition**: `已完成并通过类型检查、构建与浏览器验收`

---

## Goal

将当前偏暗绿终端风格的前端主题调整为更轻、更亮、更卡通但仍适合运维控制台长期使用的 Cartoon Ops 风格。

## Scope

- 调整 Web 全局颜色 token、背景、侧栏、Hero、卡片、徽章和芯片样式。
- 同步调整 `CartoonCanvas` 配色，使卡通机器人与新主题一致。
- 保持现有页面结构、数据展示和业务逻辑不变。

## Out of Scope

- 不修改 core / cli / API。
- 不引入 UI 框架或新 npm 依赖。
- 不新增页面或改变导航信息架构。

## Files or Modules

- `packages/web/src/app/globals.css`
- `packages/web/src/components/CartoonCanvas.tsx`
- `packages/web/src/components/DashboardShell.tsx`

## Acceptance

- [x] Dashboard 呈现轻卡通运维台风格，不再是暗绿荧光终端风。
- [x] 页面文本、指标和 Runtime 卡片保持可读，不被 Canvas 装饰遮挡。
- [x] `pnpm --dir packages/web typecheck` 通过。
- [x] 浏览器打开 `http://localhost:8888/dashboard` 无明显布局破坏和控制台错误。

## Notes

- 本任务属于非破坏性视觉主题调整，跳过完整 OpenSpec proposal。

## Result

- 全局主题切换为浅色 Cartoon Ops：白色纸面、蓝色主高亮、青绿和暖黄点缀。
- Dashboard hero、侧栏、卡片、徽章、芯片和 Canvas 机器人已统一到新主题。
- 已通过类型检查、生产构建和 Browser Use 验收。

## Verification

- `pnpm --dir packages/web typecheck`
- `pnpm --dir packages/web build`
- Browser Use 访问 `http://localhost:8888/dashboard`

## Report

- `reports/codex/2026-04-24-web-cartoon-ops-theme.md`
