# 第三阶段 Relay 真实编排闭环

**项目**: relay-hub
**模块**: packages/core, packages/cli, packages/web, scripts, docs
**日期**: 2026-04-22
**Agent**: Codex GPT-5
**提交**: 未提交

---

## 概述

完成第三阶段主线，把 Relay 从 mock 方案推进为真实编排闭环：补齐 SQLite 三表、RelayService、CLI 接力命令、`/api/relay` / `/relay` 真数据页面，以及 `pnpm verify:phase3` 自动验收。

## 新增/变更文件

- `packages/core/src/models/relay.ts`：新增 `RelayJobSummary`、`RelayTimelineEvent`，扩展 `RelayStep` 引用信息
- `packages/core/src/db/schema.ts` / `database.ts` / `db/index.ts`：新增 relay 三表、数据库 CRUD、临时 DB 路径覆盖
- `packages/core/src/services/relay.service.ts`：实现 create/list/get/advance 状态机与 HandoffPacket 生成
- `packages/core/src/services/relay.service.test.ts` / `packages/core/src/db/database.test.ts`：覆盖三表、非法 route、推进完成、未解析 artifact 场景
- `packages/cli/src/commands/{ls,sessions,inspect,relay}.ts` / `packages/cli/src/index.ts`：补全第三阶段 CLI 命令
- `packages/web/src/app/api/relay/route.ts` / `packages/web/src/app/api/relay/[jobId]/route.ts`：接真实 service
- `packages/web/src/app/relay/page.tsx` / `packages/web/src/components/relay-page-content.tsx`：改为 master-detail 真数据页
- `packages/web/src/lib/api-models.ts` / `.test.ts` / `packages/web/src/i18n/translations.ts`：补 Relay DTO mapper 与界面文案
- `scripts/verify-phase3.mjs` / `scripts/check-web-smoke.mjs` / `package.json`：新增第三阶段验收并增强 smoke 重试
- `README.md` / `docs/ai-hub-unified.md` / `tasks.md`：对齐第三阶段完成态与当前边界

## 设计决策

- Relay 时间线不复用 `EventRecord`，改为独立 `RelayTimelineEvent`，避免把 `RuntimeId` 污染成伪 `relay` runtime。
- Relay 状态机统一收口到 `RelayService`，数据库层只保留 CRUD 与事务，不把业务判断塞进 API route 或 CLI。
- `pnpm verify:phase3` 使用 `RELAY_HUB_DB_PATH` 指向临时库，避免把验收数据写进默认 `~/.relay-hub/relay-hub.db`。
- Web 第三阶段保持只读，所有 Relay 写操作继续走 CLI，避免同时维护两套写入交互。
- smoke 与 phase3 API 回归增加轻量重试，规避 Next dev 按需编译带来的瞬时 404 抖动。

## 类型检查 / 测试

- `pnpm --filter @relay-hub/core typecheck`
- `node --import tsx --test packages/core/src/db/database.test.ts`
- `node --import tsx --test packages/core/src/services/relay.service.test.ts`
- `pnpm --filter @relay-hub/web typecheck`
- `node --import tsx --test packages/web/src/lib/api-models.test.ts`
- `pnpm exec tsx packages/cli/src/index.ts ls`
- `pnpm exec tsx packages/cli/src/index.ts sessions --limit 2`
- `pnpm exec tsx packages/cli/src/index.ts inspect codex`
- `pnpm typecheck`
- `pnpm verify:phase2`
- `pnpm verify:phase3`

## 风险与后续

- `/analytics` 仍是 mock，不应误判为第三阶段已真数据化。
- Relay Web 页当前只读；若需要网页端创建/推进任务，应单列下一阶段任务。
- `relay show` 与 Web 页面当前按确定性 packet 展示，不包含 AI 自动摘要或失败/取消命令流。
