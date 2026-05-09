# 供应商切换能力 v1

**项目**: relay-hub
**模块**: `packages/core` / `packages/cli` / `packages/web`
**日期**: 2026-05-09
**Agent**: Codex
**提交**: 待提交，建议 `feat(repo): 新增供应商切换能力 v1`

---

## 概述

新增供应商档案、加密密钥、预览 diff、确认写回、备份恢复能力，v1 覆盖 Codex、Claude Code、OpenClaw，并提供 Core/API/CLI/Web 三类入口。

## 新增/变更文件

- `packages/core/src/models/provider.ts`：Provider 类型、预设、预览、历史和备份模型。
- `packages/core/src/services/provider.service.ts`：密钥加密、provider CRUD、三类 live 配置预览/写回/恢复。
- `packages/web/src/app/api/providers/*`、`packages/web/src/app/providers/page.tsx`：Provider API 与 Web 管理页。
- `packages/cli/src/commands/providers.ts`：`relay-hub providers list|add|preview|apply|history|restore`。
- `scripts/verify-providers.mjs`：fixture 化 provider 验收入口。

## 设计决策

- API Key 使用 Node `crypto` AES-256-GCM 加密，secret 默认保存在 `~/.relay-hub/provider-secret.key`，API/Web/preview 只展示脱敏值。
- 写真实 live 配置必须先 preview，CLI apply/restore 必须带 `--confirm`，Web 按钮也走 `confirm: true`。
- Codex TOML 只定向更新 `model`、`model_provider` 和当前 provider section，保留 projects/MCP 等无关配置。
- OpenClaw v1 支持 JSON 和常见 JSON5 宽松解析，写回为规范 JSON；不做完整 JSON5 round-trip。

## 类型检查 / 测试

- `pnpm verify:providers`：通过。
- `pnpm typecheck`：通过。
- `pnpm build`：通过。
- `RELAY_HUB_HOME=<tmp>/home RELAY_HUB_DB_PATH=<tmp>/relay.db pnpm smoke:web:standalone`：通过。

## 风险与后续

- 当前不实现 cc-switch 的代理、故障转移、用量脚本、托盘或跨设备同步。
- OpenClaw 写回会规范化 JSON 格式；如必须保留 JSON5 注释，需要后续引入 round-trip JSON5 编辑器。
- 当前工作树存在 4 月 24 日 UI 相关未提交改动，本任务提交时需要窄 staging。
