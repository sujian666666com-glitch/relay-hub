import { createFilesystemRuntimeAdapter } from "./shared";

export const openclawAdapter = createFilesystemRuntimeAdapter({
  runtimeId: "openclaw",
  directoryName: ".openclaw",
  capabilities: ["agents", "tasks", "flows", "skills"],
  sourceChecks: {
    agents: "agents",
    tasks: "tasks",
    skills: "skills",
    flows: "flows",
    config: "openclaw.json",
  },
  versionDetectors: [
    {
      kind: "command",
      command: "openclaw",
      args: ["--version"],
      parse: (stdout) => stdout.trim() || undefined,
    },
  ],
  processMatchers: ["openclaw-gateway", "openclaw-node", "openclaw"],
});
