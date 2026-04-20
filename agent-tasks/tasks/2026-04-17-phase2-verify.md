# Phase 2 验收脚本与 README 更新

**Task**: `phase2-verify`
**Status**: `完成`
**Assigned Agent**: `codex`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: `2026-04-20 01:30 +0800`
**Completed At**: `2026-04-20 02:12 +0800`
**Condition**: `已完成，verify:phase2 与文档更新已收口`

---

## Goal

提供 `pnpm verify:phase2` 一键验收与文档更新，证明 Phase 2 目标达成。

## Scope

- 新增 `scripts/verify-phase2.mjs`：
  1. 运行 `relay-hub sync`，记录首轮统计
  2. 查 SQLite：`sessions`、`artifacts` 来自 ≥ 2 个 runtime
  3. 再跑 `sync`，二轮处理量 ≪ 首轮（证明增量）
  4. HEAD `/sessions` / `/artifacts` / `/monitor` 均 200
  5. `GET /api/monitor/stream` 至少收到 1 次心跳
- 根 `package.json` 新增脚本 `verify:phase2`
- `README.md`：更新第二阶段现状与 Phase 2 启动说明
- `tasks.md`：勾掉第二阶段章节

## Out of Scope

- 不替代 `smoke:web`

## Files or Modules

- `scripts/verify-phase2.mjs`
- `package.json`
- `README.md`
- `tasks.md`

## Acceptance

- [x] `pnpm verify:phase2` 一键通过
- [x] README / tasks.md 更新
- [x] Epic `phase2-acceptance` 下的所有子目标全部验证

## Notes

- 层级: L6（收官）
- 依赖：L5 全部完成
- Epic: `phase2-acceptance`

## Result

- 新增 `scripts/verify-phase2.mjs`，覆盖两轮 `sync`、SQLite 覆盖、Web smoke 与 SSE 首包校验
- 根 `package.json` 已暴露 `verify:phase2`
- `README.md` 和 `tasks.md` 已更新为第二阶段收口状态

## Verification

- `pnpm verify:phase2`

## Report

- `reports/codex/2026-04-20-phase2-closeout.md`
