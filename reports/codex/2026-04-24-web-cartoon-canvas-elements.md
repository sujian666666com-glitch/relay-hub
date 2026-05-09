# 前端增加卡通 Canvas 元素

**项目**: relay-hub
**模块**: `packages/web`
**日期**: `2026-04-24`
**Agent**: `codex`
**提交**: `chore(web): web-cartoon-canvas-elements 前端增加卡通 Canvas 元素`

---

## 概述

为 Dashboard hero 区域新增轻量卡通 Canvas 装饰层，包含机器人、任务气泡和轨道点，增强前端识别度。实现采用标准 Canvas 默认渲染，避免依赖实验性 HTML-in-Canvas API 导致普通浏览器不可用。

## 新增/变更文件

- `packages/web/src/components/CartoonCanvas.tsx`：新增客户端 Canvas 绘制组件。
- `packages/web/src/components/dashboard-page-content.tsx`：将卡通 Canvas 挂载到 Dashboard hero 区域。
- `packages/web/src/components/index.ts`：导出 `CartoonCanvas`。
- `packages/web/src/app/globals.css`：补充 Canvas 布局、响应式和叠层样式。
- `agent-tasks/tasks/2026-04-24-web-cartoon-canvas-elements.md`：任务详情。
- `agent-tasks/TASKS.md` / `agent-tasks/SCOREBOARD.md` / `tasks.md`：同步任务状态。

## 设计决策

- 不引入新依赖，使用浏览器原生 Canvas API。
- 不修改 API、core、cli 或数据模型，避免影响现有稳定功能。
- `html-in-canvas` 实验 API 需要 Chromium flag，当前实现采用标准 Canvas 作为稳定降级路径。

## 类型检查 / 测试

- `pnpm --dir packages/web typecheck`：通过。
- `pnpm --dir packages/web build`：通过，构建期间仅出现既有 `node:sqlite` ExperimentalWarning。
- Browser Use 打开 `http://localhost:8888/dashboard`：可见卡通 Canvas 元素，控制台 `error/warn` 为空。

## 风险与后续

- Canvas 为纯装饰层，已设置 `aria-hidden` 和 `pointer-events: none`，不参与交互。
- 后续若要使用真正的 HTML-in-Canvas `drawElementImage`，需要在支持实验 flag 的 Chromium 中单独做能力检测与降级。
