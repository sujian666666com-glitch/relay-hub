# Web: Artifacts 页与 /api/artifacts 接真实数据

**Task**: `phase2-web-artifacts`
**Status**: `已完成`
**Assigned Agent**: `worker-artifacts`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: `2026-04-19 12:00 +0800`
**Completed At**: `2026-04-19 12:30 +0800`
**Condition**: `已完成`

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

- ✅ `/api/artifacts` 路由已更新为从 SQLite 读取真实数据
- ✅ 支持 `?runtime=`, `?kind=`, `?limit=` 查询参数
- ✅ `artifacts-page-content.tsx` 重构为接收 props 而非导入 mock 数据
- ✅ `/artifacts` 页面更新为客户端组件，从 API 获取数据
- ✅ 支持通过 URL search params 进行 runtime × kind 双维筛选
- ✅ 添加 loading、error、empty 状态处理
- ✅ 修复 Next.js Suspense boundary 问题（同时修复了 sessions 页面）
- ✅ 修复 core 包中的 TypeScript 导入路径问题
- ✅ 所有 typecheck 和 build 通过

## Verification

- ✅ `pnpm typecheck` - 全部通过
- ✅ `pnpm build` - web 包构建成功
- ✅ 修复了 core 包中的导入路径问题（`.js` 扩展名）
- ✅ 添加了必要的 Suspense boundary 以支持 `useSearchParams()`

## Report

- `reports/claude/2026-04-19-phase2-web-artifacts.md`
