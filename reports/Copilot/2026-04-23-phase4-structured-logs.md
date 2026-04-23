# Phase 4 — structured-logs 实施报告

**项目**: relay-hub
**模块**: `packages/core/src/utils/logger.ts`
**日期**: 2026-04-23
**Agent**: Copilot (Claude Opus 4.7)
**提交**: `feat(core): 结构化 Logger 与 trace 上下文注入`

---

## 概述

把系统日志从字符串堆叠升级为结构化 JSON：定义 `StructuredLogEntry` 与 `Logger`，每条日志一行 JSON 写到 stderr，自动注入 `service` / `traceId` / `spanId` / `jobId` / `stepId` / `runtime` 等上下文。

## 新增 / 变更文件

- `packages/core/src/utils/logger.ts`（新建）
  - `StructuredLogEntry`：`timestamp` / `level` / `message` / `service` + 全套可选追踪/业务字段。
  - `Logger.create({ service, traceId?, spanId?, jobId?, stepId?, runtime? })`、`logger.child(extra)` 合并上下文。
  - `info / warn / error / debug` 四个方法，按 `setLogLevel` 过滤；`RELAY_HUB_LOG_LEVEL` 环境变量控制默认级别。
  - `setLogSink(sink)` / `resetLogSink()` 用于测试与未来落 SQLite。
- `packages/core/src/index.ts`：导出 `./utils/logger`。
- `packages/core/src/collectors/monitor.ts`：把唯一一处 `console.error("Failed to write status_change event ...")` 替换为 `monitorLogger.error(..., { runtime, operation, result, metadata })`。
- `packages/core/src/utils/logger.test.ts`（新建）：4 个用例覆盖默认字段、上下文注入、`child` 不污染父、`setLogLevel` 过滤。

## 设计决策

- **不引第三方日志库**：`pino` / `winston` 都会带依赖；本项目目前只需要 JSON-line 输出 + 上下文继承，自实现 ~100 行足够。
- **写 stderr 而非 stdout**：CLI / Web Server 可能在 stdout 输出业务结果（如 SSE 事件），日志走 stderr 不污染。
- **`setLogSink` 留作测试钩子 + 未来 SQLite 落库扩展**：当前不写 logs 表（避免无 schema 又承担存储职责），后续如需落库只需替换 sink，无需改业务调用。
- **已有调用面收敛**：grep `console.(log|warn|error|info|debug)` 在 services/collectors 只剩 monitor 一处，本任务一并替换；CLI 与 Web 包暂不动，由后续 `phase4-trace-instrument` 推进。

## 类型检查 / 测试

- `pnpm typecheck` ✅
- `pnpm build` ✅
- `npx tsx --test packages/core/src/utils/logger.test.ts` ✅ 4/4

## 风险与后续

- 日志暂未落 SQLite：等 `phase4-trace-instrument` 引入 trace 时一并决定是否需要 `logs` 表（也可继续保持 stderr-only + 外部 collector）。
- CLI / Web 包内的 console 调用未替换：本任务只动 core；UI 层日志的统一治理在后续任务。
