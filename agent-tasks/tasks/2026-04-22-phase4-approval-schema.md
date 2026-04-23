# [L2/基础] SQLite approval_requests 审批表

**Task**: `phase4-approval-schema`
**Status**: `完成`
**Assigned Agent**: `copilot`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: `2026-04-23 12:00 +0800`
**Completed At**: `2026-04-23 14:00 +0800`
**Condition**: `已完成并验证通过`

---

## Goal

在 SQLite 中新增 approval_requests 表，存储审批请求的完整生命周期。

## Scope

- 新增 `approval_requests` 表：
  - `approval_id TEXT PRIMARY KEY`
  - `job_id TEXT NOT NULL REFERENCES relay_jobs(id) ON DELETE CASCADE`
  - `step_id TEXT NOT NULL REFERENCES relay_steps(id) ON DELETE CASCADE`
  - `status TEXT NOT NULL DEFAULT 'pending'` (pending / approved / rejected / edited)
  - `request_reason TEXT NOT NULL DEFAULT ''`
  - `reviewer_note TEXT`
  - `original_packet_json TEXT NOT NULL DEFAULT '{}'`
  - `edited_packet_json TEXT`
  - `feedback_json TEXT` — FeedbackPacket JSON（驳回时）
  - `requested_at TEXT NOT NULL DEFAULT (datetime('now'))`
  - `resolved_at TEXT`
- 索引：
  - `idx_approvals_job_id ON approval_requests(job_id)`
  - `idx_approvals_status ON approval_requests(status)`
- `relay_steps` 新增列：
  - `requires_approval INTEGER NOT NULL DEFAULT 0`
  - `approval_id TEXT`
- Database 类新增方法：
  - `insertApprovalRequest(row)`
  - `updateApprovalRequest(row)`
  - `getApprovalRequest(approvalId)`
  - `listApprovalRequests(filter?: { jobId?, status? })`
  - `getPendingApprovals()` — 获取所有待审批请求

## Out of Scope

- 审批服务逻辑（由 phase4-approval-service 处理）
- 审计日志表（由 phase4-audit-trail 处理）

## Files or Modules

- `packages/core/src/db/schema.ts`
- `packages/core/src/db/database.ts`

## Acceptance

- [ ] 表建表正确、索引有效
- [ ] CRUD 方法可正常读写
- [ ] relay_steps 新增列兼容已有数据
- [ ] `pnpm typecheck` 通过
- [ ] `pnpm build` 通过

## Notes

- 依赖 `phase4-approval-model`

## Result

- `approval_requests` 表与 2 个索引落地；`relay_steps.requires_approval` / `approval_id` 随 schema-migrate 一同补齐。
- `RelayDatabase` 新增 `insert/update/get/list/getPendingApprovals` 5 个方法。
- `db/index.ts` 导出 `ApprovalRequestRow`。

## Verification

- `pnpm typecheck` ✅
- `pnpm build` ✅
- `npx tsx --test packages/core/src/db/phase4.test.ts` ✅（含 approval pending → approved、按 jobId / status 过滤）

## Report

- [reports/Copilot/2026-04-23-phase4-approval-schema.md](/Users/ik/Desktop/team/reports/Copilot/2026-04-23-phase4-approval-schema.md)
