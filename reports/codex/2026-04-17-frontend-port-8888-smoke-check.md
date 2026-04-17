# 前端端口切换到 8888 并补齐验收入口

**项目**: relay-hub
**模块**: `packages/web`、根目录脚本、`scripts/`、`tasks.md`
**日期**: 2026-04-17
**Agent**: Codex (GPT-5)
**提交**: `fix(web): 隔离前端 dev/build 产物并修复 8888 验收环境`

---

## 概述

- 将前端开发端口从 Next.js 默认端口收敛到 `8888`，避免人工验收时反复指定端口。
- 修复 `next dev` 与 `next build` 共用 `.next` 目录时导致的 server chunk 丢失问题，消除 `Cannot find module './963.js'`。
- 补充前端专用启动命令、一份轻量 smoke check 和一份 server bundle 校验，便于在本地快速确认主要页面、API 和生产构建产物都可用。

## 新增/变更文件

- `packages/web/package.json`：将 `dev` 脚本改为 `next dev --port 8888`。
- `packages/web/next.config.ts`：按 phase 区分 `distDir`，开发态使用 `.next-dev`，构建态使用 `.next-prod`。
- `package.json`：新增 `pnpm dev:web` 与 `pnpm smoke:web` 根脚本。
- `package.json`：新增 `pnpm verify:web:bundle` 根脚本。
- `scripts/check-web-smoke.mjs`：新增前端烟测脚本，检查主要页面和 API 路由的可访问性。
- `scripts/check-web-build-bundle.mjs`：新增构建产物校验脚本，检查关键 server bundle 可被 Node 正常加载。
- `tasks.md`：补充“前端验收环境”任务记录与中文说明。

## 设计决策

- 端口直接固定在 `packages/web` 的 `dev` 脚本上，这样无论从包目录还是根目录启动，前端端口都一致。
- smoke check 只依赖 Node 22 内置 `fetch`，不新增测试依赖，也不把外部技能脚本硬编码进仓库。
- 根目录增加 `dev:web`，避免使用 `pnpm dev` 时顺带拉起非前端包，减少人工验收噪音。
- `distDir` 按 Next phase 隔离，避免生产构建过程覆盖当前 dev server 正在读取的 server runtime/chunk 文件。

## 类型检查 / 测试

- `pnpm typecheck`：通过。
- `pnpm build`：通过。
- `pnpm verify:web:bundle`：通过，关键 server bundle 可独立 `require()`。
- `pnpm dev:web`：启动成功，监听 `http://localhost:8888`。
- `pnpm smoke:web`：通过，主要页面和 API 路由均返回正常。

## 风险与后续

- `smoke:web` 当前只验证“可访问”和基础返回结构，不覆盖视觉细节或交互流程。
- `verify:web:bundle` 当前只覆盖页面首页和 `api/analytics` 两个关键入口，用于防止 chunk 缺失类回归，不替代完整的端到端构建验收。
- `sessions`、`artifacts`、`monitor`、`relay`、`analytics` 仍包含 mock 数据，前端人工验收时需要按当前阶段口径判断，不应误认为真实数据链路已完成。
