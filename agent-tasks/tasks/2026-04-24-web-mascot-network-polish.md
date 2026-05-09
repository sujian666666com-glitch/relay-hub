# Runtime 吉祥物网络视觉返修

**Task**: `web-mascot-network-polish`
**Status**: `推进中`
**Assigned Agent**: `codex`
**Collaborators**: `none`
**Created At**: `2026-04-24 18:14 +0800`
**Started At**: `2026-04-24 18:14 +0800`
**Completed At**: `2026-04-24 18:16 +0800`
**Condition**: `已完成并通过类型检查、构建与浏览器验收`

---

## Goal

返修 Dashboard 右上角 Runtime 吉祥物网络，解决上一版过于拥挤、卡片感过重、点阵糊成一团的问题。

## Scope

- 将右上角 Canvas 收敛为中心 RH 节点 + 四个简洁圆形 mascot 徽章。
- 保留 Claude 小蟹、Codex 代码、OpenClaw 龙虾、Hermes 点阵翼的识别方向。
- 减少文字、边框和装饰线，提升整体精致度。

## Out of Scope

- 不修改 core / cli / API。
- 不新增图片资产或第三方依赖。
- 不改变 Dashboard 布局和数据展示。

## Files or Modules

- `packages/web/src/components/CartoonCanvas.tsx`
- `agent-tasks/`
- `tasks.md`

## Acceptance

- [x] 右上角 Canvas 比上一版更简洁，不再像四个拥挤小卡片。
- [x] Claude / Codex / OpenClaw / Hermes 仍可识别。
- [x] `pnpm --dir packages/web typecheck` 通过。
- [x] Browser Use 刷新 Dashboard 后无控制台 error/warn。

## Notes

- 本任务是视觉返修，不改业务逻辑。

## Result

- 已将 Runtime 吉祥物网络从四个小卡片返修为中心 RH + 四个圆形 mascot 徽章。
- 已减少文字、边框和装饰线噪音，保留四个 Runtime 的识别方向。
- 已通过类型检查、生产构建和 Browser Use 验收。

## Verification

- `pnpm --dir packages/web typecheck`
- `pnpm --dir packages/web build`
- Browser Use 访问 `http://localhost:8888/dashboard`

## Report

- `reports/codex/2026-04-24-web-mascot-network-polish.md`
