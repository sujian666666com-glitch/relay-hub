# 第一阶段 Runtime 总览验收补齐

**项目**: relay-hub
**模块**: packages/core, packages/web, scripts
**日期**: 2026-04-17
**Agent**: claw / openai-codex-gpt-5.4
**提交**: 未提交

---

## 概述
补齐了第一阶段 Runtime 总览验收缺口，改进了运行状态判定、版本探测与 Dashboard 展示，并新增可重复执行的验收脚本。

## 新增/变更文件
- `packages/core/src/collectors/discovery.ts`：增加进程探测、命令版版本探测、来源可用性补充与更细的状态判定
- `packages/core/src/index.ts`：补充 discovery 导出
- `packages/web/src/components/dashboard-page-content.tsx`：明确展示路径、版本回退说明、未检测到提示与状态说明
- `packages/web/src/i18n/translations.ts`：补充 Runtime 总览相关中英文文案
- `scripts/verify-phase1-runtime-overview.mjs`：新增第一阶段 Runtime 总览验收脚本
- `scripts/check-web-smoke.mjs`：兼容中英文页面文案，避免 smoke 校验误报
- `package.json`：新增 `pnpm verify:phase1:runtimes` 脚本

## 设计决策
- 版本探测不再只依赖各目录中的 `package.json`，优先读运行时已有版本文件，再回退到 CLI `--version`
- 状态判定改为“目录发现 + 进程扫描”组合，避免把已安装但未运行和正在运行混为一谈
- Dashboard 对未安装、已安装但版本不可得、运行中/空闲分别给出明确提示，减少误导性展示
- smoke 脚本兼容中英文文案，避免因为默认语言不同导致验收失败

## 类型检查 / 测试
- `pnpm typecheck`
- `pnpm verify:phase1:runtimes`
- `pnpm smoke:web`

## 风险与后续
- Hermes 当前仍无法通过 CLI 直接拿到版本号，暂以 `unknown` 展示并给出回退说明
- 当前进程匹配仍基于启发式规则，后续若 adapter 层完善，可把状态判定进一步下沉到各 runtime adapter
