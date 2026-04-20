# 扩展 SessionSummary / ArtifactRef 类型定义

**Task**: `phase2-models-extend`
**Status**: `完成`
**Assigned Agent**: `hermes`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: `2026-04-18 20:55 +0800`
**Completed At**: `2026-04-20 02:12 +0800`
**Condition**: `已完成，模型字段与契约测试已纳入 Phase 2 收口验证`

---

## Goal

为 Phase 2 统一索引与 Web 页面补齐 `SessionSummary` / `ArtifactRef` 字段；引入 `ArtifactKind` 枚举。

## Scope

- `packages/core/src/models/session.ts`：补 `sourcePath` / `sourceMtime` / `sourceHash?` / `messageCount` / `lastActiveAt`
- `packages/core/src/models/artifact.ts`：补 `kind: ArtifactKind`（`skill | prompt | task | log | flow | agent | command | config`）、`mtime` / `size` / `hash?`
- 导出到 `packages/core/src/index.ts`
- 字段命名与 DB 列保持一致（camelCase ↔ snake_case 映射集中于 indexer）

## Out of Scope

- 不实现 adapter / indexer / DB（各自独立任务）

## Files or Modules

- `packages/core/src/models/session.ts`
- `packages/core/src/models/artifact.ts`
- `packages/core/src/models/index.ts`
- `packages/core/src/index.ts`

## Acceptance

- [x] 字段添加完成，原有导入不破坏
- [x] `pnpm typecheck` 通过

## Notes

- Epic: `phase2-adapter-sessions` / `phase2-adapter-artifacts`
- 层级: L1
- 下游依赖：`phase2-adapter-base-methods` 与所有 L2 adapter 任务

## Result

- `SessionSummary` 已包含 `sourcePath` / `sourceMtime` / `sourceHash?` / `messageCount` / `lastActiveAt`
- `ArtifactRef` 已包含 `kind` / `mtime` / `size` / `hash?`
- `packages/core/src/models/contracts.test.ts` 已覆盖模型契约并在 Phase 2 收口回归通过

## Verification

- `pnpm typecheck`

## Report

- `reports/codex/2026-04-20-phase2-closeout.md`
