# AI Hub Orchestrator - 统一 AI 编排与观测方案

## 需求摘要

构建一个面向个人重度用户的本地 AI 编排系统，用于统一管理、观测与串行接力协作本机上的多个 AI 工具（Claude、Codex、OpenClaw、Hermes）。

本方案不尝试替代这些工具本身，而是在其之上建立一层统一的观测、索引、任务交接与结果追踪能力。第一版强调“简单可用”，优先解决跨工具状态分散、会话割裂、上下文难以转交的问题。

## 方案定位

与纯监控仪表盘不同，本方案定位为：

- 统一观测层：统一查看各 AI 工具的安装状态、运行状态、会话、日志、技能、任务与配置痕迹
- 中度控制层：支持有限、安全、显式触发的动作，不做深度托管
- 串行接力层：支持一个任务在 Claude、Codex、OpenClaw、Hermes 之间按步骤交接，记录完整链路

第一版以“本地单用户、本机运行、轻编排”为边界，不做自动自治协作，不做多人共享，不做跨机器部署。

## 核心原则

1. 本地优先  
   所有索引、元数据、任务链路和可视化都保存在本地，不依赖云端控制服务。

2. 多源采集  
   不假设所有工具都有稳定 API，统一采用多通道采集：
   - 文件态
   - 进程态
   - 命令态
   - 协议态

3. 统一抽象  
   UI 与 CLI 不直接依赖各工具的原始目录结构，而是通过统一领域模型访问。

4. 显式协作  
   第一版只做“串行接力”，不做自动路由，不做并行自治。

5. 安全降级  
   任一工具采集失败、目录结构变化、进程缺失时，系统整体仍应可用。

## 产品形态

采用双入口设计，但主次明确：

- Web 控制台：主观测入口  
  用于查看状态、会话、日志、技能、任务链路和分析面板
- CLI 编排器：主协作入口  
  用于发起任务接力、生成 handoff packet、推进下一步、查看接力结果

这样既保留统一可视化能力，也满足重度用户以终端为核心的实际工作流。

## 统一领域模型

### RuntimeSnapshot

表示某个 AI 工具的当前快照：

- runtimeId: `claude | codex | openclaw | hermes`
- status: `running | idle | stopped | degraded`
- version
- installPath
- capabilities
- lastActiveAt
- sourceAvailability
- configSummary

### SessionSummary

表示跨工具统一的会话摘要：

- sourceRuntime
- sessionId
- title
- cwd
- projectPath
- startedAt
- lastActiveAt
- messageCount
- tags

### ArtifactRef

表示统一资产引用：

- type: `skill | prompt | file | task | config | log | output`
- sourceRuntime
- path
- relatedSessionId
- relatedJobId
- createdAt
- metadata

### EventRecord

表示统一事件记录：

- timestamp
- sourceRuntime
- eventType
- summary
- sessionId
- rawPreview

### RelayJob

表示一个跨 AI 串行接力任务：

- jobId
- goal
- status
- createdAt
- updatedAt
- steps
- artifacts
- timeline

### RelayStep

表示接力中的一个步骤：

- stepId
- fromRuntime
- toRuntime
- handoffPacket
- expectedOutput
- actualOutput
- status
- startedAt
- finishedAt

### HandoffPacket

第一版固定结构，避免实现期再做产品决策：

- task_summary
- current_state
- constraints
- files_or_paths
- previous_outputs
- next_expected_output
- operator_note

## 数据采集架构

### 第 1 层：目录发现器

用于发现本机是否存在目标工具及其数据目录：

- `~/.claude`
- `~/.codex`
- `~/.openclaw`
- `~/.hermes` 或 Hermes 实际配置目录
- 可选源码仓库路径或自定义路径

### 第 2 层：只读索引器

建立本地统一索引，只保存摘要、路径和脱敏元数据，不复制整份原始内容。

- Claude
  - sessions
  - history
  - settings
  - skills
  - hooks
  - projects
- Codex
  - session index
  - history
  - logs sqlite
  - prompts
  - skills
  - config
- OpenClaw
  - agents
  - tasks sqlite
  - cron
  - flows
  - skills
  - workspace docs
  - logs
- Hermes
  - 先做配置态、CLI 可达性、项目结构
  - 若本地目录存在，再增补 sessions、skills、gateway、memory、cron

### 第 3 层：运行时探测器

基于进程探测区分：

- 已安装但未运行
- 正在运行
- 运行异常
- 多实例活跃

重点关注：

- `claude`
- `codex`
- `codex app-server`
- `openclaw-gateway`
- `openclaw-node`
- `hermes`
- Hermes 相关派生进程

### 第 4 层：命令态与协议态

作为后续增强层，不纳入 v1 必做范围，但接口要预留。

- OpenClaw Gateway WebSocket
- Hermes CLI / Gateway / ACP adapter
- Claude hooks / MCP bridge
- Codex app-server 可用接口

## 适配器设计

定义统一接口：

```ts
interface RuntimeAdapter {
  discover(): Promise<RuntimeSnapshot | null>;
  listSessions(): Promise<SessionSummary[]>;
  readSession(sessionId: string): Promise<SessionSummary | null>;
  listArtifacts(input?: { sessionId?: string; type?: string }): Promise<ArtifactRef[]>;
  health(): Promise<{ status: string; details?: Record<string, unknown> }>;
  runAction?(action: RuntimeAction): Promise<ActionResult>;
}
```

说明：

- `discover`、`listSessions`、`listArtifacts`、`health` 为 v1 必做
- `runAction` 为可选，仅对支持中度控制的 runtime 开放
- Claude、Codex 在 v1 主要是观测型 adapter
- OpenClaw、Hermes 逐步扩展为强 runtime adapter

## v1 功能边界

### 必做

1. AI 总览
- 展示 Claude、Codex、OpenClaw、Hermes 的安装与运行状态
- 区分文件存在、进程活跃、健康异常

2. 会话与资产统一索引
- 聚合最近会话
- 聚合 prompts、skills、tasks、logs、配置引用

3. 任务串行接力
- 从一个 runtime 的上下文生成 handoff packet
- 指定交给另一个 runtime
- 保存交接链路、产物和时间线

4. 任务轨迹查看
- 每个 RelayJob 可查看：
  - 谁接过
  - 输入是什么
  - 产出了什么
  - 下一步建议是什么

5. 本地 SQLite 元数据库
- 存统一索引与接力记录
- 原始内容以路径引用为主

### 明确不做

- 全自动任务路由
- 多 AI 自治协作
- 并行子任务调度
- 统一 streaming 聊天入口
- 多模型实时对比面板
- 多用户权限体系
- 远程部署与共享

## 项目结构建议

```text
src/
  app/
    page.tsx
    monitor/page.tsx
    sessions/page.tsx
    artifacts/page.tsx
    relay/page.tsx
    api/
      runtimes/route.ts
      sessions/route.ts
      artifacts/route.ts
      relay/route.ts
      status/route.ts
  adapters/
    base.ts
    claude-adapter.ts
    codex-adapter.ts
    openclaw-adapter.ts
    hermes-adapter.ts
  collectors/
    discovery.ts
    process-scanner.ts
    indexer.ts
    redaction.ts
  models/
    runtime.ts
    session.ts
    artifact.ts
    relay.ts
  db/
    schema.ts
    index.ts
  services/
    runtime.service.ts
    session.service.ts
    artifact.service.ts
    relay.service.ts
  cli/
    index.ts
    commands/
      ls.ts
      sessions.ts
      inspect.ts
      relay-new.ts
      relay-next.ts
      relay-show.ts
```

## CLI 命令面

第一版固定以下命令：

- `ai ls`
  - 查看 runtime 概览
- `ai sessions`
  - 查看跨工具最近会话
- `ai inspect <runtime>`
  - 查看某个 runtime 的状态、路径、能力与健康信息
- `ai relay new`
  - 创建串行接力任务
- `ai relay next <jobId>`
  - 为下一步生成 handoff packet
- `ai relay show <jobId>`
  - 查看任务链路、产物、状态

## Web 控制台页面

第一版建议只保留 4 个主页面：

- Dashboard
  - runtime 状态卡片
  - 最近会话
  - 最近接力任务
- Sessions
  - 跨工具会话列表与筛选
- Artifacts
  - prompts、skills、tasks、logs 的统一视图
- Relay
  - 接力任务时间线与 handoff packet 预览

不在 v1 放入统一聊天页与多模型对比页。

## 数据库存储建议

建议使用 SQLite，表结构围绕“索引与交接”设计：

- runtimes
- runtime_snapshots
- sessions_index
- artifacts_index
- relay_jobs
- relay_steps
- handoff_packets
- event_records

规则：

- 不把原始大日志全文强行入库
- 只存摘要、路径、偏移量、时间戳、脱敏后的元数据
- 交接包和接力时间线作为系统自有核心数据持久化

## 实施阶段

### Phase 1：项目骨架 + 目录发现 + Runtime 总览

目标：

- 建立项目骨架
- 完成统一模型
- 完成目录发现器
- 在 Dashboard 展示 4 类工具状态
- Web 端以纯 CSS + 自定义组件完成暗色主题与基础布局，不将 Tailwind/shadcn 视为阶段内必做项

验收：

- 能识别本机已安装工具
- 能展示安装路径、版本、是否活跃
- 文档与 `packages/web` 当前纯 CSS 实现一致

### Phase 2：统一索引 + 实时监控

目标：

- 建立只读索引器
- 完成进程探测
- 建立 SQLite 元数据库
- 展示会话与资产统一视图

验收：

- 能跨工具查看最近会话
- 能增量索引新增数据
- 能看到在线、离线变化

### Phase 3：CLI 串行接力

目标：

- 实现 RelayJob、RelayStep、HandoffPacket
- 实现 `ai relay new/next/show`
- 在 Web 展示任务时间线

验收：

- 能从一个 runtime 的上下文生成 handoff packet
- 能形成至少两步的接力链路
- 能追踪结果与产物

### Phase 4：分析增强

目标：

- 统计使用频率、项目分布、活跃趋势
- 对成本和 token 做保守估算

验收：

- 能按 runtime 和时间维度查看趋势
- 不依赖强实时协议也能给出有价值分析

### Phase 5：统一聊天与多模型对比（后续）

目标：

- 在确认 v1 稳定后，再评估 CLI、Gateway、App Server 的交互适配
- 作为 v2 独立立项，不混入 v1

## 风险与缓解

### 1. 工具目录结构不稳定

缓解：

- 做版本检测
- 解析失败时局部降级
- 保持 adapter 隔离

### 2. 敏感信息泄露

缓解：

- 采集层先脱敏
- 数据库存摘要不存明文密钥
- UI 层再次过滤

### 3. 首次索引性能压力

缓解：

- 增量索引
- 后台分批扫描
- 大文件只做摘要

### 4. Hermes 数据源不稳定

缓解：

- v1 先按配置态、CLI 可达性接入
- 不提前假设完整目录结构

### 5. 统一聊天适配复杂度过高

缓解：

- 从 v1 中移除
- 单独作为 v2 设计

## 验收场景

1. 能发现本机上至少 3 个真实 AI 工具来源
2. 能区分“已安装但未运行”和“当前活跃”
3. 能聚合展示最近会话，且带来源 runtime 和项目路径
4. 能查看跨工具 prompts、skills、tasks、logs 的统一索引
5. 能创建一个 RelayJob，并完成至少一次从 A 到 B 的接力
6. 能在任务时间线中看见每一步的输入摘要、产物引用和状态

## 与纯 AI Hub 仪表盘方案的关系

本方案可以视为对 `ai-hub-design.md` 的收敛版与增强版：

- 保留：
  - 统一数据模型
  - 分层采集策略
  - 本地 SQLite 索引
  - Web 控制台
- 调整：
  - 增加 CLI 编排入口
  - 明确串行接力为 v1 核心能力
  - 将统一聊天、多模型对比移到后续版本
- 目标：
  - 避免首版范围过大
  - 先交付一个真正能帮助日常工作的产品内核
