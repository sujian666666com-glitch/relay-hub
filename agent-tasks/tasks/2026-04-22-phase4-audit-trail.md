# [L2/核心] 审计日志独立存表

**Task**: `phase4-audit-trail`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

建立独立的审计日志表，记录所有写操作和审批动作，支持事后追溯"谁触发、谁审批、谁执行、何时执行"。

## Scope

- 新增 `audit_logs` 表：
  - `id INTEGER PRIMARY KEY AUTOINCREMENT`
  - `timestamp TEXT NOT NULL DEFAULT (datetime('now'))`
  - `actor TEXT NOT NULL` — 操作者（cli / web / system / 具体 runtime）
  - `action TEXT NOT NULL` — 操作类型（create_job / advance_step / approve / reject / cancel / resume / retry 等）
  - `resource_type TEXT NOT NULL` — 资源类型（relay_job / relay_step / handoff_packet / approval_request）
  - `resource_id TEXT NOT NULL` — 资源 ID
  - `risk_level TEXT NOT NULL DEFAULT 'low'` — 风险等级（low / medium / high / critical）
  - `details_json TEXT NOT NULL DEFAULT '{}'` — 操作详情
  - `trace_id TEXT` — 关联 trace
  - `job_id TEXT` — 关联 job
  - `step_id TEXT` — 关联 step
- 索引：
  - `idx_audit_action ON audit_logs(action)`
  - `idx_audit_resource ON audit_logs(resource_type, resource_id)`
  - `idx_audit_timestamp ON audit_logs(timestamp)`
  - `idx_audit_risk ON audit_logs(risk_level)`
- Database 类新增方法：
  - `insertAuditLog(row)` — 写入审计记录
  - `listAuditLogs(filter?: { action?, resourceType?, riskLevel?, from?, to?, limit? })` — 查询
- 在 RelayService 所有写操作中自动写入审计记录
- 所有写操作标记 `risk_level`：
  - `low`：查询、列表
  - `medium`：create_job、advance_step
  - `high`：approve、reject、cancel
  - `critical`：replay（生产环境影响大）

## Out of Scope

- 审计日志 Web 页面（后续任务）
- 审计日志告警

## Files or Modules

- `packages/core/src/db/schema.ts`
- `packages/core/src/db/database.ts`
- `packages/core/src/services/relay.service.ts`

## Acceptance

- [ ] audit_logs 表正确建表
- [ ] 所有 RelayService 写操作有审计记录
- [ ] 审计记录包含 actor / action / risk_level / details
- [ ] 查询方法支持多维过滤
- [ ] `pnpm typecheck` 通过

## Notes

- 依赖 `phase4-approval-schema`
- 审计日志不能被删除或修改（只追加）

## Result

-

## Verification

- `pnpm typecheck`
- `pnpm build`

## Report

-
