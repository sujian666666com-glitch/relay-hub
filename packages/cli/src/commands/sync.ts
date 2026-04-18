import { Command } from "commander";
import { runtimeAdapters } from "@relay-hub/core";
import { RelayDatabase } from "@relay-hub/core";
import { syncSessions, syncArtifacts } from "@relay-hub/core";

export function registerSyncCommand(program: Command): void {
  program
    .command("sync")
    .description("Sync sessions and artifacts from all AI runtimes into local database")
    .option("--runtime <id>", "Sync only a specific runtime (claude, codex, openclaw, hermes)")
    .option("--verbose", "Show detailed output")
    .action(async (options) => {
      const start = Date.now();
      const db = RelayDatabase.create();

      try {
        const targets = options.runtime
          ? runtimeAdapters.filter(r => r.runtimeId === options.runtime)
          : runtimeAdapters;

        if (targets.length === 0) {
          console.error(`No runtimes found${options.runtime ? ` matching "${options.runtime}"` : ""}`);
          process.exit(1);
        }

        let totalSessions = { added: 0, updated: 0, removed: 0 };
        let totalArtifacts = { added: 0, updated: 0, removed: 0 };
        let hasError = false;

        for (const { runtimeId, adapter } of targets) {
          try {
            const sessionResult = await syncSessions(runtimeId, adapter, db);
            const artifactResult = await syncArtifacts(runtimeId, adapter, db);

            totalSessions.added += sessionResult.added;
            totalSessions.updated += sessionResult.updated;
            totalSessions.removed += sessionResult.removed;
            totalArtifacts.added += artifactResult.added;
            totalArtifacts.updated += artifactResult.updated;
            totalArtifacts.removed += artifactResult.removed;

            console.log(
              `[${runtimeId}] sessions: +${sessionResult.added} ~${sessionResult.updated} -${sessionResult.removed} | artifacts: +${artifactResult.added} ~${artifactResult.updated} -${artifactResult.removed}`
            );
          } catch (err) {
            hasError = true;
            console.error(`[${runtimeId}] error: ${err}`);
          }
        }

        const elapsedMs = Date.now() - start;
        console.log(`\nDone in ${elapsedMs}ms`);
        console.log(`Sessions: +${totalSessions.added} ~${totalSessions.updated} -${totalSessions.removed}`);
        console.log(`Artifacts: +${totalArtifacts.added} ~${totalArtifacts.updated} -${totalArtifacts.removed}`);

        if (hasError) process.exit(1);
      } finally {
        db.close();
      }
    });
}