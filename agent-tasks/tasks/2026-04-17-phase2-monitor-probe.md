# Monitor: probe() 一次性进程探测

**Task**: `phase2-monitor-probe`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

在 `collectors/monitor.ts` 实现单次进程探测：`probe(runtimeId)` 返回 `{status, pid?, startedAt?, cpu?, mem?}`。

## Scope

- 新增 `packages/core/src/collectors/monitor.ts`
- 每个 adapter 补 `getProcessSignature()`（exec 名或启动参数特征）
- `probe()` 内部用 `ps` 或 node `process` API 匹配签名
- 文件态 + 进程态融合：进程存在 → `running`；进程不存在但安装完整 → `idle`；进程不存在且无安装痕迹 → `stopped`；进程存在但签名异常 → `degraded`
- macOS 优先，Linux 可运行，Windows 兜底返回文件态

## Out of Scope

- 不做定时轮询（由 `phase2-monitor-watch` 负责）
- 不做 SSE

## Files or Modules

- `packages/core/src/collectors/monitor.ts`
- `packages/core/src/adapters/*.ts`（补 `getProcessSignature`）

## Acceptance

- [ ] `probe('claude')` / `probe('codex')` 能返回真实状态
- [ ] `pnpm --filter @relay-hub/core test` 通过

## Notes

- 层级: L4
- 依赖：`phase2-sqlite-schema`（events 表）
- Epic: `phase2-process-monitor`

## Result

- <待完成后填写>

## Verification

- 手动启停 runtime，比对 `probe()` 结果

## Report

- `<report-path>`
