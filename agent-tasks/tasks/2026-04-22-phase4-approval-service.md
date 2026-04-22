# [L2/核心] 审批服务：approve/reject/edit

**Task**: `phase4-approval-service`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

在 RelayService 中实现审批流程，让 requires_approval 的 step 在执行前必须经过人工审批。

## Scope

- **自动触发审批**：
  - `advanceRelayJob` 推进到 requires_approval=true 的 step 时：
    - step 进入 in_progress 但 job 状态改为 `waiting_for_human`
    - 自动创建 ApprovalRequest（pending），快照当前 handoff packet
    - timeline 记录 `approval_requested`
- **审批操作**：
  - `RelayService.approveStep(approvalId, reviewerNote?)` — 批准
    - ApprovalRequest 状态改为 approved
    - job 状态改回 in_progress
    - timeline 记录 `approval_approved`
  - `RelayService.rejectStep(approvalId, reason, suggestions?)` — 驳回
    - ApprovalRequest 状态改为 rejected
    - 生成 FeedbackPacket
    - step 状态改为 failed，failureType 为 user_error
    - job 可选：自动回退到上一步或标记 failed
    - timeline 记录 `approval_rejected`
  - `RelayService.editAndApprove(approvalId, editedPacket, reviewerNote?)` — 编辑后批准
    - ApprovalRequest 状态改为 edited，存储编辑后的 packet
    - 用 editedPacket 替换当前 step 的 handoff packet
    - job 状态改回 in_progress
    - timeline 记录 `approval_edited`
- **创建 job 时支持审批标记**：
  - `CreateRelayJobInput` 支持 per-step 的 `requiresApproval` 配置

## Out of Scope

- Web UI（由 phase4-web-approval 处理）
- 多人审批链
- 自动审批策略

## Files or Modules

- `packages/core/src/services/relay.service.ts`

## Acceptance

- [ ] requires_approval step 自动触发审批
- [ ] approve / reject / editAndApprove 正确执行
- [ ] 驳回生成 FeedbackPacket
- [ ] timeline 正确记录审批事件
- [ ] 单元测试覆盖
- [ ] `pnpm typecheck` 通过

## Notes

- 依赖 `phase4-approval-schema`
- 驳回后的处理策略暂定为标记 step failed，用户可通过 resume 恢复

## Result

-

## Verification

- `pnpm typecheck`
- `pnpm build`
- 单元测试

## Report

-
