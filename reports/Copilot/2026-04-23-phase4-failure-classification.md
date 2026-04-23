# Phase 4 — failure-classification 实施报告

**项目**: relay-hub
**模块**: `packages/core/src/models/errors.ts`
**日期**: 2026-04-23
**Agent**: Copilot (Claude Opus 4.7)
**提交**: `feat(core): RelayError + FAILURE_STRATEGIES + 错误码体系`

---

## 概述

为 Phase 4 可恢复执行 / 可观测性 / 可审批共用一份失败分类与错误码体系，让任何"失败"都能映射到固定的 `FailureType` + 可定位的 `RH-CATEGORY-NUMBER` 错误码 + 默认处理策略。

## 新增 / 变更文件

- `packages/core/src/models/errors.ts`（新建）
  - `FAILURE_STRATEGIES`：`Record<FailureType, { retryable, requiresHuman, defaultMaxRetries }>`，覆盖 5 种失败类型。
  - `isValidErrorCode(code)` + 错误码正则 `^RH-[A-Z_]+-[0-9]{3,}$`。
  - `RelayError` 类：构造时校验 FailureType 与错误码，`retryable` 默认从策略推导但允许覆盖，`toJSON` / `fromJSON` 对称序列化。
  - `ERROR_CODES` 常量集合：`USER_INVALID_*` / `RUNTIME_*` / `PARSE_*` / `TIMEOUT_*` / `INTERNAL_*` 共 10 个常用码。
- `packages/core/src/models/index.ts`：导出 `./errors`。
- `packages/core/src/models/errors.test.ts`（新建）：5 个用例覆盖策略表、错误码格式、retryable 推导、JSON 对称、非法构造。

## 设计决策

- **不强制 RelayService 立即替换错误**：当前服务层仍抛 `Error`；`RelayError` 是给 retry/audit/Web 链路准备的语义化失败容器，由 `phase4-retry-engine` / `phase4-trace-instrument` 等任务在改造路径时切换。这样保持本任务粒度可控、不引入大面积改动。
- **错误码中段允许下划线**：`RH-USER-001` / `RH-INTERNAL-002`，便于未来加入 `RH-RUNTIME_HEALTH-001` 等子分类。
- **`cause` 字段保留 `unknown`，序列化时收敛为字符串**：避免 `Error` 嵌套导致 JSON 循环或丢失 stack。
- **不引入 enum**：保持与 Phase 2/3 一致的 `as const` + 联合类型风格，零运行时开销。

## 类型检查 / 测试

- `pnpm typecheck` ✅
- `pnpm build` ✅
- `npx tsx --test packages/core/src/models/errors.test.ts` ✅ 5/5

## 风险与后续

- 服务层失败路径仍是裸 `Error`：`phase4-retry-engine` / `phase4-resume-replay` / `phase4-timeout-cancel` 接入时再切到 `RelayError` 并写入 relay_steps 的 `failure_type` / `error_code` / `error_message` 列。
- 错误码空间是手工维护的常量集合，量大后可拆 `errors/codes/*.ts`。
