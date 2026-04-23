# [L2/基础] 定义失败类型分层与错误码体系

**Task**: `phase4-failure-classification`
**Status**: `完成`
**Assigned Agent**: `copilot`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: `2026-04-23 12:00 +0800`
**Completed At**: `2026-04-23 14:00 +0800`
**Condition**: `已完成并验证通过`

---

## Goal

定义统一的失败类型分层和错误码体系，让系统对每种失败有明确的分类和对应的处理策略。

## Scope

- 定义 `FailureType` 枚举及其语义：
  - `user_error` — 用户输入 / 参数错误，不应重试
  - `runtime_unavailable` — runtime 不可达 / 崩溃，可重试
  - `parse_failed` — 解析 adapter 返回数据失败，可有限重试
  - `timeout` — 步骤执行超时，可重试
  - `internal_error` — 系统内部错误，需人工介入
- 定义错误码格式：`RH-{CATEGORY}-{NUMBER}`（如 `RH-TIMEOUT-001`）
- 定义每种 FailureType 的默认处理策略（可重试 / 需人工 / 自动跳过）
- 定义 `RelayError` 类，包含 failureType + errorCode + message + retryable 标记
- 在 RelayService 中的失败路径使用 RelayError

## Out of Scope

- retry 引擎实现（由 phase4-retry-engine 处理）
- UI 错误展示

## Files or Modules

- `packages/core/src/models/errors.ts`（新建）
- `packages/core/src/models/index.ts`
- `packages/core/src/services/relay.service.ts`（失败路径改用 RelayError）

## Acceptance

- [ ] FailureType 和错误码体系定义完整
- [ ] RelayError 类可正确序列化/反序列化
- [ ] 每种 FailureType 有默认处理策略
- [ ] `pnpm typecheck` 通过

## Notes

- 依赖 `phase4-relay-model-extend`
- 错误码体系应简洁实用，不过度设计

## Result

- 新增 `packages/core/src/models/errors.ts`：`FAILURE_STRATEGIES`、`isValidErrorCode`、`RelayError`、`ERROR_CODES`。
- `RelayError.toJSON/fromJSON` 对称序列化，错误码格式 `RH-CATEGORY-NUMBER`。
- `models/index.ts` 导出。

## Verification

- `pnpm typecheck` ✅
- `pnpm build` ✅
- `npx tsx --test packages/core/src/models/errors.test.ts` ✅ 5/5

## Report

- [reports/Copilot/2026-04-23-phase4-failure-classification.md](/Users/ik/Desktop/team/reports/Copilot/2026-04-23-phase4-failure-classification.md)
