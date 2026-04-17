# Web 壳收敛与 Runtime Discovery 接线

**项目**: relay-hub  
**模块**: `packages/core`、`packages/web`、`packages/cli`、`reports/`、`tasks.md`  
**日期**: 2026-04-17  
**Agent**: Codex (GPT-5)  
**提交**: `fix(web): 收敛 Web 壳并接入 runtime discovery`

---

## 概述

- 现象：当前工作区的 Web 部分已经落下页面骨架和 API 路由，但还存在一个直接阻塞合并的问题和三类需要先收敛的实现偏差：`core/cli` 的类型检查配置失效，`/api/runtimes` 仍返回 mock 数据，导航高亮写死，`StatusBadge` 重复实现且 health 状态映射错误。
- 正确期望行为：根级 `pnpm typecheck` / `pnpm build` 能直接通过；`dashboard` 与 `/api/runtimes` 使用真实 runtime discovery；导航根据当前路径自动高亮；状态徽章统一为一套实现。
- 本次修复方式：恢复包级 `tsconfig`，补一个最小可用的 `core` discovery，并让 `web` 通过共享 loader 接入；同时将导航切为客户端 pathname 检测，统一状态徽章组件和样式。

## 新增/变更文件

- `packages/core/tsconfig.json`：恢复 `core` 包级 TypeScript 配置。
- `packages/cli/tsconfig.json`：恢复 `cli` 包级 TypeScript 配置。
- `packages/cli/src/index.ts`：新增最小 CLI 入口，避免空包导致 `tsc` 无输入文件。
- `packages/core/src/collectors/discovery.ts`：新增本地 runtime 目录发现器，输出 `RuntimeSnapshot[]`。
- `packages/core/package.json`：修正 `build/lint/typecheck`，确保使用包级 `tsconfig`。
- `packages/cli/package.json`：修正 `build/lint/typecheck`，确保使用包级 `tsconfig`。
- `packages/web/src/lib/runtimes.ts`：新增共享 runtime loader，供 API route 和 dashboard 共用。
- `packages/web/src/app/api/runtimes/route.ts`：从 mock 数据切换到真实 discovery。
- `packages/web/src/app/dashboard/page.tsx`：从 mock 数据切换到真实 discovery，并标记为动态页面。
- `packages/web/src/app/layout.tsx`：去掉写死的 `currentPath` 传参。
- `packages/web/src/components/nav.tsx`：改为客户端组件，使用 `usePathname()` 自动计算高亮。
- `packages/web/src/components/status-badge.tsx`：统一状态徽章实现，覆盖 runtime / health / relay 状态。
- `packages/web/src/components/index.ts`：导出统一后的 `StatusBadge`。
- `packages/web/src/components/RuntimeCard.tsx`：切到统一后的 `StatusBadge`。
- `packages/web/src/app/monitor/page.tsx`：health 状态改用统一徽章。
- `packages/web/src/app/relay/page.tsx`：step 状态改用统一徽章，删掉页面内重复状态映射逻辑。
- `packages/web/src/app/globals.css`：补充 `healthy` / `offline` 徽章样式。
- `packages/web/src/components/StatusBadge.tsx`：删除旧的重复实现。
- `tasks.md`：补充本次收敛任务与修复说明。
- `reports/README.md`：放宽 `reports` 目录映射规则，兼容 `Copilot` 等其它 agent 目录。

## 设计决策

- `core` 的 discovery 先做“只读目录发现”，不顺手扩展进程探测或会话采集，避免这轮收敛任务继续膨胀。
- `web` 不通过 HTTP 自调自己的 `/api/runtimes`，而是由页面和 route 共用同一个 server-side loader，减少重复和序列化损耗。
- `Nav` 使用 `usePathname()` 而不是 layout 传死值，避免每新增页面都要同步修改 layout。
- `StatusBadge` 保留一套实现，按状态值映射样式，不再把 health 状态硬塞进 runtime 变体。
- `cli` 增加最小入口文件，而不是为了通过类型检查把 `tsconfig` 写成空配置；这样后续扩 CLI 命令时可以直接接着长。

## 类型检查 / 测试

- `pnpm install`：通过，lockfile 无变更。
- `pnpm typecheck`：通过。
- `pnpm build`：通过。
- 重点验证点：
- `@relay-hub/core`、`@relay-hub/cli`、`@relay-hub/web` 三个包的构建链均可跑通。
- `/api/runtimes` 构建结果为动态路由，`/dashboard` 构建结果为动态页面。
- `StatusBadge` 在 dashboard / monitor / relay 三处使用点已统一。

## 风险与后续

- `packages/core/src/collectors/discovery.ts` 当前只做目录级发现，`status` 还不能区分真实 `running` 与 `idle`，后续仍需接入进程扫描器或更细粒度的 runtime health。
- 监控、会话、制品、分析等页面与 API 目前仍大量依赖 mock 数据，这次只收敛了 `runtimes` 这条链路。
- `reports/` 下仍有历史文件未完全符合当前命名与归档建议，本次只修正文档规则，没有代为迁移现有历史报告。
