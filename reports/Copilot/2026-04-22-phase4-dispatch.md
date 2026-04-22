# Phase 4 差距评估与任务派发（Reliable Relay）

**项目**: relay-hub
**模块**: 全局（core / web / cli）
**日期**: 2026-04-22
**Agent**: Copilot (Claude Opus 4.6)
**提交**: 任务板更新，无代码提交

---

## 概述

基于项目增强方案，对 Phase 3 完成态进行差距评估，将 Phase 4（Reliable Relay）拆分为 4 个 L1 Epic + 22 个 L2 Story，完成全部任务登记。

## 差距评估结论

当前系统已证明能统一发现、统一索引、统一观测、统一 relay，但在四个维度存在系统级缺口：

| 维度 | 当前状态 | Phase 4 目标 |
|---|---|---|
| 可恢复性 | ❌ 缺失 | retry / timeout / resume / replay / idempotency |
| 可观测性 | ⚠️ 基础 | trace_id / span_id + metrics + structured logs |
| 可审批性 | ❌ 缺失 | requires_approval + approve/reject/edit + audit |
| 可评估性 | ❌ 缺失 | 真实成功率 / 耗时 / 失败分布 + runtime 健康度 |

## 派发任务清单

### Epic A: 可恢复执行（8 Stories）

| Story ID | 标题 | 层级 |
|---|---|---|
| phase4-relay-model-extend | 扩展 Relay 模型 | L1 基础 |
| phase4-relay-schema-migrate | SQLite Schema 迁移 | L2 Schema |
| phase4-failure-classification | 失败类型分层与错误码 | L2 Schema |
| phase4-retry-engine | retry 引擎实现 | L3 核心 |
| phase4-timeout-cancel | 超时检测与取消 | L3 核心 |
| phase4-resume-replay | resume / replay / restart | L4 高层 |
| phase4-packet-delivery | 投递状态管理 | L3 核心 |
| phase4-cli-recovery | CLI recovery 命令 | L5 交付 |

### Epic B: 真正的可观测性（6 Stories）

| Story ID | 标题 | 层级 |
|---|---|---|
| phase4-trace-model | TraceContext 模型 | L1 基础 |
| phase4-trace-instrument | 全链路 trace 埋点 | L3 核心 |
| phase4-trace-storage | traces/spans 存储表 | L2 Schema |
| phase4-structured-logs | 结构化日志层 | L2 Schema |
| phase4-metrics-collect | 核心指标采集 | L3 核心 |
| phase4-trace-api-page | Trace API 与 Web 视图 | L5 交付 |

### Epic C: 人工审批与中断恢复（6 Stories）

| Story ID | 标题 | 层级 |
|---|---|---|
| phase4-approval-model | 审批模型与状态扩展 | L1 基础 |
| phase4-approval-schema | approval_requests 表 | L2 Schema |
| phase4-approval-service | 审批服务实现 | L3 核心 |
| phase4-audit-trail | 审计日志独立存表 | L3 核心 |
| phase4-cli-approval | CLI approve/reject 命令 | L5 交付 |
| phase4-web-approval | Web 审批队列与 UI | L5 交付 |

### Epic D: Analytics 真数据化（4 Stories）

| Story ID | 标题 | 层级 |
|---|---|---|
| phase4-analytics-service | 真实分析服务 | L4 高层 |
| phase4-runtime-health-score | Runtime 健康度评分 | L4 高层 |
| phase4-analytics-api | 替换 mock API | L5 交付 |
| phase4-analytics-dashboard | 真数据仪表盘 | L5 交付 |

## 设计决策

1. **5 波实现顺序**：按依赖关系分 5 波，每波内可并行，确保无阻塞
2. **Epic 不计分**：与 Phase 2 一致，L1 Epic 仅作聚合视图，L2 Story 才是派单对象
3. **新增字段全 optional**：保持向后兼容，已有数据库可通过 ALTER TABLE 迁移
4. **审计日志只追加**：不可修改或删除，确保合规
5. **纯 CSS 图表**：Analytics 页面不引入第三方图表库，与现有 UI 风格一致

## 类型检查 / 测试

本次为任务派发，无代码变更。

## 风险与后续

- Epic D（Analytics）依赖 Epic A + B 部分完成才有足够数据
- Phase 5（Runtime Platform）的 adapter contract 标准化应在 Phase 4 完成后启动
- 未来 Phase 7（Evaluation & Routing）将在 Analytics 基础上增加 route 评估与自动推荐
