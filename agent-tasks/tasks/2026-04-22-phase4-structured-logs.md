# [L2/核心] 结构化日志层

**Task**: `phase4-structured-logs`
**Status**: `完成`
**Assigned Agent**: `copilot`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: `2026-04-23 12:00 +0800`
**Completed At**: `2026-04-23 14:00 +0800`
**Condition**: `已完成并验证通过`

---

## Goal

将系统日志从字符串堆叠升级为结构化 JSON 格式，支持 trace_id 关联，让日志可查询、可过滤、可分析。

## Scope

- 定义 `StructuredLogEntry` 接口：
  - `timestamp: string` (ISO 8601)
  - `level: 'debug' | 'info' | 'warn' | 'error'`
  - `message: string`
  - `traceId?: string`
  - `spanId?: string`
  - `jobId?: string`
  - `stepId?: string`
  - `runtime?: RuntimeId`
  - `operation?: string`
  - `result?: 'success' | 'failure'`
  - `errorCode?: string`
  - `durationMs?: number`
  - `metadata?: Record<string, unknown>`
- 实现 `Logger` 类：
  - `Logger.create(context: { service: string; traceId?: string })` — 创建带上下文的 logger
  - `.info(message, data?) / .warn() / .error() / .debug()`
  - 每条日志自动注入 traceId / spanId（如有）
  - 输出目标：stderr（JSON 格式，一行一条）
  - 可选：同时写入 SQLite logs 表
- 在 RelayService / Indexer / Monitor 中替换 console.log 为 Logger

## Out of Scope

- 日志轮转 / 归档
- 外部日志系统对接（ELK / Loki）

## Files or Modules

- `packages/core/src/utils/logger.ts`（新建）
- `packages/core/src/services/relay.service.ts`
- `packages/core/src/collectors/indexer.ts`
- `packages/core/src/collectors/monitor.ts`

## Acceptance

- [ ] 日志输出为 JSON 格式
- [ ] 每条日志包含 timestamp + level + message
- [ ] traceId 可自动注入
- [ ] Logger 可在多模块中使用
- [ ] `pnpm typecheck` 通过

## Notes

- 依赖 `phase4-trace-model`
- 保持简洁，不引入第三方日志库

## Result

- 新增 `packages/core/src/utils/logger.ts`：`Logger.create / .child / .info|warn|error|debug`、`setLogSink` / `setLogLevel`。
- `monitor.ts` 唯一 `console.error` 已替换为 `monitorLogger.error` 并携带 `runtime` / `operation` / `result` / `metadata`。
- `core/src/index.ts` 导出 `./utils/logger`。

## Verification

- `pnpm typecheck` ✅
- `pnpm build` ✅
- `npx tsx --test packages/core/src/utils/logger.test.ts` ✅ 4/4

## Report

- [reports/Copilot/2026-04-23-phase4-structured-logs.md](/Users/ik/Desktop/team/reports/Copilot/2026-04-23-phase4-structured-logs.md)
