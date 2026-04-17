# Next.js 基础搭建、Dashboard 与 /api/runtimes

**项目**: relay-hub
**模块**: packages/web（配置、布局、导航、Dashboard、Runtimes API）
**日期**: 2026-04-17
**Agent**: worker-1 (executor)
**提交**: feat(web): 新增 Next.js 基础架构与 Dashboard 页面

---

## 概述

搭建 packages/web 的 Next.js 15 App Router 完整基础架构，包括项目配置、根布局、导航组件、全局样式、Mock 数据、Dashboard 页面及 /api/runtimes 路由。

## 新增/变更文件

| 文件 | 职责 |
|------|------|
| `packages/web/tsconfig.json` | TypeScript 配置，扩展根配置，添加 `@/*` 路径别名 |
| `packages/web/next.config.ts` | Next.js 配置，transpilePackages 包含 `@relay-hub/core` |
| `packages/web/src/app/globals.css` | 暗色主题 CSS，含布局/卡片/表格/徽章等工具类 |
| `packages/web/src/app/layout.tsx` | 根布局，侧边栏导航 + 主内容区域 |
| `packages/web/src/components/nav.tsx` | 侧边栏导航组件，链接到所有页面 |
| `packages/web/src/components/status-badge.tsx` | 状态徽章组件，映射运行时/Relay 状态到颜色 |
| `packages/web/src/lib/mock-data.ts` | Mock 数据（4 运行时、5 会话、6 制品、3 Relay Job、8 事件、健康结果、分析统计） |
| `packages/web/src/app/page.tsx` | 首页，重定向到 /dashboard |
| `packages/web/src/app/dashboard/page.tsx` | Dashboard 页面，运行时状态卡片网格 |
| `packages/web/src/app/api/runtimes/route.ts` | GET /api/runtimes，返回 RuntimeSnapshot[] |

## 设计决策

- **纯 CSS 而非 Tailwind**: 按约束不引入外部 UI 库，使用 CSS 变量 + 工具类
- **Mock 数据集中管理**: 所有 mock 数据放在 `src/lib/mock-data.ts`，供其他 worker 的页面和 API 共享
- **Server Component**: 所有页面使用 RSC，无客户端交互
- **暗色主题**: CSS 变量定义颜色体系，便于后续主题扩展

## 类型检查 / 测试

- `next build` 通过，零错误
- 所有 `@relay-hub/core` 类型使用 `import type` 导入（符合 verbatimModuleSyntax）

## 风险与后续

- 根目录 `pnpm typecheck` 使用根 tsconfig，不含 `@/*` 路径别名，web 包需单独 typecheck
- Mock 数据为硬编码，后续需接入真实 Adapter 数据
