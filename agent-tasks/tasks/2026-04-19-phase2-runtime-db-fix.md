# 修复 Phase 2 Web API/Monitor 的 SQLite 运行时故障

**Task**: `phase2-runtime-db-fix`
**Status**: `完成`
**Assigned Agent**: `codex`
**Collaborators**: `none`
**Created At**: `2026-04-19 20:20 +0800`
**Started At**: `2026-04-19 20:20 +0800`
**Completed At**: `2026-04-20 02:12 +0800`
**Condition**: `已完成，Phase 2 Web 真数据 API 与 SSE 已恢复`

---

## Goal

修复第二阶段 Web 真实数据链路的运行时故障，使 `/api/sessions`、`/api/artifacts`、`/api/monitor/events`、`/api/monitor/stream` 恢复可用，并补最小验收入口。

## Scope

- 修复 `packages/core/src/db/database.ts` 的 SQLite 初始化逻辑
- 回归 `packages/web` 的真实数据 API 和 SSE 端点
- 补根级 `verify:phase2` 最小入口，覆盖当前验收阻塞项
- 同步更新任务状态与报告

## Out of Scope

- 不重做第二阶段所有历史任务文档
- 不扩展 Phase 3 能力

## Files or Modules

- `packages/core/src/db/database.ts`
- `packages/web/src/app/api/`
- `package.json`
- `scripts/`
- `agent-tasks/`

## Acceptance

- [x] `/api/sessions`、`/api/artifacts`、`/api/monitor/events`、`/api/monitor/stream` 返回正常
- [x] `pnpm smoke:web` 通过
- [x] `pnpm verify:phase2` 可执行并覆盖本次修复链路

## Notes

- 现象 / 缺陷：Phase 2 Web 真实数据接口在运行时统一报 500，根因落在 `RelayDatabase.create()`
- 正确期望行为：Web 层可正常打开 SQLite、读取真实数据并维持 SSE 连接
- 本次修复方式：只修数据库初始化与最小验收入口，不扩展无关模块

## Result

- `packages/core/src/db/database.ts` 已改为基于 `node:sqlite`
- `packages/web` SQLite 相关 API 已明确声明 `runtime = "nodejs"`
- `openclaw` 重复 `sessionId` 已在 adapter 层去重，`relay-hub sync` 全量执行恢复通过
- `monitor.ts` 已修复 `stopWatch()` 后晚到回调继续写库的竞态

## Verification

- `pnpm smoke:web http://127.0.0.1:8891`
- `pnpm exec tsx packages/cli/src/index.ts sync`
- `pnpm verify:phase2`

## Report

- `reports/codex/2026-04-20-phase2-closeout.md`
