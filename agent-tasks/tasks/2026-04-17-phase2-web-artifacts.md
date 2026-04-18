# Web: Artifacts 页与 /api/artifacts 接真实数据

**Task**: `phase2-web-artifacts`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

`/api/artifacts` + `/artifacts` 页面从 mock 换为真实 SQLite 数据，按 kind 分组展示统一资产。

## Scope

- `packages/web/src/app/api/artifacts/route.ts`：
  - GET 支持 `?runtime=`、`?kind=`、`?limit=`
- `packages/web/src/app/artifacts/page.tsx`：
  - 按 kind 分组（skill / prompt / task / log / flow / agent / command / config）
  - 双维筛选（runtime × kind）
  - 展示 name、path、mtime、size
  - 空态 / 错误态
- 复用 `ArtifactRef`

## Out of Scope

- 不做资产内容预览

## Files or Modules

- `packages/web/src/app/api/artifacts/route.ts`
- `packages/web/src/app/artifacts/page.tsx`

## Acceptance

- [ ] 4 runtime 资产聚合显示
- [ ] kind 分组 / 双维筛选工作
- [ ] `pnpm smoke:web` 通过

## Notes

- 层级: L5
- 依赖：`phase2-indexer-artifacts`（+ CLI）
- Epic: `phase2-web-artifacts-real`

## Result

- <待完成后填写>

## Verification

- `pnpm smoke:web`

## Report

- `<report-path>`
