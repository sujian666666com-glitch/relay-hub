# [L2/核心] OpenUsage 额度与用量观测接入

**Task**: `openusage-quota-observability`
**Status**: `完成`
**Assigned Agent**: `codex`
**Collaborators**: `none`
**Created At**: `2026-04-28 16:31 +0800`
**Started At**: `2026-04-28 16:45 +0800`
**Completed At**: `2026-04-28 16:50 +0800`
**Condition**: `已完成并通过单测、类型检查、生产构建与 API smoke`

---

## Goal

把本机参考项目 `openusage` 的额度与用量观测能力接入 Relay Hub，使 `/analytics` 能展示各 agent/provider 的真实额度、用量、限流窗口与诊断状态。

## Scope

- 新增 Relay Hub 自己的 Usage / Quota 统一模型，字段覆盖 provider、account、status、metrics、resets、attributes、diagnostics 与采集时间。
- 新增 OpenUsage 只读适配器，优先读取 OpenUsage daemon 的 `/healthz` 与 `/v1/read-model`，失败时安全降级为空数据或 degraded 状态。
- 新增 `/api/usage` 或等价 API，把 OpenUsage read-model 转成 Relay Hub 的统一响应结构。
- 在 Analytics 页面展示真实额度/用量卡片，覆盖 Codex、Claude Code、Cursor、Copilot、OpenRouter 等 OpenUsage 已发现 provider。
- 明确保留本地优先与脱敏边界：Relay Hub 不保存 API key，只消费 OpenUsage 输出的快照/读模型。

## Out of Scope

- 不把 `openusage/` 目录纳入 Relay Hub 仓库版本管理。
- 不直接移植 OpenUsage 的 Go provider 实现。
- 不接入 swclaw，也不依赖 swclaw gateway、实例或市场服务。
- 不在本任务里实现第三方图表库或复杂 BI 报表。
- 不改变现有 RuntimeAdapter 对 Claude/Codex/OpenClaw/Hermes 的职责边界。

## Files or Modules

- `packages/core/src/models/usage.ts`（新建，建议）
- `packages/core/src/adapters/openusage.ts` 或 `packages/core/src/collectors/openusage.ts`（新建，建议）
- `packages/web/src/app/api/usage/route.ts`（新建，建议）
- `packages/web/src/components/analytics-page-content.tsx`（改造，建议）
- `docs/ai-hub-unified.md`（如实现方案与阶段说明需要同步）

## Acceptance

- [ ] OpenUsage daemon 可用时，Relay Hub 能读取并返回 provider/account 级额度与用量快照。
- [ ] OpenUsage daemon 未启动或不可达时，API 返回稳定的空/降级结构，Web 页面不崩溃。
- [ ] `/api/usage` 或等价 API 不返回 API key、token 等敏感字段。
- [ ] Analytics 页面至少展示 provider 名称、状态、核心额度/用量指标、reset 时间和诊断提示。
- [ ] 明确验证该能力与 swclaw 无关，数据源来自本机 OpenUsage / 本机 agent/provider 环境。
- [ ] `pnpm typecheck` 通过。
- [ ] 相关单元测试或 API smoke 覆盖成功读取与 daemon 不可达两类场景。

## Notes

- 参考项目路径：`/Users/ik/Desktop/team/openusage`。
- OpenUsage 的核心输出是 `core.UsageSnapshot`：`ProviderID`、`AccountID`、`Status`、`Metrics`、`Resets`、`Attributes`、`Diagnostics`、`Message`。
- OpenUsage daemon 已提供 Unix socket 客户端能力，读模型接口为 `/v1/read-model`；Relay Hub 侧建议按 JSON read-model 消费，不复制 provider 逻辑。
- 本任务属于 Phase 4 `phase4-real-analytics` 的补充 L2 Story，重点补齐“额度/用量观测”数据源。

## Result

- 已新增 Usage / Quota 统一模型，并对 OpenUsage snapshot 做状态、指标、百分比和敏感字段脱敏归一化。
- 已新增 OpenUsage read-model 采集器，支持 Unix socket `/healthz` 与 `/v1/read-model`，daemon 不可达时返回稳定 `unavailable` 结构。
- 已新增 `GET /api/usage`，Analytics 页面新增“额度与用量”区域，展示 provider/account 级快照、核心指标、reset 与诊断信息。
- 当前本机 OpenUsage daemon 未运行，HTTP smoke 验证接口返回稳定降级结构，不影响页面加载。

## Verification

- `node --import tsx --test packages/core/src/models/usage.test.ts packages/core/src/collectors/openusage.test.ts`
- `pnpm typecheck`
- `pnpm build`
- `curl 'http://localhost:8892/api/usage?range=7d'`

## Report

- `reports/codex/2026-04-28-openusage-quota-observability.md`
