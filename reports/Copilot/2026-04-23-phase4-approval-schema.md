# Phase 4 — approval-schema 实施报告

**项目**: relay-hub
**模块**: `packages/core/src/db/schema.ts`、`packages/core/src/db/database.ts`
**日期**: 2026-04-23
**Agent**: Copilot (Claude Opus 4.7)
**提交**: `feat(core): SQLite approval_requests 表与 CRUD`

---

## 概述

为 Phase 4 人工审批落地存储层：新增 `approval_requests` 表（含 FK 到 relay_jobs / relay_steps），并在 `RelayDatabase` 暴露 `insertApprovalRequest` / `updateApprovalRequest` / `getApprovalRequest` / `listApprovalRequests` / `getPendingApprovals`。`relay_steps` 上的 `requires_approval` / `approval_id` 列已随 `phase4-relay-schema-migrate` 一并落地。

## 新增 / 变更文件

- `packages/core/src/db/schema.ts`
  - `approval_requests` 表：`approval_id` 主键、`job_id` / `step_id` 外键级联删除、`status` 默认 `pending`、`request_reason` / `reviewer_note` / `original_packet_json` / `edited_packet_json` / `feedback_json` / `requested_at` / `resolved_at`。
  - 索引：`idx_approvals_job_id` / `idx_approvals_status`。
- `packages/core/src/db/database.ts`
  - `ApprovalRequestRow` 类型。
  - 6 个 prepared statement + 5 个公开方法（`listApprovalRequests` 支持 `{ jobId? | status? }` 过滤；`getPendingApprovals` 单独优化）。
  - `db/index.ts` 导出 `ApprovalRequestRow`。
- `packages/core/src/db/phase4.test.ts`：新增 approval CRUD 用例（pending → approved 全链路 + 过滤）。

## 设计决策

- **`feedback_json` 单独一列**：FeedbackPacket（驳回反馈）与 `edited_packet_json`（审批人修改后的 packet）语义不同，分别存便于后续 timeline / Web 渲染。
- **FK 级联删除**：删除 relay_job 会自动清掉相关审批记录；当前阶段不存在审计需求 vs 数据生命周期的冲突，留给 `phase4-audit-trail` 通过独立审计表保留历史。
- **`getPendingApprovals` 单独 prepared statement**：审批队列页是 Web 高频读，给它一个固定查询计划；同时仍保留 `listApprovalRequests({ status: 'pending' })` 通用入口。

## 类型检查 / 测试

- `pnpm typecheck` ✅
- `pnpm build` ✅
- `npx tsx --test packages/core/src/db/phase4.test.ts` ✅（含 approval CRUD：pending → approved、按 jobId / status 过滤）

## 风险与后续

- 审批服务行为（自动触发、超时、回退）由 `phase4-approval-service` 实现。
- `relay_steps.requires_approval` 当前存的是 0/1（INTEGER），`mapRelayStep` 在 model 层映射为 `boolean | undefined`，下游消费方应通过 model 字段而非直读 row。
