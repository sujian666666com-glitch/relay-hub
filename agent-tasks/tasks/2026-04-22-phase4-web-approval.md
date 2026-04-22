# [L2/Web] Web 审批队列页面与操作 UI

**Task**: `phase4-web-approval`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

在 Web 控制台中提供审批队列页面，让用户可以在浏览器中查看待审批请求、批准、驳回或编辑 packet。

## Scope

- **API 端点**：
  - `GET /api/approvals` — 列出审批请求
    - `?status=pending` — 按状态过滤
    - `?jobId=xxx` — 按 job 过滤
  - `POST /api/approvals/[approvalId]/approve` — 批准
    - body: `{ reviewerNote?: string }`
  - `POST /api/approvals/[approvalId]/reject` — 驳回
    - body: `{ reason: string; suggestions?: string[] }`
  - `POST /api/approvals/[approvalId]/edit-approve` — 编辑并批准
    - body: `{ editedPacket: Partial<HandoffPacket>; reviewerNote?: string }`
- **Web 页面**：
  - `/approvals` — 审批队列页面
    - 待审批数量 badge 在导航栏显示
    - 审批列表：job goal、step route (from→to)、request reason、requested time
    - 点击展开：完整 handoff packet 内容（只读）
    - 操作按钮：批准 / 驳回 / 编辑并批准
    - 驳回弹窗：输入原因 + 建议
    - 编辑弹窗：可修改 packet 字段
    - 已处理的审批可折叠查看历史
- 导航栏新增 Approvals 入口（含 pending 数量 badge）

## Out of Scope

- SSE 实时推送审批通知
- 邮件/消息通知

## Files or Modules

- `packages/web/src/app/api/approvals/route.ts`（新建）
- `packages/web/src/app/api/approvals/[approvalId]/route.ts`（新建）
- `packages/web/src/app/approvals/page.tsx`（新建）
- `packages/web/src/components/approval-card.tsx`（新建）
- `packages/web/src/app/layout.tsx`（导航栏更新）

## Acceptance

- [ ] API 端点返回正确数据
- [ ] approve / reject / edit-approve 操作生效
- [ ] Web 页面可查看待审批列表
- [ ] 可在页面完成批准/驳回/编辑操作
- [ ] 导航栏显示 pending 数量
- [ ] `pnpm typecheck` 通过
- [ ] `pnpm build` 通过

## Notes

- 依赖 `phase4-approval-service` + `phase4-audit-trail`
- POST 操作需做 CSRF 防护（Next.js 默认机制即可）

## Result

-

## Verification

- `pnpm typecheck`
- `pnpm build`
- 浏览器访问 /approvals 页面

## Report

-
