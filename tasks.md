# 当前任务清单

## Relay Hub 初始化

- [x] `git init`
- [x] 创建根目录 `package.json`
- [x] 创建 `pnpm-workspace.yaml`
- [x] 创建 `turbo.json`
- [x] 创建根级 `tsconfig.json`
- [x] 创建 `packages/core/package.json`
- [x] 创建 `packages/web/package.json`
- [x] 创建 `packages/cli/package.json`
- [x] 创建 `packages/core/src/models/*`
- [x] 创建 `packages/core/src/adapters/base.ts`
- [ ] 创建 GitHub 远端仓库并推送首个提交

备注：
- 2026-04-17 已完成本地 monorepo 骨架与核心类型建模。
- 当前 `gh auth status` 显示默认 GitHub token 已失效，远端仓库创建需重新登录后执行。

## Web 壳收敛

- [x] 恢复 `packages/core/tsconfig.json`
- [x] 恢复 `packages/cli/tsconfig.json`
- [x] 补齐 `packages/cli/src/index.ts` 最小入口，消除空包导致的类型检查失败
- [x] 新增 `packages/core/src/collectors/discovery.ts`
- [x] 将 `packages/web/src/app/api/runtimes/route.ts` 接到 `core` discovery
- [x] 将 `packages/web/src/app/dashboard/page.tsx` 接到真实 runtime discovery
- [x] 修正 `packages/web/src/app/layout.tsx` / `packages/web/src/components/nav.tsx` 的当前路径逻辑
- [x] 统一 `StatusBadge` 组件实现，移除重复文件
- [x] 执行 `pnpm install`
- [x] 执行 `pnpm typecheck`
- [x] 执行 `pnpm build`

备注：
- 现象 / 缺陷：`core` 与 `cli` 的类型检查脚本和本地 `tsconfig` 脱节，`/api/runtimes` 仍返回 mock 数据，导航高亮写死，`StatusBadge` 存在重复实现且对 health 状态映射错误。
- 正确期望行为：根级 `pnpm typecheck` / `pnpm build` 可直接通过，`dashboard` 与 `/api/runtimes` 使用真实 discovery，导航根据当前路由高亮，状态徽章只保留一套实现并覆盖 runtime / health / relay 三类状态。
- 本次修复方式：恢复包级 `tsconfig` 并让脚本按包级配置执行；新增 `core` 的只读目录发现器；`web` 通过共享 loader 接入 discovery；导航改为客户端读取 pathname；统一状态徽章实现并补齐缺失样式。
