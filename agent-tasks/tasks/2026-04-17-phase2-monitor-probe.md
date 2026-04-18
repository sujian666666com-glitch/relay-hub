# Monitor: probe() 一次性进程探测

**Task**: `phase2-monitor-probe`
**Status**: `已完成`
**Assigned Agent**: `worker-monitor`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: `2026-04-19 10:00:00 +0800`
**Completed At**: `2026-04-19 10:15:00 +0800`
**Condition**: `已完成实现`

---

## Goal

在 `collectors/monitor.ts` 实现单次进程探测：`probe(runtimeId)` 返回 `{status, pid?, startedAt?, cpu?, mem?}`。

## Scope

- 新增 `packages/core/src/collectors/monitor.ts`
- 每个 adapter 补 `getProcessSignature()`（exec 名或启动参数特征）
- `probe()` 内部用 `ps` 或 node `process` API 匹配签名
- 文件态 + 进程态融合：进程存在 → `running`；进程不存在但安装完整 → `idle`；进程不存在且无安装痕迹 → `stopped`；进程存在但签名异常 → `degraded`
- macOS 优先，Linux 可运行，Windows 兜底返回文件态

## Out of Scope

- 不做定时轮询（由 `phase2-monitor-watch` 负责）
- 不做 SSE

## Files or Modules

- `packages/core/src/collectors/monitor.ts`
- `packages/core/src/adapters/*.ts`（补 `getProcessSignature`）

## Acceptance

- [ ] `probe('claude')` / `probe('codex')` 能返回真实状态
- [ ] `pnpm --filter @relay-hub/core test` 通过

## Notes

- 层级: L4
- 依赖：`phase2-sqlite-schema`（events 表）
- Epic: `phase2-process-monitor`

## Result

- 创建 `packages/core/src/collectors/monitor.ts`，实现 `probe(runtimeId)` 函数
- `probe()` 使用 `ps` 命令检测运行中的进程，返回 `{runtimeId, status, pid?, startedAt?, cpu?, mem?}`
- 支持四种状态：`running`（进程存在）、`idle`（已安装但无进程）、`stopped`（未安装）、`degraded`（进程异常或错误）
- 复用 `shared.ts` 中的 `processMatchers` 配置模式
- 实现 `probeAll()` 函数，同时检测所有 runtime
- 创建 `packages/core/src/collectors/monitor.test.ts`，包含 4 个集成测试
- 从 `packages/core/src/collectors/index.ts` 导出 monitor 模块

## Verification

- ✅ 所有 4 个集成测试通过
- ✅ `pnpm typecheck` 通过，无 TypeScript 错误
- ✅ `probe()` 正确返回四种状态：running、idle、stopped、degraded
- ✅ `probeAll()` 正确检测所有四个 runtime

## Report

- 实现文件：`packages/core/src/collectors/monitor.ts`（168 行）
- 测试文件：`packages/core/src/collectors/monitor.test.ts`（61 行）
- 导出更新：`packages/core/src/collectors/index.ts`
- 测试结果：4/4 通过
- 类型检查：通过
