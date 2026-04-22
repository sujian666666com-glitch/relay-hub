import { Command } from "commander";
import { runtimeAdapters, type RuntimeId } from "@relay-hub/core";

export function registerInspectCommand(program: Command): void {
  program
    .command("inspect <runtime>")
    .description("查看单个 runtime 的 discover 与 health 详情")
    .action(async (runtime: RuntimeId) => {
      const registration = runtimeAdapters.find((candidate) => candidate.runtimeId === runtime);
      if (!registration) {
        console.error(`Unknown runtime: ${runtime}`);
        process.exitCode = 1;
        return;
      }

      const [snapshot, health] = await Promise.all([
        registration.adapter.discover(),
        registration.adapter.health(),
      ]);

      console.log(JSON.stringify({
        runtime,
        snapshot,
        health,
      }, null, 2));
    });
}
