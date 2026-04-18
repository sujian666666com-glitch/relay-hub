# RuntimeAdapter 抽象补 listSessions / listArtifacts

**Task**: `phase2-adapter-base-methods`
**Status**: `完成`
**Assigned Agent**: `composer`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: `2026-04-18 22:05 +0800`
**Completed At**: `2026-04-18 22:15 +0800`
**Condition**: `已完成：接口与默认空实现已在仓库中落地，typecheck/build 通过`

---

## Goal

在 `RuntimeAdapter` 接口加入 `listSessions()` / `listArtifacts()` 两个抽象方法，提供默认空实现防止下游全部报错。

## Scope

- `packages/core/src/adapters/base.ts`：
  - `listSessions(): Promise<SessionSummary[]>`（默认返回 `[]`）
  - `listArtifacts(): Promise<ArtifactRef[]>`（默认返回 `[]`）
- `packages/core/src/adapters/shared.ts`：如有公共 fs 扫描 helper 在此集中
- 保留现有 `discover()` 签名不变

## Out of Scope

- 不实现具体 runtime 逻辑

## Files or Modules

- `packages/core/src/adapters/base.ts`
- `packages/core/src/adapters/shared.ts`
- `packages/core/src/adapters/index.ts`

## Acceptance

- [x] 接口加入且 4 个现有 adapter 编译通过
- [x] `pnpm typecheck` / `pnpm build` 通过

## Notes

- 层级: L1
- 依赖：`phase2-models-extend`
- Epic: `phase2-adapter-sessions` / `phase2-adapter-artifacts`

## Result

- `packages/core/src/adapters/base.ts` 已定义 `listSessions` / `readSession` / `listArtifacts`；`shared.ts` 中 `createFilesystemRuntimeAdapter` 对 sessions/artifacts 返回空列表、`readSession` 返回 `null`。
- 各 filesystem adapter（claude / codex / openclaw / hermes）经 `createFilesystemRuntimeAdapter` 或扩展（如 codex 覆盖 `listArtifacts`）满足接口。

## Verification

- `pnpm typecheck`
- `pnpm build`
- `pnpm exec tsx --test src/adapters/index.test.ts`（在 `packages/core` 下）

## Report

- [reports/composer/2026-04-18-phase2-adapter-base-methods.md](/Users/ik/Desktop/team/reports/composer/2026-04-18-phase2-adapter-base-methods.md)
