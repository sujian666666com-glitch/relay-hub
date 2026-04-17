# 第一阶段 Runtime Adapter discover 落地

**项目**: relay-hub
**模块**: `packages/core/src/adapters`、`packages/core/src/collectors`
**日期**: 2026-04-17
**Agent**: Codex (GPT-5)
**提交**: `feat(core): 完成 phase1-runtime-adapters-discover adapter 发现层`

---

## 概述
将 `packages/core` 中原先集中式的 runtime discovery 逻辑拆分为 4 个独立 adapter，并新增统一注册/调度层，让 `discoverRuntimes()` 通过 adapter 层聚合返回 `RuntimeSnapshot[]`。

## 新增/变更文件
- `packages/core/src/adapters/claude.ts`：Claude runtime 的 discover 配置与 adapter 实现。
- `packages/core/src/adapters/codex.ts`：Codex runtime 的 discover 配置与 adapter 实现。
- `packages/core/src/adapters/openclaw.ts`：OpenClaw runtime 的 discover 配置与 adapter 实现。
- `packages/core/src/adapters/hermes.ts`：Hermes runtime 的 discover 配置与 adapter 实现。
- `packages/core/src/adapters/shared.ts`：文件系统、版本探测、进程匹配、状态归因的共享 helper 与 adapter 工厂。
- `packages/core/src/adapters/index.ts`：adapter 注册表与统一 discover 调度入口。
- `packages/core/src/adapters/index.test.ts`：验证统一调度聚合与单 adapter 失败隔离的基础测试。
- `agent-tasks/tasks/2026-04-17-phase1-runtime-adapters-discover.md`：回填任务完成状态与验收结果。
- `tasks.md`：同步第一阶段剩余任务状态。

## 设计决策
- 保留现有版本探测与进程匹配能力，只把规则从 `collectors/discovery.ts` 下沉到各 runtime adapter，避免功能回退。
- 统一调度层使用 `Promise.allSettled()` 汇总结果，保证单个 adapter 异常时不会拖垮全量 discovery。
- `listSessions()`、`listArtifacts()`、`readSession()`、`health()` 仅提供第一阶段安全占位实现，不越界推进第二阶段索引与聊天能力。

## 类型检查 / 测试
- `pnpm typecheck`
- `pnpm build`
- `pnpm exec tsc --module commonjs --moduleResolution node --target es2022 --outDir /tmp/relay-hub-core-adapter-test --rootDir . --esModuleInterop --skipLibCheck packages/core/src/adapters/index.test.ts`
- `node --test /tmp/relay-hub-core-adapter-test/packages/core/src/adapters/index.test.js`

## 风险与后续
- 当前 adapter 工厂会各自执行一次进程扫描；在高频刷新场景下可继续优化为单次扫描共享上下文。
- 第一阶段现在仅剩 `phase1-ui-baseline-alignment` 未完成，后续需要把 UI 技术基线与现状文档彻底对齐。
