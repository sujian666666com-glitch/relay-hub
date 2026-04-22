# [Epic] 可恢复执行

**Task**: `phase4-recoverable-relay`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `Epic 已创建，含 8 个 L2 Story`

---

## Goal

将 Relay 从"状态流转"升级成"可恢复执行"，让任务被打断后系统知道从哪里恢复，而不是重新猜。

## Scope

- relay_steps 增加 retry policy / timeout / cancellation / idempotency key
- relay_jobs 增加 resume / replay / restart-from-step
- handoff_packets 增加投递状态：pending / acknowledged / failed / expired
- 失败类型分层：user_error / runtime_unavailable / parse_failed / timeout / internal_error
- CLI 增加 resume / replay / cancel 命令

## Out of Scope

- 自动调度策略（Phase 7）
- 声明式路由（Phase 5）

## L2 Stories

1. `phase4-relay-model-extend` — 扩展 Relay 模型
2. `phase4-relay-schema-migrate` — SQLite Schema 迁移
3. `phase4-failure-classification` — 失败类型分层与错误码
4. `phase4-retry-engine` — retry 引擎实现
5. `phase4-timeout-cancel` — 超时检测与取消
6. `phase4-resume-replay` — resume / replay / restart-from-step
7. `phase4-packet-delivery` — HandoffPacket 投递状态管理
8. `phase4-cli-recovery` — CLI recovery 命令

## Acceptance

- [ ] relay_steps 支持 retry / timeout / cancel
- [ ] relay_jobs 支持 resume / replay
- [ ] handoff_packets 有投递状态追踪
- [ ] 失败有分层分类
- [ ] CLI 可执行 resume / replay / cancel

## Notes

- 这是 Phase 4 最核心的 Epic，决定系统是否"能用稳"
- Epic 本身不计分，只有 L2 Story 计分
