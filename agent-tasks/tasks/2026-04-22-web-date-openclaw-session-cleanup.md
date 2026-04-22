# 修复 Sessions/Artifacts 日期崩溃并收敛 OpenClaw 会话噪音

**Task**: `web-date-openclaw-session-cleanup`
**Status**: `完成`
**Assigned Agent**: `codex`
**Collaborators**: `none`
**Created At**: `2026-04-22 11:37 +0800`
**Started At**: `2026-04-22 11:37 +0800`
**Completed At**: `2026-04-22 11:42 +0800`
**Condition**: `已完成，页面日期崩溃已修复，OpenClaw 噪音会话已过滤`

---

## Goal

修复 `/sessions` 和 `/artifacts` 页面在客户端格式化时间时的崩溃，并收敛 OpenClaw 被误判成 session 的配置/汇总文件，补回归校验避免同类问题再次漏过。

## Scope

- 在 `packages/web` 增加 API JSON 到 UI 模型的日期转换层
- 为 Sessions/Artifacts 页面补日期格式化兜底，避免 `Invalid time value`
- 收紧 `packages/core/src/adapters/openclaw.ts` 的 session 来源过滤
- 补 `openclaw` adapter 与 Web 侧日期转换相关测试
- 扩展 `verify:phase2` 或 smoke 校验，让时间字段可解析

## Out of Scope

- 不改 `@relay-hub/core` 的公开类型契约
- 不顺带重构其他 runtime adapter
- 不引入 Playwright/Jest/Vitest 等新测试依赖

## Files or Modules

- `packages/web/src/app/`
- `packages/web/src/components/`
- `packages/core/src/adapters/openclaw.ts`
- `packages/core/src/adapters/openclaw.test.ts`
- `scripts/`
- `agent-tasks/`

## Acceptance

- [x] `/sessions` 与 `/artifacts` 页面不再因日期字段崩溃
- [x] OpenClaw `listSessions()` 不再把明显的配置/汇总文件当成会话
- [x] 回归校验能发现 API 日期不可解析或页面日期转换遗漏

## Notes

- 现象 / 缺陷：页面直接将 `response.json()` 的字符串时间当成 `Date` 使用，浏览器端 `Intl.DateTimeFormat().format()` 触发 `RangeError: Invalid time value`
- 正确期望行为：网络边界完成日期反序列化，页面即使遇到脏数据也只显示占位而不抛异常
- 本次修复方式：按最小 bugfix 范围同时处理前端反序列化、OpenClaw session 过滤与验收缺口

## Result

- `packages/web` 已新增 API 日期 mapper 和安全日期格式化，`/sessions` 与 `/artifacts` 不再直接使用字符串时间调用 `Intl.DateTimeFormat`
- `openclawAdapter.listSessions()` 已过滤 `sessions.json`、`auth-profiles.json`、`models.json` 以及 `.deleted` / `.reset` 残留
- `check-web-smoke` 已校验 `/api/sessions`、`/api/artifacts` 的时间字段可解析，`verify:phase2` 已纳入 Web 日期 mapper 测试

## Verification

- `pnpm typecheck`
- `pnpm --filter @relay-hub/core typecheck`
- `node --import tsx --test packages/core/src/adapters/openclaw.test.ts`
- `node --import tsx --test packages/web/src/lib/api-models.test.ts`
- `pnpm verify:phase2`

## Report

- `reports/codex/2026-04-22-web-date-openclaw-session-cleanup.md`
