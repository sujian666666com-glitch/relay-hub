# [Epic] 人工审批与中断恢复

**Task**: `phase4-human-approval`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `Epic 已创建，含 6 个 L2 Story`

---

## Goal

为 Relay 加入 human-in-the-loop 能力，让高风险动作必须经人工审批才能放行，让错误链路可以中途拦截，而不是只能事后排查。

## Scope

- relay_steps 支持 requires_approval 标记
- relay_jobs 新增 waiting_for_human 状态
- Web 页面可批准 / 驳回 / 编辑 packet
- 驳回时生成 feedback packet 回上游
- 审批历史进入独立审计日志

## Out of Scope

- 多人审批链 / 权限角色体系
- 外部审批系统集成

## L2 Stories

1. `phase4-approval-model` — 审批模型与状态扩展
2. `phase4-approval-schema` — SQLite approval_requests 审批表
3. `phase4-approval-service` — 审批服务实现
4. `phase4-audit-trail` — 审计日志独立存表
5. `phase4-cli-approval` — CLI approve/reject 命令
6. `phase4-web-approval` — Web 审批队列与操作 UI

## Acceptance

- [ ] relay_steps 可标记 requires_approval
- [ ] Job 遇到审批点后自动进入 waiting_for_human
- [ ] Web 可批准 / 驳回 / 编辑 packet
- [ ] 驳回生成 feedback packet
- [ ] 审批历史可查、可审计

## Notes

- 适用场景：Claude 产出方案后先人工确认再 handoff 给 Codex；Codex 生成命令前先人工审查
- 这会让项目从"玩具编排"升级成"能用于真实本机工作流"
