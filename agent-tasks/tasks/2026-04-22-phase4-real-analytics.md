# [Epic] Analytics 真数据化

**Task**: `phase4-real-analytics`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `Epic 已创建，含 5 个 L2 Story`

---

## Goal

把 Analytics 从 mock 数据变成"运行质量分析"，不做花哨 BI，做系统诊断层，能回答"这个本机 AI runtime 系统最近到底健康不健康，哪条链路最值得优化"。

## Scope

- Runtime 维度：稳定性、超时率、产物数量、会话活跃度
- Relay 维度：route 成功率、平均耗时、step 失败率、packet 驳回率
- 时间维度：最近 24h / 7d 的 sync 波动、runtime online/offline 波动、failure trend
- 额度与用量维度：通过 OpenUsage read-model 接入本机 agent/provider 的额度、用量、限流窗口与 reset 信息
- 替换 /api/analytics mock 为真实查询
- 真数据 Analytics 仪表盘

## Out of Scope

- Evaluation / route scoring（Phase 7）
- 自动推荐最优 route（Phase 7）

## L2 Stories

1. `phase4-analytics-service` — 真实分析服务
2. `phase4-runtime-health-score` — Runtime 健康度评分
3. `phase4-analytics-api` — 替换 mock API
4. `phase4-analytics-dashboard` — 真数据仪表盘
5. `openusage-quota-observability` — OpenUsage 额度与用量观测接入

## Acceptance

- [ ] /api/analytics 返回真实统计数据
- [ ] 可查询 runtime 稳定性排名
- [ ] 可查询 route 成功率与耗时
- [ ] 可查询最近 24h/7d 的趋势变化
- [ ] 可查看本机 agent/provider 的额度、用量、限流窗口与 reset 信息
- [ ] Analytics 页面展示真实图表

## Notes

- 依赖 Epic A 和 Epic B 的部分完成才能有足够数据
- 这个模块的真正作用不是"好看"，是"能诊断"
