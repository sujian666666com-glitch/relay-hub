# Relay Hub

本地 AI 工具统一管理、观测与编排平台。当前仓库采用 `pnpm + Turborepo` monorepo，包含 `core`、`web`、`cli` 三个包，面向单用户、本机运行场景，统一管理 `Claude`、`Codex`、`OpenClaw`、`Hermes` 四类 Runtime。**当前第三阶段已经完成**，主线能力是“真实数据采集 + SQLite 增量索引 + 实时监控 + Relay 编排闭环 + Web 真数据控制台 + 自动验收”。

## 第三阶段完成态

- 状态：第二阶段、第三阶段均已完成，并分别通过 `pnpm verify:phase2` / `pnpm verify:phase3`
- 当前主入口：`relay-hub sync`、`relay-hub ls`、`relay-hub sessions`、`relay-hub inspect <runtime>`、`relay-hub relay *`
- 当前真数据页面：`/dashboard`、`/sessions`、`/artifacts`、`/monitor`、`/relay`
- 当前数据库：`~/.relay-hub/relay-hub.db`
- 当前阶段目标外：Analytics 真数据化、统一聊天、多模型对比

## 这是什么

Relay Hub 不是一个新的 AI 聊天产品，而是一个面向本机工作流的“统一控制层”。

它的目标是把你本机上多个 AI 编码助手和 agent runtime 拉到同一个观察面里，让你能在一个地方看清：

- 哪些 Runtime 已安装、在线还是离线
- 最近有哪些会话、任务、资产和运行事件
- 不同工具的数据如何用统一模型组织起来
- 后续是否能进一步做任务接力、自动编排和分析

如果把 `Claude Code`、`Codex`、`OpenClaw`、`Hermes` 看作多个分散运行的 worker，那么 Relay Hub 做的事情就是：

- 统一采集
- 统一索引
- 统一观测
- 为后续统一编排留接口

## 有什么用

当你本机同时跑多个 AI 工具时，常见问题不是“没有能力”，而是“能力太分散”：

- 会话记录散落在不同目录、不同文件格式里
- 资产（prompt、skill、flow、agent、log）没有统一入口
- 某个 runtime 是否在线、最近有没有变化，要靠人手动翻目录或进程
- 想做跨工具排查、比对和后续接力时，没有统一的数据底座

Relay Hub 当前阶段解决的就是这些基础问题：

- 把 4 类 Runtime 的 sessions / artifacts 收敛到统一模型
- 把数据写进本地 SQLite，支持增量同步
- 提供 Web 控制台直接查看 `/sessions`、`/artifacts`、`/monitor`、`/relay`
- 提供 CLI 接力命令和 `pnpm verify:phase2` / `pnpm verify:phase3` 这类可执行入口，方便验证真实链路

换句话说，它现在最主要的价值是：

- 帮你把“本机多个 AI runtime 的碎片信息”整理成一套可查询、可验证、可继续扩展的本地操作系统底座

## 适合谁

这个项目更适合下面这类用户：

- 本机长期同时使用多个 AI 编码工具的人
- 想把 agent / prompt / skill / flow 这些资产统一管理的人
- 需要对本机 AI runtime 做观测、排障和验收的人
- 后续想继续做任务接力、自动编排、统一分析的人

如果你只是单独使用某一个 AI 聊天工具，而不关心本地 runtime、资产索引或跨工具协同，那 Relay Hub 当前阶段可能不是你的主要入口。

## 当前状态

- 第二阶段与第三阶段已经完成，当前基线以“真实会话/资产索引 + SQLite 持久化 + 实时监控 + Relay 编排闭环 + Web 真数据页 + 自动验收” 为主
- Web 当前 UI 基线仍是纯 CSS：`globals.css` + CSS Variables + 自定义组件，不以 Tailwind / shadcn 为当前必备依赖
- 前端默认开发地址是 `http://localhost:8888`
- 当前本地索引数据库默认落在 `~/.relay-hub/relay-hub.db`

## 当前已交付

- 4 个 Runtime 的统一 `discover()` 接入：`claude`、`codex`、`openclaw`、`hermes`
- 4 个 Runtime 的真实 `listSessions()` / `listArtifacts()` 采集
- SQLite `sessions` / `artifacts` / `events` / `sync_cursor` 四表与增量索引
- `relay-hub sync` CLI，同步真实会话与资产到本地库
- Web 控制台真实数据页面与 API：`/dashboard`、`/sessions`、`/artifacts`、`/monitor`
- `/api/monitor/stream` SSE 通道与 `status_change` 实时推送
- SQLite `relay_jobs` / `relay_steps` / `handoff_packets` 三表与 `RelayService` 状态机
- CLI 编排入口：`relay-hub ls`、`relay-hub sessions`、`relay-hub inspect <runtime>`、`relay-hub relay new/next/show`
- `/api/relay`、`/api/relay/[jobId]` 与 `/relay` 真数据页面
- Runtime 总览验收链路：`pnpm verify:phase1:runtimes`
- Web smoke 验收链路：`pnpm smoke:web` 与 `pnpm smoke:web:standalone`
- 第二阶段自动验收链路：`pnpm verify:phase2`
- 第三阶段自动验收链路：`pnpm verify:phase3`
- Sessions/Artifacts 日期反序列化与 OpenClaw 明显噪音会话过滤已纳入当前基线回归

## 当前边界

第三阶段完成，不等于后续规划全部实现。当前仍有这些明确边界：

- Relay 的写操作当前只走 CLI，不提供 Web 侧创建/推进表单
- `/analytics` 页面仍使用 mock 数据展示，不属于当前真数据交付范围
- 统一聊天、多模型对比、自动调用外部 runtime 执行任务仍在后续规划中
- README、任务板与 `pnpm verify:phase2` / `pnpm verify:phase3` 是判断当前完成态的主要真相源

## 仓库结构

| 路径 | 说明 |
|---|---|
| `packages/core` | 领域模型、Adapter 抽象、Runtime discovery、SQLite 相关能力 |
| `packages/web` | Next.js 15 控制台；`dashboard` / `sessions` / `artifacts` / `monitor` / `relay` 已接真数据 |
| `packages/cli` | Commander.js 入口；已落地 `sync` / `ls` / `sessions` / `inspect` / `relay *` |
| `scripts` | Phase 1 / Phase 2 验收与 smoke 脚本 |
| `docs` | 统一方案、设计说明与编排计划 |
| `agent-tasks` | Agent 任务总板、任务详情与排行榜 |
| `reports` | 各 Agent 实施报告 |

## 环境要求

- `Node.js >= 22`
- `pnpm >= 8.15.9`

说明：

- 当前 SQLite 运行层使用 Node 22 自带的 `node:sqlite`
- 运行 `build`、`sync`、`verify:phase2`、`verify:phase3` 时会看到 ExperimentalWarning，这是当前 Node 22 的正常提示，不影响本仓库能力

安装依赖：

```bash
pnpm install
```

## 快速开始

推荐按当前完成态的方式使用：

```bash
pnpm install
pnpm exec tsx packages/cli/src/index.ts sync
pnpm dev:web
```

如果只是做完整验收，不想手动拆步骤，直接执行：

```bash
pnpm verify:phase2
pnpm verify:phase3
```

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
| `pnpm verify:phase2` | 跑两轮 `sync`、检查 SQLite 覆盖、启动临时 Web 并验证 smoke + SSE |
| `pnpm verify:phase3` | 用临时数据库跑 `sync -> relay new -> relay next -> relay next -> relay show -> Web/API` 闭环 |
| `pnpm verify:web:bundle` | 验证生产构建 bundle 可加载 |

说明：

- 当前 CLI 已具备只读概览与 Relay 接力命令，写操作仍以 CLI 为唯一入口
- 当前阶段是否“真的完成”，以 `pnpm verify:phase2` 和 `pnpm verify:phase3` 结果为准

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

### 第二阶段收官验收

```bash
pnpm verify:phase2
```

该命令会执行两轮 `relay-hub sync`，检查 SQLite 中 `sessions` / `artifacts` 的 runtime 覆盖与增量结果，再启动临时 Web 实例验证页面/API smoke 与 `/api/monitor/stream` SSE 首包。

### 第三阶段编排闭环验收

```bash
pnpm verify:phase3
```

该命令会使用临时数据库执行一次完整接力闭环：先跑 `relay-hub sync`，再创建 `claude -> codex -> openclaw` 三段 route 的 relay job，连续推进两次，校验 `relay_jobs` / `relay_steps` / `handoff_packets` 三表状态，最后启动临时 Web 验证 `/api/relay`、`/api/relay/[jobId]` 和 `/relay?jobId=...`。

## 当前推荐使用方式

1. 先跑一次 `pnpm exec tsx packages/cli/src/index.ts sync`，把本机 4 个 Runtime 的会话/资产同步到 SQLite。
2. 再执行 `pnpm dev:web`，从 `/dashboard`、`/sessions`、`/artifacts`、`/monitor`、`/relay` 看真实数据。
3. 如果要做接力任务，使用 `relay-hub relay new`、`relay-hub relay next <jobId>`、`relay-hub relay show <jobId>`。
4. 需要确认当前完成态时，直接跑 `pnpm verify:phase2` 和 `pnpm verify:phase3`。

## 关键文档

- `docs/ai-hub-unified.md`：统一方案与阶段性边界
- `docs/ai-hub-design.md`：控制台设计说明
- `docs/ai-hub-orchestrator-plan.md`：CLI 编排规划
- `AGENTS.md`：仓库协作与 Agent 改动规则

## 协作说明

- 所有会进入 Git 的改动，都要先在 `agent-tasks/` 中登记任务
- 提交信息需遵循 `type(scope): 中文描述`，并在提交正文中包含 `- Agent: <名称>`
- 构建产物 `.next-dev`、`.next-prod`、`*.tsbuildinfo` 不应提交
