# OpenUsage 额度与用量观测接入

**项目**: relay-hub
**模块**: `packages/core`, `packages/web`, `agent-tasks`
**日期**: 2026-04-28
**Agent**: Codex
**提交**: 待提交

---

## 概述

接入 OpenUsage daemon read-model，为 Relay Hub 增加本机 agent/provider 额度、用量、限流窗口和 reset 状态观测能力。该能力独立于 swclaw，Relay Hub 只读快照，不保存 API key。

## 新增/变更文件

- `packages/core/src/models/usage.ts`：Usage / Quota 统一模型、OpenUsage snapshot 归一化、敏感字段脱敏与 summary 统计。
- `packages/core/src/collectors/openusage.ts`：OpenUsage Unix socket 客户端，读取 `/healthz` 与 `/v1/read-model`，不可达时返回稳定降级结构。
- `packages/web/src/app/api/usage/route.ts`：新增 `GET /api/usage`。
- `packages/web/src/components/analytics-page-content.tsx`：Analytics 页面新增额度与用量展示区。
- `packages/web/src/app/globals.css`：补充额度卡片、状态、指标条和响应式样式。
- `packages/core/src/models/usage.test.ts`、`packages/core/src/collectors/openusage.test.ts`：覆盖归一化、脱敏、可达与不可达场景。

## 设计决策

- 不移植 OpenUsage Go provider，避免 Relay Hub 承担 provider 维护成本。
- 不保存 API key，只消费 OpenUsage 输出的 read-model，并对 attributes / diagnostics 做敏感字段过滤。
- OpenUsage daemon 不可达时返回 `source.status = unavailable`，页面显示降级状态，不让 Analytics 崩溃。
- 用独立 `/api/usage` 先建立额度数据源，后续 `phase4-analytics-service` 可再消费该模型做聚合。

## 类型检查 / 测试

- `node --import tsx --test packages/core/src/models/usage.test.ts packages/core/src/collectors/openusage.test.ts`：通过，7 个测试。
- `pnpm --filter @relay-hub/core typecheck`：通过。
- `pnpm --filter @relay-hub/web typecheck`：通过。
- `pnpm build`：通过。
- `curl 'http://localhost:8892/api/usage?range=7d'`：通过，当前本机 OpenUsage daemon 未运行，返回稳定 `unavailable` 降级结构。
- `curl -I http://localhost:8892/analytics`：通过，页面返回 200。

## 风险与后续

- 当前真实 provider 快照依赖 OpenUsage daemon 已安装并运行；未运行时只能展示降级状态。
- 后续可把 `/api/usage` 接入 `phase4-analytics-api`，与成功率、耗时、失败分布统一返回。
- 后续若需要历史趋势，可新增 SQLite 持久化表；本次只做实时 read-model。
