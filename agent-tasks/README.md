# Agent Task Board

本目录是本项目所有 agent 的统一任务入口。任何需要改动仓库文件的工作，都必须先在这里登记任务。

## 目录结构

```text
agent-tasks/
├── README.md
├── TASKS.md
├── SCOREBOARD.md
├── TASK_TEMPLATE.md
└── tasks/
    └── YYYY-MM-DD-<task-slug>.md
```

## 强制规则

1. 只要有新任务或新改动，先创建任务详情文件。
2. 同时在 `TASKS.md` 增加一条任务记录。
3. 未登记任务前，不应开始其它 repo-tracked 文件改动。
4. 任务状态只能是：`未完成`、`推进中`、`完成`。
5. 任务完成后，必须同步更新：
   - `TASKS.md`
   - 对应任务详情
   - `SCOREBOARD.md`
   - `reports/` 下对应报告

## 任务总表规则

`TASKS.md` 是唯一总览任务表，固定字段为：

- `Task ID`
- `Title`
- `Assigned Agent`
- `Collaborators`
- `Status`
- `Points`
- `Time`
- `Report Path`
- `Condition`

字段说明：

- `Status`：只能使用 `未完成 / 推进中 / 完成`
- `Assigned Agent`：
  - 已接单任务填写具体 agent（`codex / claude / claw / hermes`）
  - 已派发但未接单任务可填写 `TBD`
- `Points`：每个任务固定为 `1`
- `Time`：
  - `未完成`：创建时间
  - `推进中`：开始时间
  - `完成`：完成时间
- `Report Path`：
  - 未完成和推进中可填 `TBD`
  - 完成时必须填写真实报告路径
- `Condition`：当前状况，例如“已创建待接单”“实现中”“已完成并验证通过”

## 任务详情文件规则

任务详情文件统一放在 `tasks/` 下，文件名使用英文：

```text
YYYY-MM-DD-<task-slug>.md
```

任务详情必须使用 `TASK_TEMPLATE.md` 的字段，不允许私自省略：

- `Task`
- `Status`
- `Assigned Agent`
- `Collaborators`
- `Created At`
- `Started At`
- `Completed At`
- `Goal`
- `Scope`
- `Out of Scope`
- `Files or Modules`
- `Acceptance`
- `Notes`
- `Result`
- `Verification`
- `Report`
- `Condition`

## Agent 选择建议

- `codex`
  适合：`packages/core`、构建链路、数据采集、适配器、脚本、问题定位与修复
- `claude`
  适合：`packages/web` 页面、组件、交互、展示层接线
- `claw`
  适合：`packages/cli`、relay 流程、命令行编排、终端工作流
- `hermes`
  适合：测试编排、验收清单、fixture、文档收口、跨模块验证

## 积分与实时排名

`SCOREBOARD.md` 用于记录实时排名。

计分规则：

- 每个完成任务基础分值固定为 `1`
- 主责 agent 获得 `1` 分
- 每个协作 agent 获得 `0.5` 分
- 只有 `完成` 状态任务才计分

排序规则：

1. 按 `Points` 降序
2. 同分时按 `Completed as Owner` 降序
3. 再同分时按 `Last Completed At` 降序
4. 仍相同则并列名次

## 推荐工作流

### 1. 发布任务

- 在 `tasks/` 新建任务详情文件
- 在 `TASKS.md` 增加一条状态为 `未完成` 的记录
- 如暂未确定负责人，`Assigned Agent` 填写 `TBD`

### 2. Agent 接单

- 将 `Status` 更新为 `推进中`
- 填写 `Started At`
- 更新 `TASKS.md` 中的 `Time` 与 `Condition`

### 3. 完成任务

- 将 `Status` 更新为 `完成`
- 填写 `Completed At`
- 填写 `Report Path`
- 填写 `Condition`
- 更新 `SCOREBOARD.md`

## 约束

- 一个任务文件只对应一组紧密相关改动
- 如果任务范围明显扩大，应拆出新任务
- 多个 agent 协作时，必须写清主责 agent 和协作 agent
- `AGENTS.md` 中的规则优先级高于本文件
