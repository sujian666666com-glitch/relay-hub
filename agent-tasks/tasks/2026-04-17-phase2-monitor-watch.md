# Monitor: watch() 轮询 + events 写库

**Task**: `phase2-monitor-watch`
**Status**: `已完成`
**Assigned Agent**: `worker-monitor`
**Collaborators**: `none`
**Created At**: `2026-04-17 18:30 +0800`
**Started At**: `2026-04-19 10:20:00 +0800`
**Completed At**: `2026-04-19 10:35:00 +0800`
**Condition**: `已完成实现`

---

## Goal

在 `probe()` 之上实现 `watch(intervalMs, onChange)`：定时轮询 4 个 runtime，状态变化时回调并写入 `events` 表。

## Scope

- `collectors/monitor.ts` 新增 `watch()` 与 `stopWatch()`
- 内部维护 `lastStatus` map，仅在变化时触发
- 变化写 `events`（kind=`status_change`）
- 对外暴露 EventEmitter 或 async iterator
- 单元测试：模拟两次 probe 返回不同结果，onChange 被调用一次

## Out of Scope

- 不做 SSE（由 `phase2-sse-endpoint` 负责）

## Files or Modules

- `packages/core/src/collectors/monitor.ts`

## Acceptance

- [ ] watch 状态变化回调正确
- [ ] events 表有 status_change 写入
- [ ] `pnpm --filter @relay-hub/core test` 通过

## Notes

- 层级: L4
- 依赖：`phase2-monitor-probe`、`phase2-sqlite-schema`
- Epic: `phase2-process-monitor`

## Result

- 在 `packages/core/src/collectors/monitor.ts` 新增 `watch()` 函数，支持定时轮询 4 个 runtime
- `watch(intervalMs, db, onChange)` 接受轮询间隔、数据库实例和可选的回调函数
- 内部维护 `lastStatus` Map，仅在状态变化时触发事件写入和回调
- 状态变化时写入 `events` 表（kind=`status_change`），包含 from/to 状态、pid、cpu、mem 等信息
- 实现 `stopWatch()` 函数，清除定时器和状态映射
- 实现 `isWatching()` 函数，检查监控是否运行中
- 新增 4 个单元测试：watch 初始化、事件写入、stopWatch 清理、重启支持
- 所有 8 个测试通过（包括原有的 4 个 probe 测试）

## Verification

- ✅ 所有 8 个测试通过（4 个 probe 测试 + 4 个 watch 测试）
- ✅ `pnpm typecheck` 通过，无 TypeScript 错误
- ✅ watch 正确初始化并开始监控
- ✅ 状态变化时正确写入 events 表
- ✅ stopWatch 正确清理监控状态
- ✅ 支持监控重启

## Report

- 实现文件：`packages/core/src/collectors/monitor.ts`（新增 72 行，总计 242 行）
- 测试文件：`packages/core/src/collectors/monitor.test.ts`（新增 76 行，总计 137 行）
- 新增函数：`watch()`, `stopWatch()`, `isWatching()`
- 测试结果：8/8 通过
- 类型检查：通过
