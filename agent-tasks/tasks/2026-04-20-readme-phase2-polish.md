# README 补充第二阶段完成状态与当前使用说明

**Task**: `readme-phase2-polish`
**Status**: `完成`
**Assigned Agent**: `codex`
**Collaborators**: `none`
**Created At**: `2026-04-20 02:20 +0800`
**Started At**: `2026-04-20 02:20 +0800`
**Completed At**: `2026-04-20 02:22 +0800`
**Condition**: `已完成，README 已同步第二阶段完成状态与当前使用说明`

---

## Goal

更新根目录 `README.md`，让其准确反映当前第二阶段已完成状态、验收入口和主要能力。

## Scope

- 更新第二阶段现状描述
- 补充当前推荐使用路径与验收命令
- 保持内容与已完成实现一致

## Out of Scope

- 不重写 docs 设计文档
- 不改业务代码

## Files or Modules

- `README.md`
- `agent-tasks/`
- `reports/`

## Acceptance

- [x] README 与第二阶段当前状态一致
- [x] 命令入口和验收方式清晰

## Notes

- 这是文档同步任务，不涉及业务逻辑改动

## Result

- 补充默认 SQLite 路径 `~/.relay-hub/relay-hub.db`
- 补充首次推荐流程：`install -> sync -> dev:web`
- 补充 `pnpm verify:phase2` 的直接收官入口
- 补充 `node:sqlite` ExperimentalWarning 的说明

## Verification

- `sed -n '1,220p' README.md`

## Report

- `reports/codex/2026-04-20-readme-phase2-polish.md`
