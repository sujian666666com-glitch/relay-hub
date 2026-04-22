# [L2/基础] 审批模型与状态扩展

**Task**: `phase4-approval-model`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

定义审批相关的类型模型，扩展 RelayStep 和 RelayJob 的状态以支持人工审批流程。

## Scope

- `RelayStep` 新增字段：
  - `requiresApproval: boolean` — 该步骤是否需要人工审批
  - `approvalId?: string` — 关联的审批记录 ID
- `RelayJobStatus` 新增状态：`'waiting_for_human'`
- 定义 `ApprovalRequest` 接口：
  - `approvalId: string`
  - `jobId: string`
  - `stepId: string`
  - `requestedAt: Date`
  - `resolvedAt?: Date`
  - `status: 'pending' | 'approved' | 'rejected' | 'edited'`
  - `requestReason: string` — 为什么需要审批
  - `reviewerNote?: string` — 审批人备注
  - `originalPacket: HandoffPacket` — 原始 packet 快照
  - `editedPacket?: HandoffPacket` — 编辑后的 packet（如有修改）
- 定义 `FeedbackPacket` 接口（驳回时生成）：
  - `fromApprovalId: string`
  - `reason: string`
  - `suggestions: string[]`
  - `rejectedFields: string[]` — 哪些字段被驳回
- `RelayTimelineEventType` 新增：`'approval_requested' | 'approval_approved' | 'approval_rejected' | 'approval_edited'`
- `CreateRelayJobInput` 中 step 定义支持 `requiresApproval` 标记

## Out of Scope

- SQLite 表（由 phase4-approval-schema 处理）
- 服务层逻辑

## Files or Modules

- `packages/core/src/models/relay.ts`
- `packages/core/src/models/approval.ts`（新建）
- `packages/core/src/models/index.ts`

## Acceptance

- [ ] ApprovalRequest / FeedbackPacket 类型定义完整
- [ ] RelayJobStatus 包含 waiting_for_human
- [ ] RelayStep 包含 requiresApproval
- [ ] timeline 事件类型已扩展
- [ ] `pnpm typecheck` 通过

## Notes

- 这是 Epic C 的基石任务

## Result

-

## Verification

- `pnpm typecheck`
- `pnpm build`

## Report

-
