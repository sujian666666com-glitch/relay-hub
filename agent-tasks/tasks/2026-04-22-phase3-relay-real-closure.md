# 第三阶段 Relay 真实编排闭环

**Task**: `phase3-relay-real-closure`
**Status**: `完成`
**Assigned Agent**: `codex`
**Collaborators**: `none`
**Created At**: `2026-04-22 13:52 +0800`
**Started At**: `2026-04-22 13:52 +0800`
**Completed At**: `2026-04-22 14:09 +0800`
**Condition**: `已完成并通过第三阶段闭环验收，README/docs/任务板已同步`

---

## Goal

把第三阶段从规划态推进到可运行实现：补齐 Relay 的真实数据库、服务层、CLI 编排入口、只读 Web/API 页面，以及 `verify:phase3` 验证闭环。

## Scope

- 为 Relay 增加真实类型、SQLite 表结构、数据库访问与 service 状态流转
- 为 CLI 增加 `ls` / `sessions` / `inspect` / `relay new` / `relay next` / `relay show`
- 将 `/api/relay` 与 `/relay` 页面从 mock 改为真实数据
- 补充第三阶段测试、验收脚本、README / 统一方案文档与任务状态回填

## Out of Scope

- 不实现自动调用外部 runtime 执行任务
- 不把 `/analytics` 从 mock 改成真数据
- 不新增 Web 侧 Relay 写操作表单

## Files or Modules

- `packages/core/src/models/`
- `packages/core/src/db/`
- `packages/core/src/services/`
- `packages/cli/src/`
- `packages/web/src/app/api/relay/`
- `packages/web/src/components/relay-page-content.tsx`
- `scripts/verify-phase3.mjs`
- `README.md`
- `docs/ai-hub-unified.md`

## Acceptance

- [ ] `relay-hub` CLI 具备第三阶段方案要求的真实读写命令
- [ ] `/api/relay` 与 `/relay` 页面不再依赖 mock Relay 数据
- [ ] `verify:phase3` 能跑通三段 route 的最小接力闭环
- [ ] `pnpm verify:phase2` 继续通过

## Notes

- 当前工作区已存在未提交的第二阶段 bugfix 与 README 刷新改动，本任务需在其基础上继续实现，不回滚既有变更。
- Relay 时间线不复用 `EventRecord`，需引入专用 `RelayTimelineEvent` 避免污染 `RuntimeId`。

## Result

- `packages/core` 新增 Relay 真实类型、SQLite 三表、`RelayService`、service/database 测试与 `RELAY_HUB_DB_PATH` 临时库覆盖能力
- `packages/cli` 新增 `ls` / `sessions` / `inspect` / `relay new` / `relay next` / `relay show`
- `packages/web` 新增 `/api/relay/[jobId]`，`/api/relay` 与 `/relay` 页面改为真实 SQLite + service 数据
- 新增 `pnpm verify:phase3`，并同步更新 `README.md`、`docs/ai-hub-unified.md`、`tasks.md`

## Verification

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

## Report

- `reports/codex/2026-04-22-phase3-relay-real-closure.md`
