import { Command } from "commander";
import { RelayDatabase, type RuntimeId } from "@relay-hub/core";

export function registerSessionsCommand(program: Command): void {
  program
    .command("sessions")
    .description("读取 SQLite 中最近的跨工具会话")
    .option("--runtime <id>", "只查看某个 runtime 的会话（claude/codex/openclaw/hermes）")
    .option("--limit <n>", "限制返回条数", "10")
    .action((options: { runtime?: RuntimeId; limit?: string }) => {
      const db = RelayDatabase.create();

      try {
        const limit = Number.parseInt(options.limit ?? "10", 10);
        const rows = options.runtime
          ? db.raw.prepare(`
              SELECT runtime_id, id, title, last_active_at, message_count, source_path
              FROM sessions
              WHERE runtime_id = ?
              ORDER BY last_active_at DESC
              LIMIT ?
            `).all(options.runtime, limit)
          : db.raw.prepare(`
              SELECT runtime_id, id, title, last_active_at, message_count, source_path
              FROM sessions
              ORDER BY last_active_at DESC
              LIMIT ?
            `).all(limit);

        if (rows.length === 0) {
          console.log("No sessions found. Run relay-hub sync first.");
          return;
        }

        console.table(rows.map((row: any) => ({
          runtime: row.runtime_id,
          sessionId: row.id,
          title: row.title,
          lastActiveAt: row.last_active_at,
          messageCount: row.message_count,
          sourcePath: row.source_path,
        })));
      } finally {
        db.close();
      }
    });
}
