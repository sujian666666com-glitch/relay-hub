# [L2/CLI] CLI relay approve/reject 命令

**Task**: `phase4-cli-approval`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

为 CLI 增加审批相关命令，让用户可以通过命令行查看待审批列表、批准或驳回 step。

## Scope

- `relay approvals` — 列出所有待审批请求
  - 表格输出：approvalId, jobId, stepId, route (from→to), requestReason, requestedAt
  - `--status pending|approved|rejected|edited` — 按状态过滤
  - `--job <jobId>` — 按 job 过滤
- `relay approve <approvalId>` — 批准
  - `--note <text>` — 审批备注
  - 输出：批准确认 + job 恢复状态
- `relay reject <approvalId>` — 驳回
  - `--reason <text>` — 驳回原因（必填）
  - `--suggestion <text>` — 改进建议（可多个）
  - 输出：驳回确认 + feedback packet 摘要
- `relay edit-approve <approvalId>` — 编辑并批准
  - `--task-summary <text>` — 修改任务摘要
  - `--constraint <text>` — 修改/新增约束（可多个）
  - `--note <text>` — 审批备注
  - 输出：编辑确认 + 新 packet 内容

## Out of Scope

- Web 审批 UI（由 phase4-web-approval 处理）
- 交互式审批（本阶段用参数传入）

## Files or Modules

- `packages/cli/src/commands/relay.ts`

## Acceptance

- [ ] 4 个命令可正常执行
- [ ] approvals 列表格式清晰
- [ ] reject 必须提供 reason
- [ ] 输出格式与现有 relay 命令一致
- [ ] `pnpm typecheck` 通过

## Notes

- 依赖 `phase4-approval-service`
- 命令设计保持与现有 CLI 风格一致

## Result

-

## Verification

- `pnpm typecheck`
- `pnpm build`

## Report

-
