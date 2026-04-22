# [L2/核心] HandoffPacket 投递状态管理

**Task**: `phase4-packet-delivery`
**Status**: `未完成`
**Assigned Agent**: `TBD`
**Collaborators**: `none`
**Created At**: `2026-04-22 16:00 +0800`
**Started At**: ``
**Completed At**: ``
**Condition**: `已创建待接单`

---

## Goal

为 HandoffPacket 增加投递状态追踪，解决"packet 生成了但下游没消费"的可见性问题。

## Scope

- handoff_packets 投递状态流转：`pending → acknowledged → (completed)`，失败场景：`pending → failed`，超期：`pending → expired`
- `RelayService.acknowledgePacket(stepId)` — 下游确认收到 packet
- `RelayService.failPacket(stepId, reason)` — 标记 packet 投递失败
- `RelayService.expirePackets(olderThanMs)` — 批量过期长时间未确认的 packets
- packet 状态影响 step 推进：未 acknowledged 的 packet 给出警告但不阻塞（当前阶段）
- timeline 记录 `packet_acknowledged` / `packet_failed` / `packet_expired` 事件
- `RelayJobDetail` 中展示 packet 投递状态

## Out of Scope

- 自动投递机制（当前 packet 仍由 CLI 手动推进）
- packet 内容加密

## Files or Modules

- `packages/core/src/services/relay.service.ts`
- `packages/core/src/db/database.ts`

## Acceptance

- [ ] packet 状态可正确流转
- [ ] acknowledgePacket 更新状态和时间戳
- [ ] expirePackets 批量过期有效
- [ ] RelayJobDetail 中可见投递状态
- [ ] 单元测试覆盖
- [ ] `pnpm typecheck` 通过

## Notes

- 依赖 `phase4-relay-schema-migrate`

## Result

-

## Verification

- `pnpm typecheck`
- `pnpm build`
- 单元测试

## Report

-
