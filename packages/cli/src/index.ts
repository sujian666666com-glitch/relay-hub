import { Command } from "commander";
import { registerSyncCommand } from "./commands/sync.js";

const program = new Command();

program
  .name("relay-hub")
  .description("Relay Hub CLI orchestrator")
  .version("0.1.0");

registerSyncCommand(program);

program.parse();
