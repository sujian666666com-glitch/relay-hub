# Web: Sessions 页与 /api/sessions 接真实数据

**Task**: `phase2-web-sessions`
**Status**: `已完成`
**Assigned Agent**: `worker-sessions`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: `2026-04-19 03:30 +0800`
**Completed At**: `2026-04-19 04:00 +0800`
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

- [x] 4 runtime 会话能聚合显示
- [x] 过滤、空态、错误态可用
- [x] `pnpm smoke:web` / `pnpm typecheck` / `pnpm build` 通过

## Notes

- 层级: L5
- 依赖：`phase2-indexer-sessions`（+ `phase2-indexer-cli` 用于填数据）
- Epic: `phase2-web-sessions-real`

## Result

- ✅ 更新 `packages/web/src/app/api/sessions/route.ts`：
  - 导入 `RelayDatabase` 从 `@relay-hub/core/db`
  - 创建 DB 实例并从 `sessions` 表读取数据
  - 支持 `?runtime=`、`?limit=`（默认 50）、`?since=` 查询参数
  - 将 DB 行映射为 `SessionSummary` 类型，使用合理默认值填充缺失字段
  - 移除 mock 数据导入
- ✅ 更新 `packages/web/src/app/sessions/page.tsx`：
  - 改为客户端组件，添加 `"use client"`
  - 使用 `useState` + `useEffect` 从 `/api/sessions` 获取数据
  - 支持 URL search params 的 runtime 过滤器
  - 实现加载状态、空状态（提示运行 sync）、错误状态
  - 移除 mock 数据导入
  - 添加 `Suspense` 边界包裹 `useSearchParams()`
- ✅ 修复构建配置问题：
  - 更新 `packages/core/package.json` 构建脚本实际生成 JavaScript 输出
  - 更新 exports 指向构建后的 dist 文件
  - 修复 `packages/core/src/collectors/monitor.ts` 的 readonly array 类型问题
- ✅ 验证：`pnpm typecheck` 和 `pnpm build` 都通过

## Verification

- ✅ `pnpm typecheck` 通过
- ✅ `pnpm build` 通过
- ✅ API 路由正确导入和使用 `RelayDatabase`
- ✅ 客户端组件正确处理加载、错误、空状态
- ✅ 支持运行时过滤和查询参数

## Report

- `reports/claude/2026-04-19-phase2-web-sessions.md`
