# 建立第一阶段 SQLite 骨架与 Runtime 快照持久化入口

**项目**: relay-hub
**模块**: `packages/core/src/db/`
**日期**: 2026-04-17
**Agent**: claude (Claude Opus 4)
**提交**: `7547dcb`（主体）、`27b3c44`（验收补丁）

---

## 概述

在 `packages/core` 中建立 SQLite 基础层，定义 `runtimes` 和 `runtime_snapshots` 两张表的最小骨架，为后续 discovery 结果落盘提供基础。

## 新增/变更文件

- `packages/core/src/db/schema.ts` — runtimes 和 runtime_snapshots 表的 DDL（含索引）
- `packages/core/src/db/database.ts` — `RelayDatabase` 类，封装数据库初始化、WAL 模式、外键约束
- `packages/core/src/db/index.ts` — db 模块导出
- `packages/core/src/index.ts` — 增加 `./db` 导出
- `packages/core/package.json` — 新增 better-sqlite3 依赖和 `./db` export 路径

## 设计决策

- 使用 `better-sqlite3` 而非异步驱动：core 包为本地工具，同步 API 更简单可靠
- 默认数据库路径 `~/.relay-hub/relay-hub.db`，可通过参数覆盖
- 启用 WAL 模式和外键约束，确保数据完整性和并发读性能
- `capabilities` 和 `source_json` 等复杂数据用 JSON 文本存储，避免过度规范化

## 类型检查 / 测试

- `pnpm typecheck` — core/cli/web 三包全部通过
- `pnpm build` — 3 包全部成功

## 最小建库/访问验证

从 `packages/core` 目录执行 Node.js 脚本，直接调用 better-sqlite3 + schema 模块：

- 建库成功，Tables: `runtime_snapshots`, `runtimes`, `sqlite_sequence`
- runtimes 列: `id, install_path, version, capabilities, config_json, created_at, updated_at`
- runtime_snapshots 列: `id, runtime_id, status, source_json, snapshot_at`
- INSERT runtimes (id=claude) + SELECT 验证通过
- INSERT runtime_snapshots (runtime_id=claude, status=idle) + SELECT 验证通过（含外键约束）

## 验收回填

Acceptance 四项全部 `[x]`：
1. `packages/core` 存在可初始化的 SQLite 骨架
2. `runtimes` 与 `runtime_snapshots` 表结构明确
3. 有最小验证命令或测试覆盖建库与基础访问
4. 不影响现有 `pnpm typecheck` / `pnpm build`

## 风险与后续

- 当前仅有 schema 和初始化入口，尚无实际读写方法（待 adapter 完成后接入）
- `mkdirSync` 在构造函数中使用同步调用创建目录，后续可考虑异步化
- 顺便修复了 `discovery.ts:166` 的 `??`/`||` 混用类型错误（非本任务范围，但阻塞 typecheck）
