import { Command } from "commander";
import { registerInspectCommand } from "./commands/inspect.js";
import { registerLsCommand } from "./commands/ls.js";
import { registerProvidersCommand } from "./commands/providers.js";
import { registerRelayCommand } from "./commands/relay.js";
import { registerSessionsCommand } from "./commands/sessions.js";
import { registerSyncCommand } from "./commands/sync.js";

const program = new Command();

program
  .name("relay-hub")
  .description("Relay Hub CLI orchestrator")
  .version("0.1.0");

registerSyncCommand(program);
registerLsCommand(program);
registerSessionsCommand(program);
registerInspectCommand(program);
registerRelayCommand(program);
registerProvidersCommand(program);

program.parse();
