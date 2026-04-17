# AI Hub - 统一 AI 工具管理与可视化平台

## 需求摘要

构建一个统一的桌面/网页平台，用于管理、监控和可视化本机上的多个 AI 编码助手（Claude Code、Codex CLI、OpenClaw、Hermes），采用渐进式策略从监控仪表盘逐步演进为协作编排平台。

## 技术栈

| 层 | 选型 | 理由 |
|---|---|---|
| 框架 | Next.js 15 (App Router) | SSR/SSG、API Routes、Server Actions，未来可扩展为 Web 服务 |
| 语言 | TypeScript (strict) | 类型安全，统一数据模型 |
| UI | Phase 1 采用纯 CSS（CSS Variables + `globals.css` 工具类） | 与当前 `packages/web` 实现一致，零额外 UI 依赖，先完成第一阶段 Runtime 总览 |
| 状态 | Zustand + React Query | Zustand 管理全局 UI 状态，React Query 管理服务端数据缓存 |
| 实时 | Server-Sent Events (SSE) + WebSocket | SSE 用于数据推送，WebSocket 用于交互式通信 |
| 数据库 | SQLite (better-sqlite3) | 本地优先，零配置，与各工具的 SQLite 数据兼容 |
| 图表 | Recharts | 与 React 生态集成好，openclaw-office 已验证 |
| 进程 | Node.js child_process + ps | 探测 AI 工具运行状态 |
| 数据采集 | 分层采集器架构 | 文件态 → 进程态 → 命令态 → 协议态，按优先级递进 |

### 第一阶段 UI 基线说明

- `packages/web` 当前未引入 Tailwind CSS、shadcn/ui 或对应配置文件，已落地页面统一使用 `src/app/globals.css` 与 React 组件实现暗色主题。
- 因此，第一阶段的权威 UI 基线以“纯 CSS + 自定义组件” 为准；若后续要迁移到 Tailwind/shadcn，需作为独立后续任务立项，不视为当前阶段缺口。

## 统一数据模型

核心抽象，上层 UI 永远不关心数据来自哪个工具的哪个目录：

```
RuntimeSnapshot
├── toolName: "claude" | "codex" | "openclaw" | "hermes"
├── online: boolean
├── version: string
├── capabilities: string[]
├── lastActiveAt: Date
├── installPath: string
└── configSnapshot: Record<string, unknown>

SessionSummary
├── sourceTool: string
├── sessionId: string
├── title: string
├── cwd: string
├── projectPath: string
├── startedAt: Date
├── lastActiveAt: Date
├── messageCount: number
└── tags: string[]

ArtifactRef
├── type: "skill" | "prompt" | "file" | "task" | "config"
├── path: string
├── sourceTool: string
├── relatedSessionId?: string
├── createdAt: Date
└── metadata: Record<string, unknown>

EventRecord
├── timestamp: Date
├── sourceTool: string
├── eventType: "tool_call" | "message" | "error" | "status_change" | "session_start" | "session_end"
├── summary: string
├── sessionId?: string
└── raw: Record<string, unknown>  (脱敏后)

SkillRef / PromptRef / TaskRef
├── name: string
├── sourceTool: string
├── path: string
├── description: string
├── lastUsedAt?: Date
└── metadata: Record<string, unknown>
```

## 数据采集策略（4 层）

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
| OpenClaw | agents、tasks (SQLite)、flows、skills、workspace 文档 | `~/.openclaw/agents/`, `~/.openclaw/tasks/runs.sqlite`, `~/.openclaw/skills/` |
| Hermes | sessions、skills、config、state.db、cron | `~/.hermes/sessions/`, `~/.hermes/state.db`, `~/.hermes/skills/` |

### 第 3 层：运行时探测器
通过 `ps` 等探测哪些 AI 当前活着，区分"已安装"和"当前活跃"：
- Claude: 进程名 `claude`
- Codex: 进程名 `codex`, `codex app-server`
- OpenClaw: 进程名 `openclaw-gateway`, `openclaw-node`
- Hermes: 进程名 `hermes`, `tirith`

### 第 4 层：协议态/集成态（后续版本）
- OpenClaw Gateway WebSocket (`ws://localhost:18789`)
- Hermes CLI/Acp adapter
- Claude Code hooks/MCP
- Codex app-server API

## 项目结构

```
/Users/ik/Desktop/team/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── layout.tsx                # Root layout
│   │   ├── page.tsx                  # Dashboard (主页)
│   │   ├── monitor/
│   │   │   └── page.tsx              # 实时监控页
│   │   ├── chat/
│   │   │   └── page.tsx              # 统一聊天入口
│   │   ├── analytics/
│   │   │   └── page.tsx              # 用量与成本分析
│   │   ├── compare/
│   │   │   └── page.tsx              # 多模型对比
│   │   └── api/
│   │       ├── scan/route.ts         # 目录发现 API
│   │       ├── status/route.ts       # 运行时状态 API (SSE)
│   │       ├── sessions/route.ts     # 会话索引 API
│   │       ├── artifacts/route.ts    # 技能/提示/任务 API
│   │       ├── analytics/route.ts    # 分析数据 API
│   │       └── chat/route.ts         # 统一聊天 API
│   ├── collectors/                   # 数据采集层
│   │   ├── base.ts                   # BaseCollector 抽象类
│   │   ├── discovery.ts              # 目录发现器
│   │   ├── process-scanner.ts        # 进程扫描器
│   │   ├── claude-collector.ts       # Claude 数据采集
│   │   ├── codex-collector.ts        # Codex 数据采集
│   │   ├── openclaw-collector.ts     # OpenClaw 数据采集
│   │   └── hermes-collector.ts       # Hermes 数据采集
│   ├── models/                       # 统一数据模型
│   │   ├── runtime-snapshot.ts
│   │   ├── session-summary.ts
│   │   ├── artifact-ref.ts
│   │   ├── event-record.ts
│   │   └── index.ts
│   ├── db/                           # SQLite 索引层
│   │   ├── schema.ts                 # 表结构定义
│   │   ├── migrate.ts                # 迁移脚本
│   │   └── index.ts                  # 数据库连接
│   ├── services/                     # 业务逻辑层
│   │   ├── scan.service.ts           # 扫描调度
│   │   ├── monitor.service.ts        # 实时监控
│   │   ├── analytics.service.ts      # 分析计算
│   │   └── chat.service.ts           # 聊天路由
│   ├── components/                   # 基于 React + 全局 CSS 的 UI 组件
│   │   ├── layout/                   # 布局组件
│   │   ├── dashboard/                # 仪表盘组件
│   │   ├── monitor/                  # 监控组件
│   │   ├── chat/                     # 聊天组件
│   │   ├── analytics/                # 分析图表组件
│   │   └── compare/                  # 对比组件
│   ├── hooks/                        # React hooks
│   ├── lib/                          # 工具函数
│   └── store/                        # Zustand stores
├── package.json
├── next.config.ts
├── tsconfig.json
└── .env.local
```

## MVP 实现步骤（分 4 个阶段）

### Phase 1: 基础骨架 + 目录发现 (Day 1)

**目标**: Next.js 项目搭建 + 数据采集基础层 + 工具发现 UI

1. 初始化 Next.js 15 项目 (TypeScript + App Router)
2. 使用 `globals.css` 建立纯 CSS 暗色主题与基础布局工具类（不引入 Tailwind/shadcn 依赖）
3. 实现统一数据模型 (`src/models/`)
4. 实现目录发现器 (`src/collectors/discovery.ts`)
   - 检测 `~/.claude/`, `~/.codex/`, `~/.openclaw/`, `~/.hermes/` 是否存在
   - 读取各工具的基本配置 (version, capabilities)
   - 返回 `RuntimeSnapshot[]`
5. 实现 `/api/scan` API Route
6. 构建 Dashboard 主页
   - 4 个工具卡片，显示安装状态、版本、路径
   - "已安装但离线" vs "当前活跃" 状态区分

**验收标准**:
- [ ] 打开 Dashboard 能看到 4 个工具的安装状态
- [ ] 已安装的工具显示版本号和路径
- [ ] 未安装的工具显示"未检测到"
- [ ] 页面响应式布局，暗色主题

### Phase 2: 会话索引 + 实时监控 (Day 2-3)

**目标**: 采集各工具的会话/任务历史 + 进程状态实时探测

7. 实现进程扫描器 (`src/collectors/process-scanner.ts`)
   - `ps aux | grep` 探测各工具进程
   - 提取 PID、启动时间、关联 cwd
8. 实现 Claude 采集器 (`src/collectors/claude-collector.ts`)
   - 解析 `~/.claude/sessions/` 目录结构
   - 索引 `history.jsonl` 中的会话摘要
   - 读取 settings、skills 列表
9. 实现 Codex 采集器 (`src/collectors/codex-collector.ts`)
   - 解析 `session_index.jsonl`
   - 从 `logs_2.sqlite` 提取会话日志摘要
   - 索引 prompts 目录
10. 实现 OpenClaw 采集器 (`src/collectors/openclaw-collector.ts`)
    - 从 `tasks/runs.sqlite` 提取任务记录
    - 读取 agents 目录下的 agent 配置
    - 索引 skills 和 flows
11. 实现 Hermes 采集器 (`src/collectors/hermes-collector.ts`)
    - 解析 session JSON 文件
    - 读取 `config.yaml` 能力配置
    - 索引 skills (分类目录结构)
12. 建立 SQLite 索引数据库 (`src/db/`)
    - sessions、artifacts、events 表
    - 增量索引 (只处理新文件)
13. 实现 `/api/status` SSE 端点，推送实时进程状态
14. 构建监控页面
    - 实时状态面板 (在线/离线/活跃)
    - 会话列表 (跨工具统一视图，按时间排序)
    - 技能/提示/任务资源面板

**验收标准**:
- [ ] 能看到 4 个工具的实时在线状态（自动刷新）
- [ ] 统一的会话历史列表，标识来源工具
- [ ] 点击会话可查看基本信息（标题、时间、项目路径、消息数）
- [ ] 技能/提示/任务按工具分类展示
- [ ] 新增会话后能增量索引（不需要全量扫描）

### Phase 3: 用量分析与成本追踪 (Day 4-5)

**目标**: 可视化使用统计和成本估算

15. 扩展采集器提取用量数据
    - Claude: 从 sessions 提取 token 使用量 (如可用)
    - Codex: 从 SQLite 日志提取交互统计
    - OpenClaw: 从 tasks/runs 提取任务执行统计
    - Hermes: 从 sessions 提取模型调用统计
16. 实现 analytics 服务 (`src/services/analytics.service.ts`)
    - 按工具统计使用频率 (每日/每周/每月)
    - Token 消耗估算
    - 成本估算 (基于公开定价)
    - 活跃时段热力图
    - 项目维度统计 (哪些项目最常使用 AI)
17. 实现 `/api/analytics` API
18. 构建分析页面
    - 总览卡片 (总交互数、总 token、估算成本)
    - 工具使用分布饼图
    - 每日活跃度折线图
    - 热力图 (按小时/按天)
    - 项目维度柱状图

**验收标准**:
- [ ] 总览卡片显示 4 个工具的汇总统计
- [ ] 能按工具筛选查看单独统计
- [ ] 时间维度图表支持 7 天/30 天/全部
- [ ] 成本估算基于公开定价，可手动调整

### Phase 4: 统一聊天 + 多模型对比 (Day 6-8)

**目标**: 统一交互界面 + 多模型并行对比

19. 设计聊天路由架构
    - 每个 AI 工具对应一个 adapter
    - Adapter 接口: `sendMessage(sessionId, message) → AsyncIterable<Chunk>`
    - 支持 streaming 响应
20. 实现 Claude 适配器
    - 通过 `claude` CLI 子进程交互
    - 解析 streaming 输出
21. 实现 Codex 适配器
    - 通过 `codex` CLI 交互
22. 实现 OpenClaw 适配器
    - 通过 Gateway WebSocket (`ws://localhost:18789`) RPC 交互
23. 实现 Hermes 适配器
    - 通过 Hermes CLI 交互
24. 实现 `/api/chat` API (SSE streaming)
25. 构建统一聊天页面
    - 左侧工具选择面板
    - 中间聊天区域 (支持 Markdown 渲染、代码高亮)
    - 右侧上下文面板 (当前项目、会话信息)
26. 构建多模型对比页面
    - 同一输入同时发送到多个工具
    - 并排展示响应结果
    - 响应时间、token 数量对比
    - 用户投票/评分机制

**验收标准**:
- [ ] 能在统一界面与至少 2 个 AI 工具对话
- [ ] 支持 streaming 实时输出
- [ ] 对比模式下能看到同一问题的多个 AI 响应
- [ ] 对比结果包含响应时间和 token 统计
- [ ] 聊天历史持久化到本地 SQLite

## 风险与缓解

| 风险 | 影响 | 缓解措施 |
|------|------|---------|
| 工具目录结构不稳定 | 采集失败 | 版本检测 + 容错降级 + schema 验证 |
| 敏感数据泄露 (API key、token) | 安全 | 采集时自动脱敏，UI 层二次过滤 |
| 全量历史索引性能 | 首次加载慢 | 增量索引 + 后台渐进式扫描 |
| CLI 交互不稳定 (streaming 解析) | 聊天功能受限 | Adapter 层隔离，单工具失败不影响全局 |
| 进程扫描权限 | macOS 隐私限制 | 提示用户授权，fallback 到文件态 |
| SQLite 并发读写 | 数据损坏 | WAL 模式 + 文件锁 |

## 验证步骤

1. **Phase 1 验证**: 在未安装某个工具的机器上测试，确认正确显示"未检测到"
2. **Phase 2 验证**: 启动/停止某个 AI 工具，确认 Dashboard 实时反映状态变化
3. **Phase 3 验证**: 使用模拟数据验证分析图表的准确性
4. **Phase 4 验证**: 在对比模式下同时发送相同问题，确认各 AI 独立响应
5. **端到端验证**: 完整流程——发现工具 → 查看历史 → 打开聊天 → 发起对比 → 查看分析

## 设计原则

1. **本地优先**: 所有数据存储在本地，不依赖云服务
2. **只读起步**: v1 只做采集和展示，不做对工具的写入操作
3. **脱敏内置**: 从采集层就做敏感信息过滤，不只是 UI 层
4. **增量索引**: 避免全量扫描，记录已处理位置
5. **统一模型**: 上层永远通过统一模型访问数据，不直接依赖工具特定结构
6. **渐进增强**: 从文件态开始，逐步加入进程态、命令态、协议态
