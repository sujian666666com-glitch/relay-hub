# 修复 Sessions/Artifacts 日期渲染并清洗 OpenClaw 会话噪音

**项目**: relay-hub
**模块**: packages/web, packages/core/src/adapters, scripts, agent-tasks
**日期**: 2026-04-22
**Agent**: Codex (GPT-5)
**提交**: fix(web): 修复页面日期渲染与 openclaw 会话噪音（待提交）

---

## 概述

修复 `/sessions` 和 `/artifacts` 页面把 API 时间字符串当成 `Date` 使用导致的客户端崩溃，同时收敛 OpenClaw `listSessions()` 误收的汇总/配置文件与 deleted/reset 残留，并把这类回归补进验收链。

## 新增/变更文件

- `packages/web/src/lib/api-models.ts`：新增 API JSON 到 UI 模型的日期转换与日期展示兜底工具
- `packages/web/src/lib/api-models.test.ts`：新增 Web 侧日期 mapper/format 纯函数测试
- `packages/web/src/app/sessions/page.tsx`、`packages/web/src/app/artifacts/page.tsx`：接入 mapper，不再把 `response.json()` 结果直接当 `Date`
- `packages/web/src/components/sessions-page-content.tsx`、`packages/web/src/components/artifacts-page-content.tsx`：统一改为安全日期格式化
- `packages/core/src/adapters/openclaw.ts`、`packages/core/src/adapters/openclaw.test.ts`：过滤 `sessions.json`、`auth-profiles.json`、`models.json` 及 `.deleted`/`.reset` 残留
- `scripts/check-web-smoke.mjs`、`scripts/verify-phase2.mjs`：新增 API 时间字段可解析校验，并将 Web 日期 mapper 测试纳入 `verify:phase2`
- `agent-tasks/`、`tasks.md`：同步任务状态、报告与任务清单

## 设计决策

- 不改 `@relay-hub/core` 的公开类型，而是在 `packages/web` 的网络边界引入本地 DTO + mapper，避免把 JSON 序列化语义渗透到共享模型
- 日期展示兜底统一返回 `—`，保证遇到脏数据时页面降级而不是抛 `Invalid time value`
- OpenClaw 这轮只做明显噪音过滤，不顺带重做真实 `jsonl` 会话解析，控制 bugfix 范围

## 类型检查 / 测试

- `pnpm --filter @relay-hub/core typecheck`
- `node --import tsx --test packages/core/src/adapters/openclaw.test.ts`
- `node --import tsx --test packages/web/src/lib/api-models.test.ts`
- `pnpm typecheck`
- `pnpm verify:phase2`
- 额外回归：`curl http://127.0.0.1:8888/api/sessions | jq '[.[].sessionId] | any(. == "sessions" or . == "auth-profiles" or . == "models")'` 返回 `false`

## 风险与后续

- 当前只过滤了 OpenClaw 明显误分类的 session 文件，`artifacts` 里仍可能出现 deleted/reset 之类历史资产残留；如果用户要进一步清洗资产页，需要另立任务
- 本轮未扩展 OpenClaw 真正的 `jsonl` 会话解析，后续若要提高会话覆盖率，应单独设计 session 源优先级
