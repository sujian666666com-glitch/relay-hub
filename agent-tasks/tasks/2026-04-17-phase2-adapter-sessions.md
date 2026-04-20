# 为 4 个 Runtime Adapter 落地 listSessions 真实读取

**Task**: `phase2-adapter-sessions`
**Status**: `完成`
**Assigned Agent**: `codex`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:00 +0800`
**Started At**: `2026-04-19 02:00 +0800`
**Completed At**: `2026-04-20 02:12 +0800`
**Condition**: `Epic 完成，4 个 Runtime sessions 真实读取均已交付`

---

## Goal

在 `RuntimeAdapter` 抽象上扩展 `listSessions()`，并在 4 个 adapter 中真实读取各工具的会话目录，返回统一的 `SessionSummary[]`。

## Scope

- 在 `packages/core/src/adapters/base.ts` 增加 `listSessions(): Promise<SessionSummary[]>` 接口
- Claude：读取 `~/.claude/sessions/` 与 `~/.claude/history/`
- Codex：读取 Codex CLI 的 `session_index` 与 `logs/`
- OpenClaw：读取 `tasks/`、`agents/`、`flows/` 中的会话级产物
- Hermes：读取 `sessions/` 与 `config/` 中的对应元信息
- 产出时间、标题、消息数、最后活跃时间、关联 runtime
- 确认 `SessionSummary` 模型字段是否需要补充；如补充需同步 `packages/core/src/models/session.ts` 导出
- 保持只读：不写入源目录

## Out of Scope

- 不写 SQLite（由 `phase2-incremental-indexer` 负责）
- 不做 Web 页面改造

## Files or Modules

- `packages/core/src/adapters/*.ts`
- `packages/core/src/adapters/shared.ts`
- `packages/core/src/models/session.ts`

## Acceptance

- [ ] `RuntimeAdapter.listSessions()` 接口在 `base.ts` 定义
- [ ] 4 个 adapter 都有真实实现（目录不存在时返回空数组，不抛错）
- [ ] 单元测试覆盖至少 1 个 adapter 的解析路径（可用 fixture 目录）
- [ ] `pnpm typecheck` / `pnpm build` 通过

## Notes

- 依赖：无（本任务是后续 indexer 与 Web sessions 页的基础）
- 注意 `AGENTS.md` 约束：不得在组件中直接 import 各工具原始目录结构

## Result

- <待完成后填写>

## Verification

- `pnpm --filter @relay-hub/core test`
- `pnpm typecheck`

## Report

- `reports/codex/2026-04-20-phase2-closeout.md`
