import { Command } from "commander";

const program = new Command();

program
  .name("relay-hub")
  .description("Relay Hub CLI orchestrator")
  .version("0.1.0");

program.parse();
