# phase2-sqlite-schema — Agent 报告

- **Agent**: `claude`
- **Task**: `phase2-sqlite-schema`
- **Started**: `2026-04-18 21:10 +0800`
- **Completed**: `2026-04-18 21:20 +0800`

## Summary

在第一阶段 SQLite 骨架上扩展 4 张新表及对应索引，并暴露 prepared statement helper 方法。

## Changes

### schema.ts — 新增 4 表 + 3 索引

- `sessions(id PK, runtime_id, title, started_at, last_active_at, message_count, source_path UNIQUE, source_mtime, source_hash)`
- `artifacts(id PK, runtime_id, kind, name, path UNIQUE, mtime, size, hash)`
- `events(id AUTOINCREMENT, runtime_id, kind, payload_json, occurred_at)`
- `sync_cursor(scope PK, last_scan_at, last_mtime, last_hash)`
- 索引：`idx_sessions_runtime_active`, `idx_artifacts_runtime_kind`, `idx_events_occurred_at`

### database.ts — 5 个 helper 方法 + 4 个 Row 类型

- `upsertSession(SessionRow)` — ON CONFLICT(source_path) DO UPDATE
- `upsertArtifact(ArtifactRow)` — ON CONFLICT(path) DO UPDATE
- `insertEvent(EventRow)` → lastInsertRowid
- `getCursor(scope)` → SyncCursorRow | undefined
- `setCursor(SyncCursorRow)` — ON CONFLICT(scope) DO UPDATE
- 导出类型：`SessionRow`, `ArtifactRow`, `EventRow`, `SyncCursorRow`

### database.test.ts — 5 个单测

1. 建库后 4 张新表存在
2. upsertSession 插入 + 重复 upsert 幂等
3. upsertArtifact 插入 + 重复 upsert 幂等
4. insertEvent 返回自增 ID
5. getCursor / setCursor 读写 + 幂等更新

## Verification

```
node --import tsx --test packages/core/src/db/database.test.ts
# 5/5 pass

pnpm --filter @relay-hub/core typecheck  ✓
pnpm --filter @relay-hub/core build      ✓
pnpm --filter @relay-hub/cli build       ✓
```

## Notes

- web 包构建失败（`mock-data.ts` 中 `import kind {` 语法错误）为已有问题，与本次改动无关。
- 所有 DDL 使用 `CREATE IF NOT EXISTS`，保证幂等。
