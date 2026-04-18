# CLI: relay-hub sync 命令

**项目**: relay-hub
**模块**: packages/cli
**日期**: 2026-04-19
**Agent**: Claude (Team l3-indexer, worker-3)
**提交**: pending

---

## 概述

新增 `relay-hub sync` CLI 子命令，触发 sessions + artifacts 增量同步并输出统计摘要。

## 新增/变更文件

- `packages/cli/src/commands/sync.ts` — sync 子命令实现
- `packages/cli/src/index.ts` — 注册 sync 子命令

## 设计决策

- 使用 Commander.js 子命令模式，便于后续扩展更多命令
- `--runtime <id>` 参数支持单 runtime 过滤
- `--verbose` 参数预留详细输出
- 每个独立 runtime 的错误不阻断其他 runtime 的同步
- 非 0 退出码仅在 sync 过程中出现异常时返回

## 类型检查 / 测试

- pnpm typecheck 全包通过（core + cli + web）
- 实际运行成功同步 171 sessions + 434 artifacts

## 风险与后续

- CLI tsconfig 的 rootDir 调整需确认不影响未来 CLI 子命令新增
- 后续可增加 --watch 模式实现常驻 daemon（Phase 3）
