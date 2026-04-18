# RuntimeAdapter 抽象补 listSessions / listArtifacts

**Task**: `phase2-adapter-base-methods`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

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

- [ ] 接口加入且 4 个现有 adapter 编译通过
- [ ] `pnpm typecheck` / `pnpm build` 通过

## Notes

- 层级: L1
- 依赖：`phase2-models-extend`
- Epic: `phase2-adapter-sessions` / `phase2-adapter-artifacts`

## Result

- <待完成后填写>

## Verification

- `pnpm typecheck`

## Report

- `<report-path>`
