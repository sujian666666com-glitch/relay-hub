# Relay Hub

## 验证命令

### Runtime 总览验收

直接运行：

```bash
pnpm verify:phase1:runtimes
```

该命令会通过 `node --import tsx` 加载 TypeScript 验收脚本，输出 4 个 Runtime 的状态、安装情况、版本、路径和最近活跃时间。

### Web smoke 验收

有两种方式：

1. 已经手动启动前端时：

```bash
pnpm dev:web
# 保持前台运行或另开一个终端
pnpm smoke:web
```

说明：`pnpm smoke:web` 默认访问 `http://localhost:8888`，要求前端服务已经可访问。

2. 需要一键复现时：

```bash
pnpm smoke:web:standalone
```

该命令会自动启动 `pnpm dev:web`，等待服务就绪后执行 `pnpm smoke:web`，结束后自动退出。
