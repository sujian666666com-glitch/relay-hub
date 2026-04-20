# Artifacts 页面与 /api/artifacts 接入真实数据

**Task**: `phase2-web-artifacts-real`
**Status**: `完成`
**Assigned Agent**: `claude`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:00 +0800`
**Started At**: `2026-04-19 03:30 +0800`
**Completed At**: `2026-04-19 03:34 +0800`
**Condition**: `Epic 完成，Artifacts 真数据接口与页面已交付`

---

## Goal

把 `packages/web/src/app/artifacts/` 与 `/api/artifacts` 从 mock 换成真实数据：从 SQLite 读取统一资产列表。

## Scope

- `/api/artifacts/route.ts`：从 `artifacts` 表读取，支持 `?runtime=`、`?kind=`、`?limit=` 查询参数
- Artifacts 页面：
  - 按 kind 分组展示（skills / prompts / tasks / logs / flows / agents / commands / config）
  - 支持按 runtime 与 kind 多维筛选
  - 展示：runtime、kind、name、path、mtime、size
  - 空状态：提示执行 `relay-hub sync`
- 复用 `@relay-hub/core` 的 `ArtifactRef` 类型

## Out of Scope

- 不做资产内容预览（Phase 3）
- 不做资产编辑

## Files or Modules

- `packages/web/src/app/artifacts/page.tsx`
- `packages/web/src/app/api/artifacts/route.ts`
- `packages/web/src/components/`
- `packages/web/src/lib/`

## Acceptance

- [ ] 4 个 runtime 的资产能统一展示
- [ ] 分组/筛选、空状态、错误态均可用
- [ ] `pnpm smoke:web` 通过
- [ ] `pnpm typecheck` / `pnpm build` 通过

## Notes

- 依赖：`phase2-incremental-indexer`

## Result

- <待完成后填写>

## Verification

- `pnpm dev:web` + 浏览 `/artifacts`
- `pnpm smoke:web`

## Report

- `reports/codex/2026-04-20-phase2-closeout.md`
