# Phase 4 — approval-model 实施报告

**项目**: relay-hub
**模块**: `packages/core/src/models/approval.ts`、`packages/core/src/models/relay.ts`、`packages/core/src/services/relay.service.ts`
**日期**: 2026-04-23
**Agent**: Copilot (Claude Opus 4.7)
**提交**: `feat(core): 新增审批模型与 RelayJob/Step 审批状态扩展`

---

## 概述

为 Phase 4「人工审批与中断恢复」奠基：新增 `ApprovalRequest` / `FeedbackPacket` 类型，扩展 `RelayJobStatus`（`waiting_for_human`）与 `RelayStep`（`requiresApproval` / `approvalId`），并在 `CreateRelayJobInput` 增补 `stepRequiresApproval?: boolean[]` 入参，为后续审批服务、CLI、Web 队列预留契约。

## 新增 / 变更文件

- `packages/core/src/models/approval.ts`（新建）
  - `APPROVAL_STATUSES = ["pending", "approved", "rejected", "edited"]` + `ApprovalStatus`。
  - `ApprovalRequest`：`approvalId` / `jobId` / `stepId` / `requestedAt` / `resolvedAt?` / `status` / `requestReason` / `reviewerNote?` / `originalPacket` / `editedPacket?`。
  - `FeedbackPacket`：`fromApprovalId` / `reason` / `suggestions` / `rejectedFields`。
- `packages/core/src/models/relay.ts`（与 relay-model-extend 协同）
  - `RELAY_JOB_STATUSES` 含 `waiting_for_human`。
  - `RELAY_TIMELINE_EVENT_TYPES` 含 4 个 `approval_*` 事件。
  - `RelayStep` 含 `requiresApproval?` / `approvalId?`。
- `packages/core/src/services/relay.service.ts`
  - `CreateRelayJobInput` 增加 `stepRequiresApproval?: boolean[]`（与 `route` 同长度的可选并行数组），不修改服务层逻辑。
- `packages/core/src/models/index.ts`：导出 `./approval`。
- `packages/core/src/models/contracts.test.ts`：新增 `ApprovalRequest` / `FeedbackPacket` 契约用例。
- `packages/web/src/components/status-badge.tsx` + `packages/web/src/i18n/translations.ts`
  - 同步补齐 `waiting_for_human` 等新状态的 badge class 与中英文文案。

## 设计决策

- **`ApprovalRequest.originalPacket` 内嵌完整 `HandoffPacket` 快照**：审批是异步过程，原始 packet 必须固化，避免 reviewer 看到的内容因 step 后续推进被篡改。
- **`editedPacket` 与 `originalPacket` 并存**：`edited` 状态支持「审批人改写后放行」，下游消费方按 `editedPacket ?? originalPacket` 取最终 packet。
- **`FeedbackPacket` 独立结构**：驳回反馈作为下一步参考，不污染 `HandoffPacket` 主结构；`rejectedFields` 显式列出被驳回字段，便于上游 UI 高亮。
- **`CreateRelayJobInput` 用并行数组扩展**：保持现有 `route` / `stepOutputs` 风格一致，避免引入 step 对象级字段而触发更大的接口重构（后者交由后续 service 层任务）。

## 类型检查 / 测试

- `pnpm typecheck` ✅
- `pnpm build` ✅
- `npx tsx --test packages/core/src/models/contracts.test.ts` ✅ 10/10 通过（含 `ApprovalRequest` 与 `FeedbackPacket` 契约 + `APPROVAL_STATUSES` 枚举校验）。

## 风险与后续

- 持久化未落地：`approval_requests` 表与生命周期事件由 `phase4-approval-schema` / `phase4-approval-service` 完成。
- `CreateRelayJobInput.stepRequiresApproval` 当前未被服务层消费；待 `phase4-approval-service` 接入审批引擎时启用。
- 审批触发条件（哪些 step 自动 `requiresApproval`、人工标注路径）尚未规范化，需在 `phase4-approval-service` 任务里给出策略钩子。
