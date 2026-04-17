import { createFilesystemRuntimeAdapter } from "./shared";

export const hermesAdapter = createFilesystemRuntimeAdapter({
  runtimeId: "hermes",
  directoryName: ".hermes",
  capabilities: ["sessions", "state", "skills", "workflow"],
  sourceChecks: {
    sessions: "sessions",
    stateDb: "state.db",
    skills: "skills",
    config: "config.yaml",
    logs: "logs",
  },
  versionDetectors: [
    {
      kind: "command",
      command: "hermes",
      args: ["--version"],
      parse: (stdout, stderr) => {
        const output = `${stdout}\n${stderr}`.trim();
        return output || undefined;
      },
    },
  ],
  processMatchers: ["hermes", "tirith"],
});
