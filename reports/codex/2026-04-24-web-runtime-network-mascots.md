# Runtime 吉祥物网络改造

**项目**: relay-hub
**模块**: `packages/web`
**日期**: `2026-04-24`
**Agent**: `codex`
**提交**: `chore(web): web-runtime-network-mascots 改造 Runtime 吉祥物网络`

---

## 概述

将 Dashboard 右上角 Canvas 从单机器人装饰改为 Relay Hub 中心节点连接四个 Runtime 吉祥物的网络图，更直观表达 Relay Hub 对 Claude、Codex、OpenClaw、Hermes 的统一连接与调度。

## 新增/变更文件

- `packages/web/src/components/CartoonCanvas.tsx`：重写 Canvas 绘制逻辑，新增中心 Relay Hub 和四个 Runtime 吉祥物。
- `agent-tasks/tasks/2026-04-24-web-runtime-network-mascots.md`：任务详情。
- `agent-tasks/TASKS.md` / `agent-tasks/SCOREBOARD.md` / `tasks.md`：同步任务状态。

## 设计决策

- Claude 采用原创橙色小蟹风格，不使用或复刻官方素材。
- OpenClaw 按用户确认的卡通龙虾方向绘制。
- Hermes 按用户提供图片创作黄橙点阵飞翼/信使符号。
- 保持标准 Canvas API、`aria-hidden` 和 `pointer-events: none`，不影响页面交互。

## 类型检查 / 测试

- `pnpm --dir packages/web typecheck`：通过。
- `pnpm --dir packages/web build`：通过，构建期间仅出现既有 `node:sqlite` ExperimentalWarning。
- Browser Use 刷新 `http://localhost:8888/dashboard`：Canvas 完整显示中心 Relay Hub + 四个 Runtime 吉祥物，控制台 `error/warn` 为空。

## 风险与后续

- 吉祥物为 Canvas 装饰，不参与交互与无障碍语义。
- 后续如需更高保真品牌资产，应使用明确授权的官方素材或品牌包。
