# Phase 2 收口与运行时修复

**项目**: relay-hub
**模块**: `packages/core` / `packages/web` / `packages/cli` / `scripts` / `agent-tasks`
**日期**: 2026-04-20
**Agent**: Codex
**提交**: 未提交

---

## 概述

完成第二阶段剩余收口工作：修复 Web 侧 SQLite 运行时故障，消除 openclaw 重复 `sessionId` 导致的全量 sync 失败，新增 `pnpm verify:phase2` 自动验收入口，并同步更新 README、任务板与阶段清单。

## 新增/变更文件

- `packages/core/src/db/database.ts`：将 DB 实现切到 `node:sqlite`，修复 Next/Web 运行时访问 SQLite 失败
- `packages/core/src/collectors/monitor.ts`：修复 `stopWatch()` 后晚到回调继续写库的竞态
- `packages/core/src/adapters/openclaw.ts`：合并重复 `sessionId`，避免 `sessions.id` 主键冲突
- `packages/core/src/adapters/openclaw.test.ts`：补重复会话合并测试
- `packages/core/src/collectors/indexer.test.ts`：适配 `node:sqlite`
- `packages/web/next.config.ts` 与 `packages/web/src/app/api/*`：明确 SQLite 相关 API 跑在 Node 运行时
- `scripts/verify-phase2.mjs`：新增第二阶段自动验收脚本
- `package.json` / `README.md` / `tasks.md` / `agent-tasks/*`：补验收命令、阶段状态和任务闭环

## 设计决策

- 不再让 Web API 依赖 `better-sqlite3` 的打包兼容性，改用 Node 22 自带 `node:sqlite`，直接规避 Next dev/runtime 对 CJS native 模块的错误包装。
- `verify:phase2` 采用“二轮 sync + SQLite 统计 + 临时 Web 实例 + smoke + SSE 首包”的组合，覆盖第二阶段真实数据、增量索引和实时通道三条主线。
- `openclaw` 的重复会话在 adapter 层合并，而不是在 indexer/DB 层特殊兜底，保持下游模型与表结构简单。

## 类型检查 / 测试

- `pnpm typecheck`
- `pnpm build`
- `pnpm smoke:web http://127.0.0.1:8891`
- `node --import tsx --test packages/core/src/models/contracts.test.ts packages/core/src/db/database.test.ts packages/core/src/adapters/*.test.ts packages/core/src/collectors/*.test.ts`
- `pnpm exec tsx packages/cli/src/index.ts sync`
- `pnpm verify:phase2`

## 风险与后续

- `node:sqlite` 目前仍会输出 ExperimentalWarning，但在当前 Node 22 环境下已能稳定支撑本仓库第二阶段能力。
- `/api/monitor` 仍沿用旧 mock 结构，仅作为 smoke 兼容接口存在；若第三阶段要统一监控 API 表面，建议再单独整理。
