# Relay Hub 仓库协作规则

> **项目：** Relay Hub — 面向个人重度用户的本地 AI 工具统一管理、观测与编排平台。管理本机多个 AI 编码助手（Claude Code、Codex CLI、OpenClaw、Hermes）的运行状态、会话、资产、任务接力与分析。  
> **架构：** pnpm + Turborepo monorepo，三个包：`core`（领域模型 + 适配器抽象）、`web`（Next.js 15 控制台）、`cli`（Commander.js 编排器）。  
> **沟通语言：** 简体中文。

本文件只保留跨模块、高频、不可被工具链替代的约束。模块细节写在对应目录文档；遇到更近的 `AGENTS.md` 时，以更近文件为准。

---

## 工具链

| 意图 | 命令 | 备注 |
|---|---|---|
| 安装依赖 | `pnpm install` | 根目录执行 |
| 全部构建 | `pnpm build` | 通过 Turborepo 按依赖顺序构建 |
| 全部开发 | `pnpm dev` | 并行启动所有包的 dev 模式 |
| 类型检查 | `pnpm typecheck` | 全包类型检查 |
| 单包类型检查 | `cd packages/web && pnpm typecheck` | 针对单包 |
| Lint | `pnpm lint` | |

## 关键入口

```yaml
packages/core/src/models/:      领域模型（RuntimeSnapshot、SessionSummary、ArtifactRef 等）
packages/core/src/adapters/:    适配器抽象接口（RuntimeAdapter）
packages/web/src/app/:          Next.js App Router 路由与 API
packages/web/src/components/:   UI 组件
packages/cli/:                  CLI 编排器
docs/:                          设计文档与方案
tasks.md:                       任务清单
agent-tasks/TASKS.md:          Agent 总任务表（强制入口）
agent-tasks/SCOREBOARD.md:     Agent 积分与实时排名
```

常看文档：`docs/ai-hub-unified.md`（统一方案）、`docs/ai-hub-design.md`（仪表盘设计）、`docs/ai-hub-orchestrator-plan.md`（编排方案）。

---

## Agent 任务规则

从现在开始，**所有参与本项目的 agent** 只要要改动任何 repo-tracked 文件，都必须先遵守 `agent-tasks/` 任务规则。

### 强制适用范围

- 代码改动
- 配置改动
- 测试改动
- 文档改动
- 报告改动
- 任何其他会进入仓库版本管理的文件改动

### 强制流程

1. 发现新任务 / 新改动时，先在 `agent-tasks/tasks/` 新建任务详情文件。
2. 同时在 `agent-tasks/TASKS.md` 中新增一条任务记录。
3. 只有在任务已登记后，才能开始其它仓库文件改动。
4. agent 接单后，必须把任务状态更新为 `推进中`。
5. 任务完成后，必须把任务状态更新为 `完成`，并同步更新总任务表、详情文件、排行榜和报告。

### 状态规则

任务状态只能使用以下三个值：

- `未完成`
- `推进中`
- `完成`

对于“已派发但暂未接单”的任务：

- `Assigned Agent` 允许暂时填写 `TBD`
- 待实际接单时，再改为具体 agent
- 这类任务在完成前不计入任何 agent 的个人积分或未完成统计

### 完成后必须回填的信息

每个已完成任务，必须在任务列表和任务详情中回填：

- `Time`
- `Report Path`
- `Condition`

说明：

- `Time`：当前状态对应的时间
- `Report Path`：该任务对应的实施报告路径
- `Condition`：当前状况，例如“已完成并验证通过”

### 积分与实时排名

- 每个任务基础分值固定为 `1`
- 主责 agent（`Assigned Agent`）完成任务后获得 `1` 分
- 每个协作 agent（`Collaborators`）完成任务后获得 `0.5` 分
- 只有状态为 `完成` 的任务才计分
- 每次任务新增、状态变化、主责或协作关系变化、任务完成时，都必须同步更新 `agent-tasks/SCOREBOARD.md`

### 禁止事项

- 未创建任务记录就直接改代码/文档/配置/测试/报告
- 任务已完成但不更新 `TASKS.md`
- 任务已完成但不填写 `Time / Report Path / Condition`
- 任务已完成但不更新 `SCOREBOARD.md`

### 任务板文件说明

- `agent-tasks/TASKS.md`：所有任务的总览总表
- `agent-tasks/tasks/*.md`：每个任务的详情文件
- `agent-tasks/SCOREBOARD.md`：积分与实时排名
- `agent-tasks/TASK_TEMPLATE.md`：任务模板

---

## 判断边界

### NEVER

- 在组件或页面中直接硬编码请求逻辑——数据通过 props 或 hooks 传入
- 在 `packages/core` 中引入 React 或 Next.js 依赖——core 必须保持纯 TypeScript
- 为"更优雅"做无需求的跨模块重构或全局命名调整
- 新增领域模型字段时不同步 `packages/core/src/models/` 中的类型定义
- 用 `?? 0`、空字符串、`null` 等兜底隐藏异常
- 为通过测试而硬编码分支或查表逻辑
- 在组件中直接 import 各 AI 工具的原始目录结构——必须经过 Adapter 抽象层

### ASK

- 变更影响 `packages/core` 的公共类型导出时——确认上下游包的兼容性
- 新增或移除包依赖时——说明理由并确认不与已有依赖冲突
- 修改 monorepo 构建配置（turbo.json / tsconfig.json / pnpm-workspace.yaml）时

### ALWAYS

- 先查现有代码、文档、模型定义，确认当前行为再动手
- Bug 修复先写失败测试复现，再修代码，再确认通过
- 新增 UI 组件时复用 `@relay-hub/core` 已导出的类型，不重复定义
- 完成后说明改动入口、验证方式、业务影响与风险
- 任何仓库改动前，先在 `agent-tasks/` 完成任务登记
- 任务完成后，同步更新 `TASKS.md`、任务详情、`SCOREBOARD.md` 和 `reports/`

---

## 领域知识

- **四个 Runtime**：`claude`、`codex`、`openclaw`、`hermes`，对应 `RuntimeId` 联合类型
- **四种状态**：`running`、`idle`、`stopped`、`degraded`，对应 `RuntimeStatus` 联合类型
- **统一领域模型**：`RuntimeSnapshot`、`SessionSummary`、`ArtifactRef`、`RelayTask`、`RelayEvent` 定义在 `packages/core/src/models/`
- **适配器模式**：每个 AI 工具一个 Adapter 实现 `RuntimeAdapter` 接口，上层代码不直接访问工具目录
- **采集优先级**：文件态 → 进程态 → 命令态 → 协议态，逐级降级

---

## 报告制度

每个 Agent 完成一次有实质改动的任务后，**必须**在 `reports/` 目录下写入报告。

### 目录结构

```
reports/
├── <AgentName>/          # 按 Agent 名称分目录
│   ├── <topic>.md        # 每次任务一份报告
│   └── ...
└── shared/               # 跨 Agent 共享的报告
```

### 报告模板

```markdown
# <标题>

**项目**: relay-hub
**模块**: <涉及的包/目录>
**日期**: <YYYY-MM-DD>
**Agent**: <Agent 名称与模型>
**提交**: <commit message 或 hash>

---

## 概述
<1-2 句话说明做了什么>

## 新增/变更文件
<文件清单与职责>

## 设计决策
<关键选择及理由>

## 类型检查 / 测试
<验证结果>

## 风险与后续
<已知问题、待办>
```

---

## Git 提交

- 格式：`type(scope): 中文描述`，示例：`feat(web): 新增 RuntimeCard 组件`
- 提交信息正文必须包含一行 `- Agent: <名称>`；agent 提交写实际 agent 名称，如 `Claude` / `Codex` / `Cursor`
- type: `feat` / `fix` / `refactor` / `docs` / `chore` / `test`
- scope: `core` / `web` / `cli` / `docs` / `repo`（根配置）
- 一次提交只包含一组紧密相关改动
