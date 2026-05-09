# 供应商切换能力 v1

**Task**: `provider-switch-v1`
**Status**: `完成`
**Assigned Agent**: `codex`
**Collaborators**: `none`
**Created At**: `2026-05-09 15:33 +0800`
**Started At**: `2026-05-09 15:33 +0800`
**Completed At**: `2026-05-09 15:40 +0800`
**Condition**: `已完成并通过 provider 验收、类型检查、生产构建与 Web smoke`

---

## Goal

参考 cc-switch 的 SSOT 思路，在 Relay Hub 中新增供应商档案、预览 diff、显式确认写回 live 配置的 v1 能力，覆盖 Codex、Claude Code、OpenClaw。

## Scope

- 新增 provider 模型、SQLite 表、加密存储与服务层。
- 新增 Codex / Claude / OpenClaw 配置预览、备份、原子写回和恢复能力。
- 新增 API、CLI、Web `/providers` 管理入口。
- 新增 `verify:providers` 验收脚本与必要测试。

## Out of Scope

- 不实现本地代理、故障转移、用量脚本、托盘程序、跨设备同步。
- 不支持 Hermes 供应商切换。
- 不把当前工作树中已有的 4 月 24 日 UI 改动卷入本任务提交。

## Files or Modules

- `packages/core/src/models/provider.ts`
- `packages/core/src/services/provider.service.ts`
- `packages/web/src/app/api/providers/*`
- `packages/web/src/app/providers/page.tsx`
- `packages/cli/src/commands/providers.ts`
- `scripts/verify-providers.mjs`

## Acceptance

- [x] Provider 可创建、列表、脱敏展示，并加密保存 API Key。
- [x] Codex / Claude / OpenClaw 可生成写回预览，确认后写入 fixture live 配置。
- [x] 写回前自动备份，失败可回滚，历史可查询，备份可恢复。
- [x] CLI、API、Web 均提供 provider 管理入口。
- [x] `pnpm typecheck`、`pnpm build`、`pnpm verify:providers` 通过。

## Notes

- 新增依赖需在实现中尽量避免；优先使用 Node 内置 `crypto`、`fs` 与最小 TOML/JSON 处理逻辑。
- 真实配置写回允许，但必须通过 preview + confirm；测试默认使用 `RELAY_HUB_*_HOME` fixture 目录。

## Result

- 新增供应商模型、ProviderService、SQLite provider 表和三类 live 配置写回能力。
- 新增 `/api/providers/*`、`relay-hub providers *` 和 Web `/providers` 页面。
- 新增 provider 单测、CLI smoke 与 `pnpm verify:providers` 验收脚本。

## Verification

- `pnpm verify:providers`
- `pnpm typecheck`
- `pnpm build`
- `RELAY_HUB_HOME=$(mktemp -d)/home RELAY_HUB_DB_PATH=$(mktemp -d)/relay.db pnpm smoke:web:standalone`

## Report

- `reports/codex/2026-05-09-provider-switch-v1.md`
