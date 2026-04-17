# 落地第一阶段 4 个 Runtime Adapter 的 discover 能力

**Task**: `phase1-runtime-adapters-discover`
**Status**: `完成`
**Assigned Agent**: `codex`
**Collaborators**: `none`
**Created At**: `2026-04-17 15:31 +0800`
**Started At**: `2026-04-17 16:04 +0800`
**Completed At**: `2026-04-17 16:12 +0800`
**Condition**: `已完成，adapter discover 已接入统一调度并通过类型/构建/基础测试验证`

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

- [x] 4 个 runtime 都有独立 adapter 文件并实现 `discover()`
- [x] adapter 注册/调度层可统一返回 `RuntimeSnapshot[]`
- [x] 单个 adapter 失败不会拖垮全部 discovery 结果
- [x] 类型检查通过，必要时补充基础测试

## Notes

- 当前仓库只有 `packages/core/src/adapters/base.ts`，尚无具体 adapter 实现

## Result

- 已新增 `claude / codex / openclaw / hermes` 4 个独立 adapter 文件。
- 已新增 adapter 注册层，`discoverRuntimes()` 改为通过统一调度层汇总结果。
- 已将版本探测、进程匹配、状态推导等共享逻辑下沉到 `shared.ts`，避免重复实现。
- 已补充基础测试，验证聚合返回与单 adapter 失败隔离。

## Verification

- `pnpm typecheck`
- `pnpm build`
- `pnpm exec tsc --module commonjs --moduleResolution node --target es2022 --outDir /tmp/relay-hub-core-adapter-test --rootDir . --esModuleInterop --skipLibCheck packages/core/src/adapters/index.test.ts`
- `node --test /tmp/relay-hub-core-adapter-test/packages/core/src/adapters/index.test.js`

## Report

- [reports/codex/2026-04-17-phase1-runtime-adapters-discover.md](/Users/ik/Desktop/team/reports/codex/2026-04-17-phase1-runtime-adapters-discover.md)
