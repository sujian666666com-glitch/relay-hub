# Sessions 与 Artifacts 页面及 API 路由

**项目**: relay-hub
**模块**: packages/web（sessions 页面、artifacts 页面、对应 API）
**日期**: 2026-04-17
**Agent**: worker-2 (executor)
**提交**: feat(web): 新增 Sessions 和 Artifacts 页面及 API 路由

---

## 概述

新增 Sessions 和 Artifacts 两个列表页面及其对应的 API 路由，支持查询参数过滤。

## 新增/变更文件

| 文件 | 职责 |
|------|------|
| `packages/web/src/app/sessions/page.tsx` | 会话列表页，表格展示 SessionSummary |
| `packages/web/src/app/artifacts/page.tsx` | 制品列表页，表格展示 ArtifactRef |
| `packages/web/src/app/api/sessions/route.ts` | GET /api/sessions，支持 `?runtime=` 过滤 |
| `packages/web/src/app/api/artifacts/route.ts` | GET /api/artifacts，支持 `?type=` 和 `?sessionId=` 过滤 |

## 设计决策

- **表格布局**: Sessions 和 Artifacts 数据结构扁平，适合表格展示
- **类型徽章**: Artifact 的 type 字段用不同颜色徽章区分（skill=purple, prompt=green, file=blue 等）
- **查询过滤**: API 路由支持可选查询参数，前端暂未调用，为后续对接预留

## 类型检查 / 测试

- API 路由验证：`/api/sessions`、`/api/sessions?runtime=claude`、`/api/artifacts`、`/api/artifacts?type=skill` 均正确返回
- 页面渲染正常，Mock 数据正确展示

## 风险与后续

- 日期格式化使用 `toLocaleString()`，后续可能需要统一格式
- Session ID 截断为前 8 位显示，完整 ID 需 hover 或点击查看
