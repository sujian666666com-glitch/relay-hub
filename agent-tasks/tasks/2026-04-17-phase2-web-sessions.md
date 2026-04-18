# Web: Sessions 页与 /api/sessions 接真实数据

**Task**: `phase2-web-sessions`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

`/api/sessions` + `/sessions` 页面从 mock 换为真实 SQLite 数据，展示跨工具最近会话。

## Scope

- `packages/web/src/app/api/sessions/route.ts`：
  - GET 从 `sessions` 表读取，按 `last_active_at DESC`
  - 支持 `?runtime=`、`?limit=`（默认 50）、`?since=`
- `packages/web/src/app/sessions/page.tsx`：
  - 展示 runtime 徽章、title、lastActiveAt、messageCount
  - runtime 过滤器
  - 空态：提示跑 `relay-hub sync`
  - 错误态：显示错误信息
- 复用 `@relay-hub/core` 的 `SessionSummary`

## Out of Scope

- 不做会话详情页（Phase 3）

## Files or Modules

- `packages/web/src/app/api/sessions/route.ts`
- `packages/web/src/app/sessions/page.tsx`
- `packages/web/src/components/`（如需）
- `packages/web/src/lib/`

## Acceptance

- [ ] 4 runtime 会话能聚合显示
- [ ] 过滤、空态、错误态可用
- [ ] `pnpm smoke:web` / `pnpm typecheck` / `pnpm build` 通过

## Notes

- 层级: L5
- 依赖：`phase2-indexer-sessions`（+ `phase2-indexer-cli` 用于填数据）
- Epic: `phase2-web-sessions-real`

## Result

- <待完成后填写>

## Verification

- `pnpm smoke:web`

## Report

- `<report-path>`
