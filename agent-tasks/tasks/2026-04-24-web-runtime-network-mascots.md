# Runtime 吉祥物网络改造

**Task**: `web-runtime-network-mascots`
**Status**: `推进中`
**Assigned Agent**: `codex`
**Collaborators**: `none`
**Created At**: `2026-04-24 18:04 +0800`
**Started At**: `2026-04-24 18:04 +0800`
**Completed At**: `2026-04-24 18:07 +0800`
**Condition**: `已完成并通过类型检查、构建与浏览器验收`

---

## Goal

将 Dashboard 右上角 Canvas 从单机器人装饰改为 Relay Hub 中心节点连接 Claude、Codex、OpenClaw、Hermes 四个 Runtime 吉祥物的网络图。

## Scope

- 重写 `CartoonCanvas` 绘制内容。
- Claude 使用原创橙色小蟹风格，不复刻官方素材。
- OpenClaw 明确绘制为卡通龙虾。
- Hermes 按用户给图创作黄橙点阵飞翼/信使符号。
- 保持 Canvas 装饰不影响页面交互。

## Out of Scope

- 不修改 core / cli / API。
- 不引入图片资产或第三方依赖。
- 不改变 Dashboard 数据结构和页面信息架构。

## Files or Modules

- `packages/web/src/components/CartoonCanvas.tsx`
- `agent-tasks/`
- `tasks.md`

## Acceptance

- [x] 右上角 Canvas 显示中心 Relay Hub + 四个 Runtime 吉祥物。
- [x] OpenClaw 是卡通龙虾，Hermes 是黄橙点阵飞翼符号。
- [x] Claude 是原创橙色小蟹风格但不复刻官方图。
- [x] `pnpm --dir packages/web typecheck` 和 `pnpm --dir packages/web build` 通过。
- [x] Browser Use 刷新 Dashboard 后无控制台 error/warn。

## Notes

- 本任务只做前端 Canvas 视觉改造。

## Result

- 已将 Canvas 改为 Runtime 吉祥物网络图：中心 Relay Hub，四周连接 Claude、Codex、OpenClaw、Hermes。
- Claude 为原创橙色小蟹，OpenClaw 为卡通龙虾，Hermes 为黄橙点阵飞翼符号。
- 已通过类型检查、生产构建和 Browser Use 验收。

## Verification

- `pnpm --dir packages/web typecheck`
- `pnpm --dir packages/web build`
- Browser Use 访问 `http://localhost:8888/dashboard`

## Report

- `reports/codex/2026-04-24-web-runtime-network-mascots.md`
