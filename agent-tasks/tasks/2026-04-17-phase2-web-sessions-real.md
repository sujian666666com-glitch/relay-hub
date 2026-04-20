# Sessions 页面与 /api/sessions 接入真实数据

**Task**: `phase2-web-sessions-real`
**Status**: `完成`
**Assigned Agent**: `claude`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:00 +0800`
**Started At**: `2026-04-19 03:30 +0800`
**Completed At**: `2026-04-19 03:33 +0800`
**Condition**: `Epic 完成，Sessions 真数据接口与页面已交付`

---

## Goal

把 `packages/web/src/app/sessions/` 与 `/api/sessions` 从 mock 换成真实数据：从 SQLite 读取跨工具最近会话。

## Scope

- `/api/sessions/route.ts`：从 `sessions` 表读取，支持 `?runtime=`、`?limit=`、`?since=` 查询参数
- Sessions 页面：
  - 展示跨工具最近 N 条会话（默认 50）
  - 支持按 runtime 过滤
  - 展示：runtime 徽章、标题、最后活跃时间、消息数
  - 空状态：提示执行 `relay-hub sync`
- 复用 `@relay-hub/core` 的 `SessionSummary` 类型，不重复定义
- 按需触发一次 `syncSessions()`（可选，有 SSR 即时刷新作用）

## Out of Scope

- 不做会话详情页（Phase 3）
- 不做全文搜索

## Files or Modules

- `packages/web/src/app/sessions/page.tsx`
- `packages/web/src/app/api/sessions/route.ts`
- `packages/web/src/components/` (如需 SessionList)
- `packages/web/src/lib/`

## Acceptance

- [ ] 跨工具 4 个 runtime 的会话能聚合显示
- [ ] 过滤、空状态、错误态均可用
- [ ] `pnpm smoke:web` 通过
- [ ] `pnpm typecheck` / `pnpm build` 通过

## Notes

- 依赖：`phase2-incremental-indexer`（DB 要有真实数据）
- 遵循 NEVER：不得直接 import 各工具目录，必须经 adapter/DB

## Result

- <待完成后填写>

## Verification

- `pnpm dev:web` + 浏览 `/sessions`
- `pnpm smoke:web`

## Report

- `reports/codex/2026-04-20-phase2-closeout.md`
