# 前端中英切换支持

**项目**: relay-hub
**模块**: packages/web
**日期**: 2026-04-17
**Agent**: OpenClaw main
**提交**: 未提交

---

## 概述
为当前前端控制台补上最小可用的中英切换能力，默认中文，支持在侧边导航顶部一键切换为英文，并持久化到 localStorage。

## 新增/变更文件
- `packages/web/src/i18n/translations.ts`：集中维护中英文本
- `packages/web/src/i18n/provider.tsx`：提供 locale 状态与切换能力
- `packages/web/src/components/language-switcher.tsx`：语言切换按钮
- 多个 page/content 组件：接入翻译文本
- `packages/web/src/app/globals.css`：补充切换器样式

## 设计决策
- 采用项目内最小 i18n 实现，不新增第三方依赖，避免违反“新增依赖先确认”规则
- 保持 `core` 不变，只在 `web` 内处理展示层语言
- 用 client wrapper 承接交互，避免把布局和数据层做大改

## 类型检查 / 测试
- 已执行 `pnpm typecheck`，通过
- 已验证 `http://127.0.0.1:8888/dashboard` 服务端返回中文导航和中文标题
- 已补充状态徽章文案中英切换

## 风险与后续
- 当前覆盖主导航、主要页面和状态徽章，后续新增页面时要继续补字典
- 当前仍是项目内轻量 i18n，后续如果文案规模继续扩大，再评估是否升级为系统化方案
