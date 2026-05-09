# Runtime 吉祥物网络视觉返修

**项目**: relay-hub
**模块**: `packages/web`
**日期**: `2026-04-24`
**Agent**: `codex`
**提交**: `chore(web): web-mascot-network-polish 返修 Runtime 吉祥物网络`

---

## 概述

针对上一版 Runtime 吉祥物网络过于拥挤、卡片感过重的问题，返修为更简洁的中心 RH + 四个圆形 mascot 徽章网络。

## 新增/变更文件

- `packages/web/src/components/CartoonCanvas.tsx`：重绘 Canvas 为轻量徽章网络，减少文字、边框和装饰噪音。
- `agent-tasks/tasks/2026-04-24-web-mascot-network-polish.md`：任务详情。
- `agent-tasks/TASKS.md` / `agent-tasks/SCOREBOARD.md` / `tasks.md`：同步任务状态。

## 设计决策

- 去掉四个大卡片，改成圆形节点，避免右上角视觉过重。
- 保留 Claude 小蟹、Codex 代码、OpenClaw 龙虾、Hermes 点阵翼的识别方向。
- 继续使用标准 Canvas API，不引入图片资产或新依赖。

## 类型检查 / 测试

- `pnpm --dir packages/web typecheck`：通过。
- `pnpm --dir packages/web build`：通过，构建期间仅出现既有 `node:sqlite` ExperimentalWarning。
- Browser Use 刷新 `http://localhost:8888/dashboard`：右上角 Canvas 正常渲染，控制台 `error/warn` 为空。

## 风险与后续

- 当前是更收敛的视觉返修版；如用户仍不满意，建议下一步直接改为更抽象的品牌徽章网络，减少拟物吉祥物。
