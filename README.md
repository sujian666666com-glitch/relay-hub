# Relay Hub

本地 AI 工具统一管理、观测与编排平台。当前仓库采用 `pnpm + Turborepo` monorepo，包含 `core`、`web`、`cli` 三个包，面向单用户、本机运行场景，统一管理 `Claude`、`Codex`、`OpenClaw`、`Hermes` 四类 Runtime。

## 当前状态

- 第一阶段已收工，当前基线以“统一观测 + Runtime 总览验收 + SQLite 骨架 + Web 控制台壳” 为主
- Web 第一阶段 UI 基线是纯 CSS：`globals.css` + CSS Variables + 自定义组件，不以 Tailwind / shadcn 为当前必备依赖
- 前端默认开发地址是 `http://localhost:8888`

## 第一阶段已交付

- 4 个 Runtime 的统一 `discover()` 接入：`claude`、`codex`、`openclaw`、`hermes`
- Web 控制台基础页面与 API：`/dashboard`、`/sessions`、`/artifacts`、`/monitor`、`/relay`、`/analytics`
- Runtime 总览验收链路：`pnpm verify:phase1:runtimes`
- Web smoke 验收链路：`pnpm smoke:web` 与 `pnpm smoke:web:standalone`
- SQLite 最小骨架与 Runtime 快照持久化入口

## 仓库结构

| 路径 | 说明 |
|---|---|
| `packages/core` | 领域模型、Adapter 抽象、Runtime discovery、SQLite 相关能力 |
| `packages/web` | Next.js 15 控制台，第一阶段观测入口 |
| `packages/cli` | Commander.js 编排器入口 |
| `scripts` | Phase 1 验收与 smoke 脚本 |
| `docs` | 统一方案、设计说明与编排计划 |
| `agent-tasks` | Agent 任务总板、任务详情与排行榜 |
| `reports` | 各 Agent 实施报告 |

## 环境要求

- `Node.js >= 22`
- `pnpm >= 8.15.9`

安装依赖：

```bash
pnpm install
```

## 快速开始

只启动前端控制台：

```bash
pnpm dev:web
```

启动后访问：

```text
http://localhost:8888
```

如果要并行启动整个 monorepo：

```bash
pnpm dev
```

## 常用命令

| 命令 | 说明 |
|---|---|
| `pnpm dev:web` | 启动 Web 控制台，端口固定为 `8888` |
| `pnpm dev` | 并行启动 monorepo 各包开发模式 |
| `pnpm typecheck` | 全仓类型检查 |
| `pnpm build` | 全仓构建 |
| `pnpm lint` | 全仓 lint |
| `pnpm verify:phase1:runtimes` | 验证 4 个 Runtime 的总览输出 |
| `pnpm smoke:web` | 对已启动的 Web 服务执行 smoke |
| `pnpm smoke:web:standalone` | 自动起前端并执行 smoke |
| `pnpm verify:web:bundle` | 验证生产构建 bundle 可加载 |

## 验证命令

### Runtime 总览验收

```bash
pnpm verify:phase1:runtimes
```

该命令会通过 `node --import tsx` 加载 TypeScript 验收脚本，输出 4 个 Runtime 的状态、安装情况、版本、路径和最近活跃时间。

### Web smoke 验收

方式一：你已经手动启动前端。

```bash
pnpm dev:web
# 保持前台运行或另开一个终端
pnpm smoke:web
```

说明：`pnpm smoke:web` 默认访问 `http://localhost:8888`，要求前端服务已经可访问。

方式二：需要一键复现。

```bash
pnpm smoke:web:standalone
```

该命令会自动启动 `pnpm dev:web`，等待服务就绪后执行 `pnpm smoke:web`，结束后自动退出。

## 关键文档

- `docs/ai-hub-unified.md`：统一方案与阶段性边界
- `docs/ai-hub-design.md`：控制台设计说明
- `docs/ai-hub-orchestrator-plan.md`：CLI 编排规划
- `AGENTS.md`：仓库协作与 Agent 改动规则

## 协作说明

- 所有会进入 Git 的改动，都要先在 `agent-tasks/` 中登记任务
- 提交信息需遵循 `type(scope): 中文描述`，并在提交正文中包含 `- Agent: <名称>`
- 构建产物 `.next-dev`、`.next-prod`、`*.tsbuildinfo` 不应提交
