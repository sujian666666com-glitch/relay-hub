# 修复第一阶段 Runtime 验收脚本与 smoke 前置条件

**项目**: relay-hub
**模块**: scripts, package.json, README.md
**日期**: 2026-04-17
**Agent**: claw / openai-codex-gpt-5.4
**提交**: fix(repo): 收口 runtime 验收返工并清理生成产物

---

## 概述
修复了 `pnpm verify:phase1:runtimes` 直接执行失败的问题，并把 Web smoke 验收拆分为“手动前置条件”与“一键复现”两种清晰用法。

## 新增/变更文件
- `scripts/verify-phase1-runtime-overview.mjs`：改为通过 `node --import tsx` 执行 TS 验收脚本，避免 Node 直接导入 TS 源码时报错
- `scripts/print-phase1-runtime-overview.ts`：新增 Runtime 验收输出脚本
- `scripts/run-web-smoke-standalone.mjs`：新增一键启动 `dev:web` 并执行 smoke 的独立脚本
- `package.json`：新增 `tsx` 依赖和 `pnpm smoke:web:standalone` 命令
- `README.md`：补充 `smoke:web` 的前置条件说明和一键复现方式

## 设计决策
- `verify` 改走 `node --import tsx`，因为当前仓库 `packages/core` 是 TypeScript 源码直出，直接用 Node 执行 `.ts` 链路会遇到 ESM 目录导入解析问题，而 `tsx` CLI 在部分受限环境下还会额外依赖 IPC pipe
- `smoke:web` 保持单一职责，只负责对现有服务做 smoke 校验；新增 `smoke:web:standalone` 负责自动起服务并复现
- 文档里同时保留“手动起服务”和“一键复现”两种路径，兼顾开发调试和验收执行

## 类型检查 / 测试
- `pnpm install`
- `pnpm verify:phase1:runtimes`：通过
- `pnpm smoke:web:standalone`：通过

## 风险与后续
- `smoke:web:standalone` 当前通过读取 dev server 输出判断服务就绪，后续可进一步改为 HTTP 健康探测以降低对日志文案的耦合
- 仓库还没有统一的顶层验收文档，后续可把各 phase 的验证入口集中整理
