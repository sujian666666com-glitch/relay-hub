# 为 4 个 Runtime Adapter 落地 listArtifacts 真实读取

**Task**: `phase2-adapter-artifacts`
**Status**: `完成`
**Assigned Agent**: `codex`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:00 +0800`
**Started At**: `2026-04-19 02:00 +0800`
**Completed At**: `2026-04-20 02:12 +0800`
**Condition**: `Epic 完成，4 个 Runtime artifacts 真实读取均已交付`

---

## Goal

在 `RuntimeAdapter` 抽象上扩展 `listArtifacts()`，并在 4 个 adapter 中真实读取资产（skills、prompts、tasks、logs、flows、agents），返回统一的 `ArtifactRef[]`。

## Scope

- 在 `packages/core/src/adapters/base.ts` 增加 `listArtifacts(): Promise<ArtifactRef[]>` 接口
- Claude：`skills/`、`prompts/`、`agents/`、`commands/`
- Codex：`prompts/`、`logs/`
- OpenClaw：`skills/`、`tasks/`、`flows/`、`agents/`
- Hermes：`skills/`、`config/`
- 每条 `ArtifactRef` 至少含：runtime、kind、name、path、mtime、size
- 如需补 kind 枚举（如 `skill|prompt|task|log|flow|agent|command|config`），同步更新 `packages/core/src/models/artifact.ts`

## Out of Scope

- 不做内容全文索引（只做元信息）
- 不写 SQLite（由 `phase2-incremental-indexer` 负责）

## Files or Modules

- `packages/core/src/adapters/*.ts`
- `packages/core/src/adapters/shared.ts`
- `packages/core/src/models/artifact.ts`

## Acceptance

- [ ] `RuntimeAdapter.listArtifacts()` 接口在 `base.ts` 定义
- [ ] 4 个 adapter 均实现，目录缺失时返回空数组
- [ ] 单元测试覆盖至少 1 个 adapter 的 kind 分类
- [ ] `pnpm typecheck` / `pnpm build` 通过

## Notes

- 依赖：无
- 与 `phase2-adapter-sessions` 可并行

## Result

- <待完成后填写>

## Verification

- `pnpm --filter @relay-hub/core test`
- `pnpm typecheck`

## Report

- `reports/codex/2026-04-20-phase2-closeout.md`
