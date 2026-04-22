# AI Hub - 统一 AI 工具管理、观测与编排平台

> 本文档由 `ai-hub-design.md`（可视化仪表盘方案）和 `ai-hub-orchestrator-plan.md`（串行接力编排方案）合并而成。
> 策略：**观测优先、编排渐进**。v1 聚焦统一观测 + 会话索引 + 串行接力，v2 再开放统一聊天与多模型对比。

## 需求摘要

构建一个面向个人重度用户的本地 AI 管理平台，统一管理、监控、可视化并编排本机上的多个 AI 编码助手（Claude Code、Codex CLI、OpenClaw、Hermes）。

本方案不替代这些工具本身，而是在其之上建立统一的观测、索引、任务交接与结果追踪能力。采用双入口设计（Web 控制台 + CLI 编排器），以渐进式策略从监控仪表盘演进为协作编排平台。

## 方案定位

- **统一观测层**：统一查看各 AI 工具的安装状态、运行状态、会话、日志、技能、任务与配置
- **中度控制层**：支持有限、安全、显式触发的动作，不做深度托管
- **串行接力层**：支持一个任务在 Claude、Codex、OpenClaw、Hermes 之间按步骤交接，记录完整链路

第一版以"本地单用户、本机运行、轻编排"为边界，不做自动自治协作，不做多人共享，不做跨机器部署。

## 核心原则

1. **本地优先** — 所有索引、元数据、任务链路和可视化都保存在本地，不依赖云端控制服务
2. **多源采集** — 不假设所有工具都有稳定 API，统一采用多通道采集（文件态 → 进程态 → 命令态 → 协议态）
3. **统一抽象** — UI 与 CLI 不直接依赖各工具的原始目录结构，而是通过统一领域模型访问
4. **显式协作** — 第一版只做"串行接力"，不做自动路由，不做并行自治
5. **安全降级** — 任一工具采集失败、目录结构变化、进程缺失时，系统整体仍应可用

## 产品形态

采用双入口设计，主次明确：

- **Web 控制台**（主观测入口）：查看状态、会话、日志、技能、任务链路和分析面板
- **CLI 编排器**（主协作入口）：发起任务接力、生成 handoff packet、推进下一步、查看接力结果

---

## 技术栈

| 层 | 选型 | 理由 |
|---|---|---|
| 框架 | Next.js 15 (App Router) | SSR/SSG、API Routes、Server Actions，未来可扩展为 Web 服务 |
| 语言 | TypeScript (strict) | 类型安全，统一数据模型 |
| UI | Phase 1 采用纯 CSS（CSS Variables + `globals.css` 工具类） | 与当前 `packages/web` 已落地实现保持一致，后续如需 Tailwind/shadcn 再单独立项 |
| 状态 | Zustand + React Query | Zustand 管理全局 UI 状态，React Query 管理服务端数据缓存 |
| 实时 | Server-Sent Events (SSE) | 数据推送（v1 仅用 SSE，v2 按需引入 WebSocket） |
| 数据库 | SQLite (better-sqlite3) | 本地优先，零配置，与各工具的 SQLite 数据兼容 |
| 图表 | Recharts | 与 React 生态集成好 |
| CLI | Commander.js | CLI 编排入口 |
| 进程 | Node.js child_process + ps | 探测 AI 工具运行状态 |
| 构建 | Turborepo | Web + CLI 双包 monorepo，共享 core 层 |

---

## 第一阶段 UI 基线（权威说明）

- 第一阶段 Web UI 以 `packages/web/src/app/globals.css`、CSS Variables 与自定义 React 组件为权威基线。
- 当前仓库未引入 Tailwind CSS、shadcn/ui，也不存在对应配置文件，因此不将其视为第一阶段必备依赖。
- 若后续决定迁移到 Tailwind/shadcn，需作为独立任务补齐依赖、主题、组件迁移与文档，不回溯定义为当前阶段未完成项。

## 统一领域模型

核心抽象，上层 UI / CLI 永远不关心数据来自哪个工具的哪个目录。

### RuntimeSnapshot

表示某个 AI 工具的当前快照：

```ts
interface RuntimeSnapshot {
  runtimeId: "claude" | "codex" | "openclaw" | "hermes";
  status: "running" | "idle" | "stopped" | "degraded";
  version: string;
  installPath: string;
  capabilities: string[];
  lastActiveAt: Date;
  sourceAvailability: Record<string, boolean>; // 各采集层是否可用
  configSummary: Record<string, unknown>;
}
```

### SessionSummary

表示跨工具统一的会话摘要：

```ts
interface SessionSummary {
  sourceRuntime: string;
  sessionId: string;
  title: string;
  cwd: string;
  projectPath: string;
  startedAt: Date;
  lastActiveAt: Date;
  messageCount: number;
  tags: string[];
}
```

### ArtifactRef

统一资产引用（合并 SkillRef / PromptRef / TaskRef）：

```ts
interface ArtifactRef {
  type: "skill" | "prompt" | "file" | "task" | "config" | "log" | "output";
  sourceRuntime: string;
  path: string;
  name: string;
  description: string;
  relatedSessionId?: string;
  relatedJobId?: string;
  createdAt: Date;
  lastUsedAt?: Date;
  metadata: Record<string, unknown>;
}
```

### EventRecord

统一事件记录：

```ts
interface EventRecord {
  timestamp: Date;
  sourceRuntime: string;
  eventType: "tool_call" | "message" | "error" | "status_change" | "session_start" | "session_end";
  summary: string;
  sessionId?: string;
  rawPreview: Record<string, unknown>; // 脱敏后
}
```

### RelayJob

跨 AI 串行接力任务：

```ts
interface RelayJob {
  jobId: string;
  goal: string;
  status: "pending" | "in_progress" | "completed" | "failed" | "cancelled";
  createdAt: Date;
  updatedAt: Date;
  steps: RelayStep[];
  artifacts: ArtifactRef[];
  timeline: EventRecord[];
}
```

### RelayStep

接力中的一个步骤：

```ts
interface RelayStep {
  stepId: string;
  fromRuntime: string;
  toRuntime: string;
  handoffPacket: HandoffPacket;
  expectedOutput: string;
  actualOutput?: string;
  status: "pending" | "in_progress" | "completed" | "failed";
  startedAt?: Date;
  finishedAt?: Date;
}
```

### HandoffPacket

交接包（第一版固定结构，避免实现期再做产品决策）：

```ts
interface HandoffPacket {
  task_summary: string;
  current_state: string;
  constraints: string[];
  files_or_paths: string[];
  previous_outputs: string[];
  next_expected_output: string;
  operator_note?: string;
}
```

---

## 适配器接口

定义统一的 RuntimeAdapter 接口，各工具实现自己的 adapter：

```ts
interface RuntimeAdapter {
  /** 发现工具安装状态与基本信息 */
  discover(): Promise<RuntimeSnapshot | null>;
  /** 列出会话 */
  listSessions(): Promise<SessionSummary[]>;
  /** 读取单个会话详情 */
  readSession(sessionId: string): Promise<SessionSummary | null>;
  /** 列出资产 */
  listArtifacts(filter?: { sessionId?: string; type?: string }): Promise<ArtifactRef[]>;
  /** 健康检查 */
  health(): Promise<{ status: string; details?: Record<string, unknown> }>;

  // --- v2 扩展 ---
  /** 执行有限动作（可选） */
  runAction?(action: RuntimeAction): Promise<ActionResult>;
  /** 发送消息并获取流式响应（v2 聊天） */
  sendMessage?(sessionId: string, message: string): AsyncIterable<Chunk>;
}
```

说明：
- `discover`、`listSessions`、`listArtifacts`、`health` 为 v1 必做
- `runAction` 为可选，仅对支持中度控制的 runtime 开放
- `sendMessage` 为 v2 统一聊天扩展
- Claude、Codex 在 v1 主要是观测型 adapter
- OpenClaw、Hermes 逐步扩展为强 runtime adapter

---

## 数据采集架构（4 层）

### 第 1 层：目录发现器

判断各工具是否已安装，定位数据目录：

- `~/.claude/` → Claude Code
- `~/.codex/` → Codex CLI
- `~/.openclaw/` → OpenClaw
- `~/.hermes/` → Hermes Agent

### 第 2 层：只读索引器

建立 session、log、skill、prompt、task 的索引，只存摘要和路径：

| 工具 | 采集内容 | 数据源 |
|------|---------|--------|
| Claude | 会话列表、项目、history.jsonl、settings、skills、hooks | `~/.claude/sessions/`, `~/.claude/history.jsonl`, `~/.claude/projects/` |
| Codex | 会话索引、history、prompts、skills、SQLite 日志 | `~/.codex/session_index.jsonl`, `~/.codex/logs_2.sqlite`, `~/.codex/prompts/` |
| OpenClaw | agents、tasks (SQLite)、flows、skills、workspace 文档、logs | `~/.openclaw/agents/`, `~/.openclaw/tasks/runs.sqlite`, `~/.openclaw/skills/` |
| Hermes | sessions、skills、config、state.db、cron、gateway、memory | `~/.hermes/sessions/`, `~/.hermes/state.db`, `~/.hermes/skills/` |

说明：
- Hermes 数据源可能不稳定，v1 先按配置态、CLI 可达性接入
- 不复制整份原始内容，只保存摘要、路径和脱敏元数据

### 第 3 层：运行时探测器

通过 `ps` 等探测哪些 AI 当前活着，区分多种状态：

| 状态 | 含义 |
|------|------|
| running | 进程存在且活跃 |
| idle | 已安装但未运行 |
| stopped | 未安装或已卸载 |
| degraded | 运行异常 / 多实例冲突 |

探测目标：
- Claude: 进程名 `claude`
- Codex: 进程名 `codex`, `codex app-server`
- OpenClaw: 进程名 `openclaw-gateway`, `openclaw-node`
- Hermes: 进程名 `hermes`, `tirith` 及相关派生进程

### 第 4 层：协议态/集成态（v2）

作为后续增强层，v1 预留接口但不实现：

- OpenClaw Gateway WebSocket (`ws://localhost:18789`)
- Hermes CLI / Gateway / ACP adapter
- Claude Code hooks / MCP bridge
- Codex app-server API

---

## 数据库设计

使用 SQLite，表结构围绕"索引与交接"设计：

| 表 | 用途 |
|---|------|
| `runtimes` | 工具注册表 |
| `runtime_snapshots` | 工具状态快照（时序） |
| `sessions_index` | 统一会话索引 |
| `artifacts_index` | 统一资产索引 |
| `event_records` | 统一事件记录 |
| `relay_jobs` | 接力任务 |
| `relay_steps` | 接力步骤 |
| `handoff_packets` | 交接包 |

规则：
- 不把原始大日志全文入库
- 只存摘要、路径、偏移量、时间戳、脱敏后的元数据
- 交接包和接力时间线作为系统自有核心数据持久化

---

## 项目结构

```text
/Users/ik/Desktop/team/
├── packages/
│   ├── core/                           # 共享核心层
│   │   ├── adapters/                   # 统一适配器层
│   │   │   ├── base.ts                 # RuntimeAdapter 接口
│   │   │   ├── claude-adapter.ts
│   │   │   ├── codex-adapter.ts
│   │   │   ├── openclaw-adapter.ts
│   │   │   └── hermes-adapter.ts
│   │   ├── collectors/                 # 数据采集层
│   │   │   ├── discovery.ts            # 目录发现器
│   │   │   ├── process-scanner.ts      # 进程探测器
│   │   │   ├── indexer.ts              # 统一索引器
│   │   │   └── redaction.ts            # 脱敏工具
│   │   ├── models/                     # 统一领域模型
│   │   │   ├── runtime.ts              # RuntimeSnapshot
│   │   │   ├── session.ts              # SessionSummary
│   │   │   ├── artifact.ts             # ArtifactRef
│   │   │   ├── event.ts                # EventRecord
│   │   │   ├── relay.ts                # RelayJob, RelayStep, HandoffPacket
│   │   │   └── index.ts               # 统一导出
│   │   ├── db/                         # SQLite
│   │   │   ├── schema.ts
│   │   │   ├── migrate.ts
│   │   │   └── index.ts
│   │   └── services/                   # 业务逻辑
│   │       ├── runtime.service.ts      # 扫描调度
│   │       ├── session.service.ts      # 会话索引
│   │       ├── artifact.service.ts     # 资产索引
│   │       ├── relay.service.ts        # 接力编排
│   │       └── analytics.service.ts    # 分析计算
│   ├── web/                            # Next.js Web 控制台
│   │   ├── src/
│   │   │   ├── app/                    # App Router
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── page.tsx            # Dashboard
│   │   │   │   ├── monitor/page.tsx    # 实时监控
│   │   │   │   ├── sessions/page.tsx   # 统一会话
│   │   │   │   ├── artifacts/page.tsx  # 资产管理
│   │   │   │   ├── relay/page.tsx      # 接力任务
│   │   │   │   ├── analytics/page.tsx  # 用量分析
│   │   │   │   └── api/
│   │   │   │       ├── runtimes/route.ts
│   │   │   │       ├── sessions/route.ts
│   │   │   │       ├── artifacts/route.ts
│   │   │   │       ├── relay/route.ts
│   │   │   │       ├── status/route.ts     # SSE
│   │   │   │       └── analytics/route.ts
│   │   │   ├── components/             # 基于 React + 全局 CSS 的 UI 组件
│   │   │   │   ├── layout/             # 布局组件
│   │   │   │   ├── dashboard/          # 仪表盘组件
│   │   │   │   ├── monitor/            # 监控组件
│   │   │   │   ├── sessions/           # 会话组件
│   │   │   │   ├── artifacts/          # 资产组件
│   │   │   │   ├── relay/              # 接力组件
│   │   │   │   └── analytics/          # 分析图表组件
│   │   │   ├── hooks/                  # React hooks
│   │   │   ├── lib/                    # 工具函数
│   │   │   └── store/                  # Zustand stores
│   │   ├── package.json
│   │   ├── next.config.ts
│   │   └── tsconfig.json
│   └── cli/                            # CLI 编排器
│       ├── src/
│       │   ├── index.ts                # 入口
│       │   └── commands/
│       │       ├── sync.ts             # relay-hub sync
│       │       ├── ls.ts               # relay-hub ls
│       │       ├── sessions.ts         # relay-hub sessions
│       │       ├── inspect.ts          # relay-hub inspect <runtime>
│       │       └── relay.ts            # relay-hub relay new/next/show
│       └── package.json
├── docs/                               # 文档
├── turbo.json                          # Turborepo 配置
├── package.json                        # Root package.json
├── tsconfig.json                       # Root TypeScript 配置
└── .env.local
```

---

## CLI 命令

当前已落地以下命令：

| 命令 | 功能 |
|------|------|
| `relay-hub sync` | 同步 4 个 runtime 的会话与资产到本地 SQLite |
| `relay-hub ls` | 查看 runtime 概览（安装状态、版本、在线状态） |
| `relay-hub sessions` | 查看跨工具最近会话 |
| `relay-hub inspect <runtime>` | 查看某个 runtime 的详细状态、路径、能力与健康信息 |
| `relay-hub relay new --goal ... --route ... --step-output ...` | 创建串行接力任务并生成首个 HandoffPacket |
| `relay-hub relay next <jobId> --actual-output ...` | 完成当前步骤，为下一步生成 handoff packet 并推进 |
| `relay-hub relay show <jobId>` | 查看任务链路、产物、状态时间线 |

---

## Web 页面规划

| 页面 | v1 | v2 | 描述 |
|------|----|----|------|
| Dashboard | ✅ | 增强 | Runtime 状态卡片 + 最近会话 + 最近接力任务 |
| Monitor | ✅ | — | 实时状态面板（在线/离线/活跃） |
| Sessions | ✅ | — | 跨工具会话列表与筛选 |
| Artifacts | ✅ | — | prompts / skills / tasks / logs 统一视图 |
| Relay | ✅（真数据） | — | 接力任务时间线与 HandoffPacket 预览 |
| Analytics | ⚠️ 当前 mock | 增强 | 用量统计、成本估算、活跃趋势 |
| Chat | ❌ | ✅ | 统一聊天入口，streaming 响应 |
| Compare | ❌ | ✅ | 多模型并行对比，投票/评分 |

---

## 实施阶段

### Phase 1：项目骨架 + 目录发现 + Runtime 总览（Day 1-2）

**目标**: 项目搭建 + 数据模型 + 工具发现 + Dashboard

1. 初始化 Turborepo 项目（packages/core, packages/web, packages/cli）
2. 初始化 Next.js 15（TypeScript + App Router）
3. 使用 `globals.css` 建立纯 CSS 暗色主题与基础布局工具类（不引入 Tailwind/shadcn 依赖）
4. 实现统一领域模型（packages/core/models/）
5. 实现 RuntimeAdapter 基础接口（packages/core/adapters/base.ts）
6. 实现目录发现器（packages/core/collectors/discovery.ts）
   - 检测 `~/.claude/`, `~/.codex/`, `~/.openclaw/`, `~/.hermes/` 是否存在
   - 读取各工具的基本配置 (version, capabilities)
7. 实现 4 个 adapter 的 `discover()` 方法
8. 建立 SQLite 数据库骨架（runtimes, runtime_snapshots 表）
9. 实现 `/api/runtimes` API Route
10. 构建 Dashboard 页面 — 4 个 runtime 状态卡片

**验收标准**:
- [ ] 打开 Dashboard 能看到 4 个工具的安装/运行状态
- [ ] 已安装的工具显示版本号和路径
- [ ] 未安装的工具显示"未检测到"
- [ ] 暗色主题，响应式布局

### Phase 2：统一索引 + 实时监控（Day 3-5）

**目标**: 采集各工具会话/资产历史 + 进程实时探测

11. 实现进程扫描器（packages/core/collectors/process-scanner.ts）
    - `ps aux | grep` 探测各工具进程
    - 提取 PID、启动时间、关联 cwd
12. 实现 4 个 adapter 的 `listSessions()` 和 `listArtifacts()`（*可并行开发*）
    - Claude: 解析 sessions 目录 + history.jsonl + skills
    - Codex: 解析 session_index.jsonl + logs_2.sqlite + prompts
    - OpenClaw: 解析 tasks/runs.sqlite + agents + skills + flows
    - Hermes: 解析 session JSON + config.yaml + skills
13. 实现统一索引器（packages/core/collectors/indexer.ts）— 增量索引到 SQLite
14. 实现脱敏工具（packages/core/collectors/redaction.ts）
15. 建立 sessions_index、artifacts_index、event_records 表
16. 实现 `/api/sessions`、`/api/artifacts` API
17. 实现 `/api/status` SSE 端点 — 推送进程状态变化
18. 构建 Monitor 页面 — 实时状态面板
19. 构建 Sessions 页面 — 跨工具会话列表（筛选、搜索、排序）
20. 构建 Artifacts 页面 — prompts/skills/tasks/logs 统一视图

**验收标准**:
- [ ] 能看到 4 个工具的实时在线状态（自动刷新）
- [ ] 统一的会话历史列表，标识来源工具，按时间排序
- [ ] 点击会话可查看基本信息（标题、时间、项目路径、消息数）
- [ ] 技能/提示/任务按工具和类型分类展示
- [ ] 新增会话后能增量索引（不需要全量扫描）

### Phase 3：CLI + 串行接力（Day 6-8，已于 2026-04-22 完成）

**目标**: CLI 编排入口 + RelayJob 跨工具串行接力

21. 搭建 CLI 框架（packages/cli/）— 与 Web 共用 core 层
22. 实现 `relay-hub ls` — 查看 runtime 概览
23. 实现 `relay-hub sessions` — 查看最近跨工具会话
24. 实现 `relay-hub inspect <runtime>` — 查看详细状态
25. 实现 RelayJob/RelayStep/HandoffPacket 数据库表
26. 实现 relay.service.ts — 接力任务 CRUD + 状态机
27. 实现 `relay-hub relay new` — 创建接力任务并生成首个 HandoffPacket
28. 实现 `relay-hub relay next <jobId>` — 推进下一步
29. 实现 `relay-hub relay show <jobId>` — 查看任务时间线
30. 实现 `/api/relay` API
31. 构建 Relay 页面 — 接力任务列表 + 时间线 + HandoffPacket 预览

**验收标准**:
- [x] CLI 能列出 runtime、会话信息
- [x] 能创建接力任务，完成至少 2 步 A→B 交接
- [x] Web 页面展示接力时间线
- [x] HandoffPacket 结构完整可读

### Phase 4：用量分析（Day 9-10）

**目标**: 可视化使用统计和成本估算

32. 扩展 adapter 提取用量数据（*各 adapter 可并行*）
    - Claude: 从 sessions 提取 token 使用量（如可用）
    - Codex: 从 SQLite 日志提取交互统计
    - OpenClaw: 从 tasks/runs 提取任务执行统计
    - Hermes: 从 sessions 提取模型调用统计
33. 实现 analytics.service.ts
    - 按工具统计使用频率（每日/每周/每月）
    - Token 消耗估算
    - 成本估算（基于公开定价）
    - 活跃时段热力图
    - 项目维度统计
34. 实现 `/api/analytics` API
35. 构建 Analytics 页面
    - 总览卡片（总交互数、总 token、估算成本）
    - 工具使用分布饼图
    - 每日活跃度折线图
    - 项目维度柱状图

**验收标准**:
- [ ] 总览卡片显示 4 个工具的汇总统计
- [ ] 能按工具筛选查看单独统计
- [ ] 时间维度图表支持 7 天 / 30 天 / 全部
- [ ] 成本估算基于公开定价，可手动调整

### Phase 5（v2，独立立项）：统一聊天 + 多模型对比

- 明确不纳入 v1
- 需等 v1 稳定后，评估各工具 CLI/Gateway/App Server 交互能力后再立项
- 扩展 RuntimeAdapter 的 `sendMessage()` 接口
- 独立设计聊天路由与 streaming 架构
- 构建多模型对比页面（并排展示、响应时间对比、用户投票/评分）

---

## 优化设计

### 1. 插件化 Adapter 注册

将 adapter 做成插件机制（动态注册），未来添加新 AI 工具（如 Cursor、Aider、Continue）时，只需新增一个 adapter 文件，无需改动核心代码。

```ts
// packages/core/adapters/registry.ts
const adapterRegistry = new Map<string, RuntimeAdapter>();

export function registerAdapter(name: string, adapter: RuntimeAdapter) {
  adapterRegistry.set(name, adapter);
}

export function getAdapter(name: string): RuntimeAdapter | undefined {
  return adapterRegistry.get(name);
}

export function getAllAdapters(): Map<string, RuntimeAdapter> {
  return adapterRegistry;
}
```

可用 Convention-based auto-discovery（扫描 `adapters/` 目录自动加载）或显式注册表，降低新增工具的接入成本。

### 2. 事件总线 + 文件监听

替代轮询，用 chokidar 对各工具数据目录做文件变更监听，通过内部事件总线驱动增量索引：

```ts
// packages/core/collectors/watcher.ts
import chokidar from "chokidar";
import { eventBus } from "../lib/event-bus";

export function watchRuntimeDirs(dirs: string[]) {
  const watcher = chokidar.watch(dirs, {
    ignoreInitial: true,
    depth: 3,
    persistent: true,
  });

  watcher.on("change", (path) => {
    eventBus.emit("file:changed", { path, timestamp: Date.now() });
  });

  watcher.on("add", (path) => {
    eventBus.emit("file:added", { path, timestamp: Date.now() });
  });
}
```

减少 CPU 空转，提升实时性。

### 3. HandoffPacket 模板化

提供可自定义的 HandoffPacket 模板，不同场景可定制交接结构：

| 模板 | 适用场景 | 特有字段 |
|------|---------|---------|
| `code-review` | 代码审查接力 | `diff_summary`, `review_focus` |
| `feature-dev` | 功能开发接力 | `spec_ref`, `test_requirements` |
| `bug-fix` | 缺陷修复接力 | `reproduction_steps`, `error_logs` |
| `default` | 通用 | 标准 HandoffPacket 字段 |

### 4. 数据过期与归档策略

防止 SQLite 随时间膨胀：

- 自动归档超过 N 天（默认 90 天）的会话索引到 `archive.sqlite`
- 压缩或清理过期事件记录
- 提供手动清理入口（CLI: `ai gc`，Web: 设置页）
- 保留 relay_jobs 完整记录（不自动清理，用户手动归档）

### 5. 健康检查增强

除进程探测外，增加：

- **磁盘空间监控**：各工具数据目录占用大小
- **配置完整性校验**：API key 是否设置、必要配置项是否存在
- **版本兼容性检查**：检测工具版本是否在支持范围内
- **连通性检查**：v2 协议态下检测 WebSocket/API 端点可达性

### 6. 导出与分享

- RelayJob 可导出为 Markdown / JSON
- 会话摘要可导出
- 为后续多人协作打基础
- CLI: `ai relay export <jobId> --format md`

### 7. 通知机制

- 工具状态变化通知（上线/离线/异常）
- 接力任务步骤完成通知
- 可通过 macOS Notification Center 或终端提示推送
- 可配置通知级别（silent / normal / verbose）

---

## 风险与缓解

| 风险 | 影响 | 缓解措施 |
|------|------|---------|
| 工具目录结构不稳定 | 采集失败 | 版本检测 + adapter 隔离 + 局部降级 + schema 验证 |
| 敏感数据泄露 (API key、token) | 安全 | 采集层自动脱敏 + DB 只存摘要 + UI 层二次过滤 |
| 全量历史索引性能 | 首次加载慢 | 增量索引 + 后台渐进式扫描 + 大文件只做摘要 |
| Hermes 数据源不稳定 | 部分功能不可用 | v1 先按配置态/CLI 可达性接入，不提前假设完整目录结构 |
| CLI 与 Web 代码重复 | 维护成本高 | Turborepo monorepo + 共用 core 层（adapters/services/db） |
| 统一聊天适配复杂度过高 | 拖慢 v1 交付 | 从 v1 中移除，作为 v2 独立立项 |

---

## 决策记录

| 决策 | 理由 |
|------|------|
| v1 不含统一聊天和多模型对比 | 降低首版复杂度，聚焦核心价值（观测 + 接力） |
| `RuntimeSnapshot.status` 用枚举替代布尔值 | `running/idle/stopped/degraded` 比 `online: boolean` 表达力更强 |
| `SkillRef/PromptRef/TaskRef` 合并入 `ArtifactRef` | 减少模型数量，用 `type` 字段区分即可 |
| CLI 与 Web 共用后端逻辑层 | 避免逻辑重复，Turborepo 保证构建隔离 |
| 串行接力为 v1 核心差异化能力 | 区别于纯监控工具，解决跨工具上下文割裂的实际痛点 |
| SSE 替代 WebSocket（v1） | v1 场景不需要双向通信，SSE 更简单 |
| Turborepo monorepo | Web + CLI 双包共享 core 层的最佳实践 |

---

## 验收场景

1. 能发现本机上至少 3 个真实 AI 工具来源
2. 能区分"已安装但未运行"和"当前活跃"
3. 能聚合展示最近会话，且带来源 runtime 和项目路径
4. 能查看跨工具 prompts、skills、tasks、logs 的统一索引
5. 能创建一个 RelayJob，并完成至少一次从 A 到 B 的接力
6. 能在任务时间线中看见每一步的输入摘要、产物引用和状态
7. CLI 和 Web 展示的数据一致
8. 用量分析页面能按工具和时间维度展示统计图表
