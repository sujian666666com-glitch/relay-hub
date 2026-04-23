# [L2/基础] 审批模型与状态扩展

**Task**: `phase4-approval-model`
**Status**: `完成`
**Assigned Agent**: `copilot`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: `2026-04-23 10:00 +0800`
**Completed At**: `2026-04-23 11:30 +0800`
**Condition**: `已完成并验证通过`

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

- 新增 `packages/core/src/models/approval.ts`：`APPROVAL_STATUSES` / `ApprovalStatus` / `ApprovalRequest` / `FeedbackPacket`。
- `RelayJobStatus` 含 `waiting_for_human`；`RELAY_TIMELINE_EVENT_TYPES` 含 4 个 `approval_*` 事件。
- `RelayStep` 新增 `requiresApproval?` / `approvalId?`。
- `CreateRelayJobInput` 新增 `stepRequiresApproval?: boolean[]`（与 `route` 同长并行数组，仅类型层，不变动服务逻辑）。
- `models/index.ts` 已导出 `./approval`。
- 同步补齐 web `status-badge` 与 i18n 以覆盖 `waiting_for_human` 等新状态。

## Verification

- `pnpm typecheck` ✅
- `pnpm build` ✅
- `npx tsx --test packages/core/src/models/contracts.test.ts` ✅ 10/10（含 ApprovalRequest / FeedbackPacket / APPROVAL_STATUSES 契约测试）

## Report

- [reports/Copilot/2026-04-23-phase4-approval-model.md](/Users/ik/Desktop/team/reports/Copilot/2026-04-23-phase4-approval-model.md)
