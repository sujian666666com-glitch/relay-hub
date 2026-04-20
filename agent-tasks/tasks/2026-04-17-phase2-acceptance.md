# 第二阶段验收脚本与 smoke

**Task**: `phase2-acceptance`
**Status**: `完成`
**Assigned Agent**: `codex`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:00 +0800`
**Started At**: `2026-04-20 01:30 +0800`
**Completed At**: `2026-04-20 02:12 +0800`
**Condition**: `已完成，verify:phase2 已落地并通过`

---

## Goal

提供第二阶段的自动化验收，证明目标达成：跨工具最近会话、统一资产、在线/离线变化、增量索引。

## Scope

- 新增 `scripts/verify-phase2.mjs`：
  - 1) 运行 `relay-hub sync` 跑一次索引
  - 2) 查询 SQLite 检查 `sessions`、`artifacts` 均有来自 ≥ 2 个 runtime 的记录
  - 3) 再跑一次 `sync`，检查处理条数 ≪ 首轮（证明增量）
  - 4) 启动 `pnpm dev:web` 并 HEAD `/sessions` `/artifacts` `/monitor` 都 200
  - 5) HEAD `/api/monitor/stream` 收到至少 1 次心跳
- 在根 `package.json` 暴露 `pnpm verify:phase2`
- 更新 `README.md` 与 `tasks.md` 第二阶段章节：勾掉已完成目标

## Out of Scope

- 不替代 `smoke:web`（两者并存）

## Files or Modules

- `scripts/verify-phase2.mjs`
- `package.json`
- `README.md`
- `tasks.md`

## Acceptance

- [x] `pnpm verify:phase2` 单命令可跑通
- [x] 输出含：会话条数、资产条数、增量对比、页面状态码、SSE 心跳
- [x] README / tasks.md 第二阶段部分更新

## Notes

- 依赖：前面 9 个 Phase 2 任务全部完成
- 这是收官任务

## Result

- 新增 `scripts/verify-phase2.mjs`
- 根 `package.json` 新增 `pnpm verify:phase2`
- 验收脚本会执行两轮 `relay-hub sync`、读取 SQLite 统计、启动临时 Web 实例做 smoke，并校验 `/api/monitor/stream` SSE 首包
- `README.md` 和 `tasks.md` 第二阶段章节已同步更新为完成状态

## Verification

- `pnpm verify:phase2`

## Report

- `reports/codex/2026-04-20-phase2-closeout.md`
