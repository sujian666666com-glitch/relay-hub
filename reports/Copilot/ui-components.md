# UI 组件补全报告

**项目**: relay-hub  
**模块**: packages/web/src/components  
**日期**: 2026-04-17  
**Agent**: Copilot (Claude Opus 4.6)  
**提交**: `feat(web): add 6 UI components (StatusBadge, EmptyState, LoadingSkeleton, RuntimeCard, RuntimeGrid, DashboardShell)`

---

## 概述

在 `packages/web/src/components/` 下新增 6 个纯展示 UI 组件，全部基于 `@relay-hub/core` 已有的 `RuntimeSnapshot` / `RuntimeStatus` 类型，不引入新字段，不包含请求逻辑。

## 新增文件

| 文件 | 组件 | 职责 |
|---|---|---|
| `StatusBadge.tsx` | `StatusBadge` | 根据 `RuntimeStatus` 渲染带颜色圆点的状态标签（running/idle/stopped/degraded） |
| `EmptyState.tsx` | `EmptyState` | 列表为空时的占位提示，可自定义 title / description |
| `LoadingSkeleton.tsx` | `LoadingSkeleton` | 骨架屏加载动画，支持 count 参数控制卡片数量 |
| `RuntimeCard.tsx` | `RuntimeCard` | 单个 runtime 的展示卡片，完整渲染 `RuntimeSnapshot` 所有字段 |
| `RuntimeGrid.tsx` | `RuntimeGrid` | runtime 卡片网格布局，空数据自动回退到 `EmptyState` |
| `DashboardShell.tsx` | `DashboardShell` | 页面级布局壳：header（标题）+ main 内容区 |
| `index.ts` | — | 桶文件，统一导出全部组件及 Props 类型 |

## 设计决策

- **纯内联样式**：项目未引入 CSS 框架（Tailwind 等），组件使用 React `style` 属性，零额外依赖
- **暗色主题**：配色与 `globals.css` 保持一致（`#0a0a0a` 背景、`#e5e5e5` 文字）
- **零请求逻辑**：所有数据通过 props 传入，组件仅负责渲染
- **类型复用**：仅使用 `RuntimeSnapshot`、`RuntimeStatus` 等 `@relay-hub/core` 已导出类型

## 组件依赖关系

```
DashboardShell
  └── (children)

RuntimeGrid
  ├── RuntimeCard
  │   └── StatusBadge
  └── EmptyState

LoadingSkeleton（独立）
```

## 类型检查

新增组件无类型错误。现有文件（`route.ts`、`dashboard/page.tsx`）有预存的模块解析报错（依赖未安装），与本次变更无关。

## 风险与后续

- 内联样式不支持伪类/媒体查询，后续若引入 Tailwind 或 CSS Modules 需迁移
- `RuntimeCard` 中 `lastActiveAt.toLocaleString()` 依赖运行环境 locale，SSR/CSR 可能不一致
