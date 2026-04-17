# 收口 Runtime 验收返工并清理生成产物

**项目**: relay-hub
**模块**: repo, scripts, docs, agent-tasks
**日期**: 2026-04-17
**Agent**: codex / GPT-5
**提交**: fix(repo): 收口 runtime 验收返工并清理生成产物

---

## 概述
将 Runtime 验收返工这批真实改动收敛为可提交状态，并清理 `.next-dev`、`.next-prod`、`tsbuildinfo` 带来的大量伪改动噪音。

## 新增/变更文件
- `.gitignore`：忽略 `.next-dev`、`.next-prod` 与 `*.tsbuildinfo`
- `agent-tasks/TASKS.md`、`agent-tasks/SCOREBOARD.md`、`agent-tasks/tasks/2026-04-17-runtime-followup-commit-cleanup.md`：登记并回填本次收口任务
- `agent-tasks/tasks/2026-04-17-phase1-runtime-acceptance-followup.md`：补齐返工任务的验收勾选与验证结论
- `README.md`、`reports/claw/2026-04-17-phase1-runtime-acceptance-followup.md`：同步 `node --import tsx` 与 smoke 验证结果

## 设计决策
- 保留 Runtime 验收返工的真实脚本与文档改动，不把生成产物带入提交
- 通过忽略规则加删除工作区生成文件的方式，一次性消除 `.next-*` 与 `tsbuildinfo` 噪音
- 将 `phase1-runtime-acceptance-followup` 的验证结果回填到任务详情，避免“代码已通过、台账未闭环”的状态

## 类型检查 / 测试
- `pnpm typecheck`
- `pnpm verify:phase1:runtimes`
- `pnpm smoke:web:standalone`
- `git status --short`

## 风险与后续
- `smoke:web:standalone` 仍然依赖启动开发服务器；如果后续需要更稳定的 CI 验收，可再补充更轻量的健康探测或生产构建校验
