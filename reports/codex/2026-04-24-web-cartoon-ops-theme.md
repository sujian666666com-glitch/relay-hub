# 前端切换 Cartoon Ops 主题

**项目**: relay-hub
**模块**: `packages/web`
**日期**: `2026-04-24`
**Agent**: `codex`
**提交**: `chore(web): web-cartoon-ops-theme 切换轻卡通运维台主题`

---

## 概述

按用户选择的第 5 套方向，将前端从暗绿荧光终端风调整为轻卡通运维台风格。新主题采用浅色纸面、蓝色主高亮、青绿和暖黄点缀，并保留 Dashboard 的卡通机器人装饰。

## 新增/变更文件

- `packages/web/src/app/globals.css`：重设全局主题 token、背景、侧栏、Hero、卡片、徽章与芯片样式。
- `packages/web/src/components/CartoonCanvas.tsx`：同步 Canvas 机器人和任务气泡配色，并微调构图避免右侧裁切。
- `packages/web/src/components/DashboardShell.tsx`：移除旧深色 inline 背景，改用 CSS token。
- `agent-tasks/tasks/2026-04-24-web-cartoon-ops-theme.md`：任务详情。
- `agent-tasks/TASKS.md` / `agent-tasks/SCOREBOARD.md` / `tasks.md`：同步任务状态。

## 设计决策

- 采用浅色 Cartoon Ops，而不是继续堆叠深色霓虹，降低“复古终端”观感。
- 保持卡片圆角为现有 8px，避免过度玩具化。
- 不改业务数据结构、API 或页面信息架构，仅调整视觉主题。

## 类型检查 / 测试

- `pnpm --dir packages/web typecheck`：通过。
- `pnpm --dir packages/web build`：通过，构建期间仅出现既有 `node:sqlite` ExperimentalWarning。
- Browser Use 打开 `http://localhost:8888/dashboard`：主题渲染正常，Canvas 机器人不裁切，控制台 `error/warn` 为空。

## 风险与后续

- 当前仅完成 Dashboard 可见范围的主题基础面，其他页面共享全局 token 后会获得同一方向，但仍可按页面逐步微调。
- `agent-tasks/TASKS.md` 尾部存在历史冲突标记文本残留，本任务未扩大范围清理。
