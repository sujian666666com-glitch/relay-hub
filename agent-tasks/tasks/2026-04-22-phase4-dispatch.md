# Phase 4 差距评估与任务派发（Reliable Relay）

**Task**: `phase4-dispatch`
**Status**: `完成`
**Assigned Agent**: `copilot`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: `2026-04-22 16:00 +0800`
**Completed At**: `2026-04-22 16:30 +0800`
**Condition**: `已完成：4 个 L1 Epic + 22 个 L2 Story 登记，依赖图与实现顺序已建立`

---

## Goal

基于项目增强方案，对 Phase 3 完成态进行差距评估，将 Phase 4（Reliable Relay）所需系统级能力拆分为可执行的 L1 Epic + L2 Story，完成任务派发。

## Scope

- 评估当前系统在可恢复性、可观测性、可审批性、可评估性四个维度的差距
- 将 Phase 4 拆分为 4 个 L1 Epic + 22 个 L2 Story
- 建立 L2 之间的依赖关系图
- 登记所有任务至 `agent-tasks/TASKS.md`
- 创建所有任务详情文件

## Out of Scope

- Phase 5（Runtime Platform）、Phase 6（Operational Intelligence）、Phase 7（Evaluation & Routing）的任务拆分
- 实际代码实现

## Phase 4 定位

Phase 4 的目标是让 Relay Hub 从"能跑通的编排原型"升级成"可恢复、可观测、可审批、可评估的本机 AI runtime 控制平面"。

核心判断：当前系统已经证明能统一发现、统一索引、统一观测、统一 relay，但还不能称为"成熟的本机 AI runtime 控制平面"。差距不在 UI 堆叠，而在系统级能力。

## 差距分析

### 1. 可恢复性 — 当前状态：❌ 缺失
- relay_steps 无 retry policy / timeout / cancellation
- relay_jobs 无 resume / replay / restart-from-step
- handoff_packets 无投递状态追踪
- 失败无分层分类（user_error / runtime_unavailable / parse_failed / timeout / internal_error）
- step 无幂等性保障

### 2. 可观测性 — 当前状态：⚠️ 基础
- 有 monitor probe/watch/SSE，但只是"看状态"
- 无 trace_id / span_id 全链路追踪
- 无系统指标（sync_duration_ms, relay_step_duration_ms 等）
- 日志为字符串格式，非结构化

### 3. 可审批性 — 当前状态：❌ 缺失
- relay_steps 无 requires_approval 标记
- 无 waiting_for_human 状态
- 无审批/驳回/编辑 packet 流程
- 无审计日志

### 4. 可评估性 — 当前状态：❌ 缺失
- /api/analytics 返回 mock 数据
- 无真实成功率/耗时/失败分布统计
- 无 runtime 健康度评分
- 无 route 效果分析

## Epic 与 Story 拆分

### Epic A: phase4-recoverable-relay — 可恢复执行（8 Stories）
| Story | 标题 | 依赖 |
|---|---|---|
| phase4-relay-model-extend | 扩展 Relay 模型：retry/timeout/idempotency/failure_type | 无 |
| phase4-relay-schema-migrate | SQLite Schema 迁移：relay_steps 新增 retry/timeout 列 | relay-model-extend |
| phase4-failure-classification | 定义失败类型分层与错误码体系 | relay-model-extend |
| phase4-retry-engine | RelayService retry 引擎实现 | schema-migrate + failure-classification |
| phase4-timeout-cancel | 超时检测与取消流程 | schema-migrate |
| phase4-resume-replay | Job resume/replay/restart-from-step | retry-engine |
| phase4-packet-delivery | HandoffPacket 投递状态管理 | schema-migrate |
| phase4-cli-recovery | CLI relay resume/replay/cancel 命令 | resume-replay + timeout-cancel |

### Epic B: phase4-observability — 真正的可观测性（6 Stories）
| Story | 标题 | 依赖 |
|---|---|---|
| phase4-trace-model | TraceContext 模型与 trace_id/span_id 生成 | 无 |
| phase4-trace-instrument | Relay/Sync/Monitor 全链路 trace 埋点 | trace-model |
| phase4-trace-storage | SQLite traces/spans 存储表 | trace-model |
| phase4-structured-logs | 结构化日志层 | trace-model |
| phase4-metrics-collect | 核心指标采集层 | trace-storage |
| phase4-trace-api-page | Trace 查询 API 与 Web 视图 | trace-storage + trace-instrument |

### Epic C: phase4-human-approval — 人工审批与中断恢复（6 Stories）
| Story | 标题 | 依赖 |
|---|---|---|
| phase4-approval-model | 审批模型与状态扩展 | 无 |
| phase4-approval-schema | SQLite approval_requests 审批表 | approval-model |
| phase4-approval-service | 审批服务：approve/reject/edit | approval-schema |
| phase4-audit-trail | 审计日志独立存表 | approval-schema |
| phase4-cli-approval | CLI relay approve/reject 命令 | approval-service |
| phase4-web-approval | Web 审批队列页面与操作 UI | approval-service + audit-trail |

### Epic D: phase4-real-analytics — Analytics 真数据化（4 Stories）
| Story | 标题 | 依赖 |
|---|---|---|
| phase4-analytics-service | 真实分析服务（成功率/耗时/失败分布） | Epic A + B 部分完成 |
| phase4-runtime-health-score | Runtime 健康度评分 | analytics-service |
| phase4-analytics-api | 替换 mock /api/analytics 为真实查询 | analytics-service |
| phase4-analytics-dashboard | 真数据 Analytics 仪表盘 | analytics-api |

## Phase 4 依赖图

```
L1 基础模型（可并行）
├─ phase4-relay-model-extend      (Epic A 基石)
├─ phase4-trace-model             (Epic B 基石)
└─ phase4-approval-model          (Epic C 基石)

L2 Schema 扩展（依赖 L1）
├─ phase4-relay-schema-migrate    (依赖 relay-model-extend)
├─ phase4-failure-classification  (依赖 relay-model-extend)
├─ phase4-trace-storage           (依赖 trace-model)
├─ phase4-approval-schema         (依赖 approval-model)
└─ phase4-structured-logs         (依赖 trace-model)

L3 核心服务（依赖 L2）
├─ phase4-retry-engine            (依赖 schema-migrate + failure-classification)
├─ phase4-timeout-cancel          (依赖 schema-migrate)
├─ phase4-packet-delivery         (依赖 schema-migrate)
├─ phase4-trace-instrument        (依赖 trace-model)
├─ phase4-metrics-collect         (依赖 trace-storage)
├─ phase4-approval-service        (依赖 approval-schema)
└─ phase4-audit-trail             (依赖 approval-schema)

L4 高层能力（依赖 L3）
├─ phase4-resume-replay           (依赖 retry-engine)
├─ phase4-analytics-service       (依赖 metrics-collect + retry-engine 部分)
└─ phase4-runtime-health-score    (依赖 analytics-service)

L5 CLI / Web 交付（依赖 L4）
├─ phase4-cli-recovery            (依赖 resume-replay + timeout-cancel)
├─ phase4-cli-approval            (依赖 approval-service)
├─ phase4-trace-api-page          (依赖 trace-storage + trace-instrument)
├─ phase4-web-approval            (依赖 approval-service + audit-trail)
├─ phase4-analytics-api           (依赖 analytics-service)
└─ phase4-analytics-dashboard     (依赖 analytics-api)
```

## 建议实现顺序

1. **Wave 1（并行）**：三个基石模型 → relay-model-extend + trace-model + approval-model
2. **Wave 2（并行）**：Schema 迁移 + 失败分类 + trace 存储 + 审批表 + 结构化日志
3. **Wave 3（并行）**：retry 引擎 + timeout/cancel + packet 投递 + trace 埋点 + metrics + 审批服务 + 审计日志
4. **Wave 4（并行）**：resume/replay + analytics 服务 + runtime 健康度
5. **Wave 5（并行）**：CLI 命令 + Web 页面 + API 端点

## Result

- 派发 4 个 L1 Epic + 22 个 L2 Story，共 26 个任务
- 建立完整依赖图与实现顺序建议

## Verification

- 所有任务详情文件已创建
- `TASKS.md` 总表已更新
- `SCOREBOARD.md` 已同步

## Report

- `reports/Copilot/2026-04-22-phase4-dispatch.md`
