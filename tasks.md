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

## 前端验收环境

- [x] 将 `packages/web` 默认开发端口调整为 `8888`
- [x] 新增根脚本 `pnpm dev:web`，仅启动前端验收环境
- [x] 新增 `pnpm smoke:web`，校验主要页面与 API 路由可访问
- [x] 实际验证本地前端可在 `http://127.0.0.1:8888` 提供服务
- [x] 隔离 `web` 的 dev/build 产物目录，避免 `.next` 缓存混用导致模块缺失
- [x] 新增 `pnpm verify:web:bundle`，校验生产构建产物可正确加载 server bundle

备注：
- 现象 / 缺陷：前端默认沿用 Next.js `3000` 端口，人工验收时需要额外记忆命令；仓库缺少一键式的前端启动与基础可用性检查入口。随后在同一工作区交替执行 `next dev` 与 `next build` 时，`.next` 目录出现 server chunk 布局混用，触发 `Cannot find module './963.js'`。
- 正确期望行为：执行 `pnpm dev:web` 后前端固定运行在 `8888`；在服务启动后执行 `pnpm smoke:web`，可以快速确认主要页面和 API 均可访问；执行 `pnpm build` 后生产产物也应可独立加载，不受 dev 缓存影响。
- 本次修复方式：将 `packages/web` 的 `dev` 脚本固定为 `next dev --port 8888`；在根目录增加 `dev:web`、`smoke:web` 和 `verify:web:bundle` 脚本；通过 `next.config.ts` 将开发态产物切到 `.next-dev`、生产构建产物切到 `.next-prod`，避免缓存目录互相污染；新增 Node 校验脚本检查页面/API 的可访问性和生产 server bundle 的可加载性。

## Agent 任务总板

- [x] 在根目录创建 `agent-tasks/`
- [x] 将任务结构重构为 `TASKS.md` + `tasks/*.md` + `SCOREBOARD.md`
- [x] 新增任务模板 `agent-tasks/TASK_TEMPLATE.md`
- [x] 将规则写入根级 `AGENTS.md`
- [x] 新增积分与实时排名规则
- [x] 用本次改动生成首条已完成任务示例

备注：
- 现象 / 缺陷：当前仓库只有根级 `tasks.md` 记录历史事项，但没有给所有 agent 提供统一且强制执行的任务登记规则；旧版 `agent-tasks/` 仅有目录流转说明，无法满足状态回填、报告回填、积分和排行的要求。
- 正确期望行为：后续所有 agent 只要改动任何 repo-tracked 文件，都必须先在 `agent-tasks/` 发布任务；任务全程维护 `未完成 / 推进中 / 完成` 状态，并在完成后回填 `Time / Report Path / Condition`；积分和实时排名同步维护。
- 本次修复方式：将 `agent-tasks/` 重构为总表、详情和排行榜结构；新增 `TASKS.md`、`SCOREBOARD.md`、`tasks/`；将规则写入根级 `AGENTS.md`，并以本次改动自身作为首条已完成任务样例。

## 第一阶段收口待办（已派发，待接单）

- [x] `phase1-ui-baseline-alignment`：对齐第一阶段文档中的 UI 技术基线，收敛 `Tailwind + shadcn` 与当前纯 CSS 实现的偏差
- [x] `phase1-runtime-overview-acceptance`：补齐 Dashboard / `/api/runtimes` 的第一阶段验收，包括运行状态、路径、版本与“未检测到”提示
- [x] `phase1-runtime-adapters-discover`：为 4 个 runtime 落地独立 adapter 的 `discover()` 能力，并让 discovery 走 adapter 层
- [x] `phase1-sqlite-bootstrap`：建立第一阶段所需的 SQLite 骨架与 `runtimes` / `runtime_snapshots` 最小表结构

备注：
- 2026-04-17 评估基线以 `docs/ai-hub-unified.md` / `docs/ai-hub-orchestrator-plan.md` 为主。
- 2026-04-17 已完成 Runtime 总览验收、adapter discover、SQLite 骨架与 UI 基线对齐；第一阶段派发任务已全部完成。

## 提交规范增强

- [x] 要求提交信息显式声明提交执行者 `Agent`
- [x] 保留“至少一条业务说明 bullet”的原有约束
- [x] 补录当前工作区中有业务价值但未提交的实施报告

备注：
- 现象 / 缺陷：当前仓库使用共享 Git 身份 `Jian`，仅凭 author 无法区分是 `Claude`、`Codex` 还是其他 agent 发起提交。
- 正确期望行为：除 `Merge` / `Revert` 外，提交信息需显式包含 `- Agent: <名称>`，且不能用该行替代实际变更说明。
- 本次修复方式：更新 `docs/COMMIT_CONVENTION.md`、`scripts/git-hooks/commit-msg` 和 `AGENTS.md`；同时补录遗留报告文件，不提交 `.next` 与 `tsbuildinfo` 等构建产物。

## Runtime 验收返工收口

- [x] 修复 `pnpm verify:phase1:runtimes` 直跑失败问题
- [x] 新增 `pnpm smoke:web:standalone` 以支持一键复现
- [x] 将生成产物 `.next-dev` / `.next-prod` / `*.tsbuildinfo` 排除出提交噪音

备注：
- 现象 / 缺陷：Runtime 验收返工的真实脚本与报告改动尚未提交，同时 `packages/web/.next-dev`、`packages/web/.next-prod` 和 `packages/web/tsconfig.tsbuildinfo` 持续制造数百条伪改动。
- 正确期望行为：只提交真实修复内容，生成产物不再污染工作区。
- 本次修复方式：提交 Runtime 验收返工的脚本、文档、报告；在 `.gitignore` 中忽略 `.next-dev` / `.next-prod` / `*.tsbuildinfo`，并停止跟踪 `packages/web/tsconfig.tsbuildinfo`。

## README 第一阶段收口说明

- [x] 补充项目定位、阶段状态与当前交付范围
- [x] 补充快速启动、常用命令与前端访问方式
- [x] 补充关键文档和协作约束入口

备注：
- 现象 / 缺陷：根目录 `README.md` 只有验收命令，缺少项目概览、启动方式、目录结构和第一阶段现状说明，新读者无法直接据此使用项目。
- 正确期望行为：`README.md` 能独立说明项目是什么、怎么启动、第一阶段交付了什么、详细方案去哪里看。
- 本次修复方式：以当前已完成的一阶段实现为准，补齐项目概览、仓库结构、快速开始、常用命令、验证入口、关键文档和协作规则说明。

## 第二阶段任务派发（已登记，待接单）

- [x] `phase2-adapter-sessions`：4 个 adapter 落地 `listSessions()` 真实读取
- [x] `phase2-adapter-artifacts`：4 个 adapter 落地 `listArtifacts()` 真实读取（skills/prompts/tasks/logs/flows/agents）
- [x] `phase2-sqlite-index-schema`：扩展 SQLite 加入 `sessions` / `artifacts` / `events` / `sync_cursor`
- [x] `phase2-incremental-indexer`：增量索引器 + `relay-hub sync` CLI
- [x] `phase2-process-monitor`：真实进程态监控与在线/离线事件
- [x] `phase2-realtime-push`：`/api/monitor/stream` SSE 通道与前端 hook
- [x] `phase2-web-sessions-real`：Sessions 页与 `/api/sessions` 接真实数据
- [x] `phase2-web-artifacts-real`：Artifacts 页与 `/api/artifacts` 接真实数据
- [x] `phase2-web-monitor-realtime`：Monitor 页接 SSE 显示在线/离线变化
- [x] `phase2-acceptance`：`pnpm verify:phase2` 验收脚本与 smoke 收口

备注：
- 2026-04-17 第一阶段完工，第二阶段主线：把 mock 换成真实数据、接上统一索引、补全实时监控。
- 任务间依赖：adapter-* → sqlite-index-schema → incremental-indexer → web-sessions-real / web-artifacts-real；process-monitor → realtime-push → web-monitor-realtime；acceptance 收官。
- 派发任务全部暂不指定负责人（`Assigned Agent = TBD`），见 `agent-tasks/tasks/2026-04-17-phase2-*.md`。
- 2026-04-20 已完成收口：修复 Web SQLite 运行时故障、消除 openclaw 重复 sessionId 写库冲突，并补齐 `pnpm verify:phase2`。

## 第二阶段任务细化（L1 Epic → L2 Story）

- [x] L1 基础：`phase2-models-extend` / `phase2-adapter-base-methods` / `phase2-sqlite-schema`
- [x] L2 Adapter（8 个并行）：`phase2-{claude,codex,claw,hermes}-sessions` / `phase2-{claude,codex,claw,hermes}-artifacts`
- [x] L3 Indexer：`phase2-indexer-sessions`（含 cursor helper）→ `phase2-indexer-artifacts` → `phase2-indexer-cli`
- [x] L4 Monitor：`phase2-monitor-probe` → `phase2-monitor-watch` → `phase2-sse-endpoint`
- [x] L5 Web：`phase2-web-sessions` / `phase2-web-artifacts` / `phase2-web-monitor`
- [x] L6 验收：`phase2-verify`

备注：
- 2026-04-17 细化派发：原 10 个 phase2-* 任务转为 [Epic]（聚合视图，不单独派单，points=0）；新增 21 个 L2 Story 作为真正派单对象。
- 依赖图见 `agent-tasks/TASKS.md` 末尾"Phase 2 依赖图（L2）"。
- Epic 完工判据：其下所有 L2 Story 均 `完成`。

## Sessions/Artifacts 日期回归修复

- [x] 修复 `/sessions` 与 `/artifacts` 客户端把 JSON 时间字符串当 `Date` 使用导致的崩溃
- [x] 收敛 OpenClaw `listSessions()` 的明显噪音来源（`sessions.json` / `auth-profiles.json` / `models.json` / `.deleted` / `.reset`）
- [x] 扩展 `check-web-smoke` / `verify:phase2`，要求 API 时间字段可解析并补 Web 日期 mapper 测试

备注：
- 现象 / 缺陷：`src/components/artifacts-page-content.tsx` 与 `src/components/sessions-page-content.tsx` 直接对 `response.json()` 返回的字符串时间调用 `Intl.DateTimeFormat().format()`，触发 `RangeError: Invalid time value`。
- 正确期望行为：网络边界完成日期反序列化，页面遇到异常时间值时降级显示 `—`，而不是整个页面崩溃。
- 本次修复方式：新增 `packages/web/src/lib/api-models.ts` 作为 API DTO/mapper；页面统一改用安全日期格式化；OpenClaw session 侧只过滤明显误分类文件，不扩展到其它 runtime 或资产清洗。

## README 第二阶段完成态刷新

- [x] 明确 README 首页“第二阶段已完成”的当前状态
- [x] 补清第二阶段真实交付范围与当前边界
- [x] 将模块说明、推荐使用方式与当前命令入口对齐到现状

备注：
- 现象 / 缺陷：README 虽然已写“第二阶段已收口”，但对“已交付”和“后续规划”的边界不够直观，容易被误读成 CLI 编排、Relay、Analytics 也已经完成。
- 正确期望行为：README 能清楚说明第二阶段已经完成了什么、当前主入口是什么、哪些能力还在后续阶段。
- 本次修复方式：补“第二阶段完成态”和“当前边界”说明，明确 `/dashboard` / `/sessions` / `/artifacts` / `/monitor` 属于真数据页，`relay-hub sync` 是当前已落地 CLI 能力，Relay/Analytics 仍属后续范围。

## 第三阶段 Relay 真实编排闭环

- [x] 扩展 `packages/core`：补 `RelayJobSummary` / `RelayTimelineEvent`、`relay_jobs` / `relay_steps` / `handoff_packets` 三表与 `RelayService`
- [x] 扩展 `packages/cli`：补 `relay-hub ls` / `sessions` / `inspect` / `relay new` / `relay next` / `relay show`
- [x] 扩展 `packages/web`：`/api/relay`、`/api/relay/[jobId]` 与 `/relay` 页面切换到真实数据
- [x] 新增 `pnpm verify:phase3`，并更新 README / `docs/ai-hub-unified.md`

备注：
- 范围：第三阶段按“人工驱动、系统留痕”的轻编排实现，不自动调用外部 runtime 执行任务；Web 当前只读，Relay 写操作全部走 CLI。
- 当前交付：Relay 状态机、HandoffPacket 持久化、Relay 页面主从详情、CLI 接力命令、第三阶段验收脚本均已落地。
- 当前边界：`/analytics` 仍为 mock，统一聊天与多模型对比仍在后续阶段。

## README 图文项目介绍刷新

- [x] 补一段面向新读者的项目介绍，先解释 Relay Hub 的定位和价值
- [x] 在根目录 `README.md` 中接入架构图、Agent 协作流程图、Relay 生命周期图
- [x] 收敛 `docs/readme图片/` 下图片文件名，避免前导空格导致引用路径不稳定

备注：
- 现象 / 缺陷：当前 README 偏阶段说明和命令清单，对新读者不够友好，也缺少可以快速建立认知的结构图。
- 正确期望行为：打开仓库首页后，读者应先看懂项目是做什么的，再通过图片快速理解系统分层、协作方式和 Relay 闭环。
- 本次修复方式：重写 README 前半部分，新增三段图文导览，并将图片文件名统一为稳定英文路径。

## 前端卡通 Canvas 元素

- [x] 新增 Dashboard hero 区域卡通 Canvas 装饰
- [x] 保持普通浏览器可用，不强依赖实验性 HTML-in-Canvas API
- [x] 通过类型检查、生产构建与浏览器验收

备注：
- 现象 / 缺陷：当前前端已经完成基础视觉美化，但缺少更有辨识度的卡通化元素。
- 正确期望行为：Dashboard 首屏可展示轻量卡通元素，同时不影响现有指标、runtime 卡片和导航交互。
- 本次修复方式：新增 `CartoonCanvas` 客户端组件，使用标准 Canvas 绘制卡通机器人、任务气泡和轨道点；在 Dashboard hero 区域挂载并补充响应式样式。

## Cartoon Ops 主题切换

- [x] 将前端主题从暗绿荧光终端风切换为轻卡通运维台风格
- [x] 同步侧栏、Hero、卡片、徽章、芯片和 Canvas 机器人配色
- [x] 通过类型检查、生产构建与浏览器验收

备注：
- 现象 / 缺陷：当前主题暗绿和荧光黄比例过高，整体偏复古终端，不符合用户选择的轻卡通方向。
- 正确期望行为：Dashboard 应呈现更轻、更亮、更卡通但仍可长期使用的运维控制台风格。
- 本次修复方式：重设全局 CSS token，改为浅色纸面、蓝色主高亮、青绿和暖黄点缀；同步调整 `CartoonCanvas` 配色和构图。

## Runtime 吉祥物网络改造

- [x] 将右上角 Canvas 改为 Relay Hub 中心节点连接四个 Runtime 吉祥物
- [x] Claude 使用原创橙色小蟹风格，OpenClaw 使用卡通龙虾，Hermes 使用黄橙点阵飞翼符号
- [x] 通过类型检查、生产构建与浏览器验收

备注：
- 现象 / 缺陷：单机器人装饰不能准确表达 Relay Hub 连接多个 Runtime 的产品定位。
- 正确期望行为：右上角视觉应直接表达 Relay Hub 统一连接 Claude、Codex、OpenClaw、Hermes。

## 供应商切换能力 v1

- [x] 新增供应商档案、加密 API Key、预览 diff 与写回历史。
- [x] 支持 Codex、Claude Code、OpenClaw 的 live 配置备份、确认写回和恢复。
- [x] 提供 API、CLI、Web `/providers` 管理入口。
- [x] 新增 `pnpm verify:providers` 验收脚本。

备注：
- 范围：参考 cc-switch 的 SSOT 思路，但 v1 不实现代理、故障转移、用量脚本、托盘或跨设备同步。
- 正确期望行为：切换供应商前必须先展示影响文件和预览，执行写回必须显式确认，并在写入前创建可恢复备份。
- 2026-05-09 已完成：`pnpm verify:providers`、`pnpm typecheck`、`pnpm build`、临时 DB Web smoke 均通过。
- 本次修复方式：重写 `CartoonCanvas`，绘制中心 Relay Hub 调度节点、四条连接线和四个原创 Runtime 吉祥物。

## Runtime 吉祥物网络视觉返修

- [x] 将四个拥挤小卡片返修为四个圆形 mascot 徽章
- [x] 保留 Claude 小蟹、Codex 代码、OpenClaw 龙虾、Hermes 点阵翼识别方向
- [x] 通过类型检查、生产构建与浏览器验收

备注：
- 现象 / 缺陷：上一版 Runtime 吉祥物网络视觉过重，四个角色像拥挤小卡片，整体不够精致。
- 正确期望行为：右上角应像轻量产品插图，而不是信息卡片堆叠。
- 本次修复方式：重绘 `CartoonCanvas` 为中心 RH + 四个圆形 mascot 徽章，减少文字、边框和装饰噪音。

## 忽略本地 openusage 目录

- [x] 在根目录 `.gitignore` 增加 `/openusage/`
- [x] 验证 `git status --short` 不再显示 `?? openusage/`
- [x] 同步任务板、排行榜与实施报告

备注：
- 现象 / 缺陷：`openusage/` 当前作为未跟踪目录显示在仓库根工作树中，容易被误加入提交。
- 正确期望行为：`openusage/` 是本地旁路目录，不应进入 Relay Hub 仓库版本管理。
- 本次修复方式：在根 `.gitignore` 添加 repo-root 级别忽略规则 `/openusage/`。

## OpenUsage 额度与用量观测接入

- [x] 新增 Usage / Quota 统一模型，归一化 provider/account 级额度快照
- [x] 新增 OpenUsage read-model 采集器，支持 daemon 可达与不可达两类场景
- [x] 新增 `GET /api/usage`，Analytics 页面展示额度、用量、限流窗口、reset 与诊断状态
- [x] 通过单测、类型检查、生产构建与 API smoke

备注：
- 现象 / 缺陷：Analytics 之前无法展示每个 agent/provider 的真实额度与用量，只能停留在 mock 分析数据。
- 正确期望行为：Relay Hub 应从本机 OpenUsage read-model 只读消费额度快照，不保存 API key，不依赖 swclaw。
- 本次修复方式：新增 TypeScript 侧模型、采集器和 `/api/usage`，并在 Analytics 页面增加 OpenUsage 额度与用量区域；当前本机 OpenUsage daemon 未运行时会稳定显示 `unavailable` 降级状态。
