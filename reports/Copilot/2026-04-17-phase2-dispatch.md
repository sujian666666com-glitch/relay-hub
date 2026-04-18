# 第二阶段差距评估与任务派发

**项目**: relay-hub
**模块**: agent-tasks, docs
**日期**: 2026-04-17
**Agent**: Copilot (Claude Opus 4.7)
**提交**: chore(repo): 第二阶段差距评估与 10 个任务派发

---

## 概述

第一阶段（Runtime 总览真实、SQLite 骨架、adapter discover、README/commit 规范）已收口。本次基于 `docs/ai-hub-unified.md` 与用户澄清，评估第二阶段差距并把剩余工作拆成 10 个可独立接单任务发布到 `agent-tasks/`，不指定负责人。

## 第二阶段目标（来自用户澄清）

- 会话/资产真实读取（Claude sessions/history/skills、Codex session_index/logs/prompts、OpenClaw tasks/agents/flows/skills、Hermes sessions/config/skills）
- 统一索引（SQLite 增加 sessions / artifacts / events，支持增量）
- 进程实时监控（在线/离线变化，推送前端）
- Web 三页（Sessions / Artifacts / Monitor）全面接真实数据
- 验收目标：跨工具最近会话、统一资产列表、在线/离线变化、增量索引

## 差距评估

| 维度 | 现状 | Phase 2 交付 |
|---|---|---|
| Adapter `discover()` | ✅ 已完成 | — |
| Adapter `listSessions()` | ❌ 缺 | `phase2-adapter-sessions` |
| Adapter `listArtifacts()` | ❌ 缺 | `phase2-adapter-artifacts` |
| SQLite 表 | runtimes / runtime_snapshots | +sessions / artifacts / events / sync_cursor |
| 增量索引器 | ❌ 无 | `phase2-incremental-indexer` + CLI `relay-hub sync` |
| 进程监控 | 文件态 discover | `phase2-process-monitor` (ps / 状态变化事件) |
| 实时推送 | ❌ 无 | `phase2-realtime-push` (SSE) |
| Sessions 页 | mock | 真实 SQLite 聚合 |
| Artifacts 页 | mock | 真实 SQLite 聚合 + kind 分组 |
| Monitor 页 | mock | SSE 实时状态 |
| 验收 | Phase 1 已有 | `pnpm verify:phase2` 新增 |

## 任务拆分与依赖

```
adapter-sessions ─┐
adapter-artifacts ─┼─> sqlite-index-schema ─> incremental-indexer ─┬─> web-sessions-real
                   │                                                └─> web-artifacts-real
process-monitor ───────────────> realtime-push ─> web-monitor-realtime
                                                    └─> acceptance（收官）
```

## 新增/变更文件

- `agent-tasks/tasks/2026-04-17-phase2-gap-dispatch.md`（本派发任务）
- `agent-tasks/tasks/2026-04-17-phase2-adapter-sessions.md`
- `agent-tasks/tasks/2026-04-17-phase2-adapter-artifacts.md`
- `agent-tasks/tasks/2026-04-17-phase2-sqlite-index-schema.md`
- `agent-tasks/tasks/2026-04-17-phase2-incremental-indexer.md`
- `agent-tasks/tasks/2026-04-17-phase2-process-monitor.md`
- `agent-tasks/tasks/2026-04-17-phase2-realtime-push.md`
- `agent-tasks/tasks/2026-04-17-phase2-web-sessions-real.md`
- `agent-tasks/tasks/2026-04-17-phase2-web-artifacts-real.md`
- `agent-tasks/tasks/2026-04-17-phase2-web-monitor-realtime.md`
- `agent-tasks/tasks/2026-04-17-phase2-acceptance.md`
- `agent-tasks/TASKS.md`：新增 11 行
- `agent-tasks/SCOREBOARD.md`：新增 `copilot` 记录，标注 10 个 TBD 任务不计个人
- `tasks.md`：新增第二阶段派发章节

## 设计决策

- **SSE 而非 WebSocket**：监控只是单向推送，SSE 简单、无需新依赖、可穿透 Next.js route handler
- **增量策略优先 mtime+size、回退 hash**：macOS/Linux 文件系统 mtime 粒度够用；hash 仅在可疑时兜底，控制开销
- **状态变化入 events 表**：monitor 的生产者与 Web 消费者通过 DB + EventEmitter 解耦，后续任务可单独替换任一端
- **10 个任务粒度**：每个任务可在 1 天内完成且独立可测，避免单任务过大阻塞排期

## 类型检查 / 测试

本次仅登记任务与文档，无代码改动。未执行 `pnpm typecheck` / `pnpm build`。

## 风险与后续

- Claude/Codex/OpenClaw/Hermes 的源目录结构若与 `docs/ai-hub-unified.md` 记载不符，`phase2-adapter-sessions` / `phase2-adapter-artifacts` 接单 agent 需先以实测目录为准并在任务 `Notes` 中补记
- 进程签名（`getProcessSignature`）跨平台差异留给 `phase2-process-monitor` 接单 agent 权衡
- `relay-hub sync` 命令首次设计：是否常驻 daemon 由 `phase2-process-monitor` 决定；本批任务按"按需触发 + 事件驱动"拆分
