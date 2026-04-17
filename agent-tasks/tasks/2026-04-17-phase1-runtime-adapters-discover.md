# 落地第一阶段 4 个 Runtime Adapter 的 discover 能力

**Task**: `phase1-runtime-adapters-discover`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-17 15:31 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

将当前集中式 discovery 逻辑收敛为 adapter 驱动，实现第一阶段要求的 4 个 runtime `discover()` 方法。

## Scope

- 为 `claude / codex / openclaw / hermes` 分别创建 adapter
- 建立 adapter 注册/装载机制，统一调度 `discover()`
- 让 `discoverRuntimes()` 和上层调用改为复用 adapter 层
- 增加 adapter 失败隔离与基础测试

## Out of Scope

- 不实现 `listSessions()`、`listArtifacts()` 等第二阶段能力
- 不实现聊天、Relay 或分析逻辑

## Files or Modules

- `packages/core/src/adapters/`
- `packages/core/src/collectors/discovery.ts`
- `packages/core/src/index.ts`
- `packages/core/src/models/`

## Acceptance

- [ ] 4 个 runtime 都有独立 adapter 文件并实现 `discover()`
- [ ] adapter 注册/调度层可统一返回 `RuntimeSnapshot[]`
- [ ] 单个 adapter 失败不会拖垮全部 discovery 结果
- [ ] 类型检查通过，必要时补充基础测试

## Notes

- 当前仓库只有 `packages/core/src/adapters/base.ts`，尚无具体 adapter 实现

## Result

- 待完成后回填

## Verification

- `pnpm typecheck`
- `pnpm build`

## Report

- `TBD`
