import { Command } from "commander";
import { runtimeAdapters } from "@relay-hub/core";

export function registerLsCommand(program: Command): void {
  program
    .command("ls")
    .description("查看 4 个 runtime 的安装状态、运行状态与健康信息")
    .action(async () => {
      const rows = await Promise.all(runtimeAdapters.map(async ({ runtimeId, adapter }) => {
        try {
          const [snapshot, health] = await Promise.all([
            adapter.discover(),
            adapter.health().catch((error) => ({
              status: "offline" as const,
              details: { error: error instanceof Error ? error.message : String(error) },
            })),
          ]);

          return {
            runtime: runtimeId,
            detected: snapshot ? "yes" : "no",
            status: snapshot?.status ?? "not_detected",
            version: snapshot?.version ?? "—",
            installPath: snapshot?.installPath ?? "—",
            health: health.status,
          };
        } catch (error) {
          return {
            runtime: runtimeId,
            detected: "error",
            status: "error",
            version: "—",
            installPath: "—",
            health: error instanceof Error ? error.message : String(error),
          };
        }
      }));

      console.table(rows);
    });
}
