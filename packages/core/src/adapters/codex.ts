import { createFilesystemRuntimeAdapter } from "./shared";

export const codexAdapter = createFilesystemRuntimeAdapter({
  runtimeId: "codex",
  directoryName: ".codex",
  capabilities: ["sessions", "prompts", "skills", "logs"],
  sourceChecks: {
    prompts: "prompts",
    skills: "skills",
    sessionIndex: "session_index.jsonl",
    logs: "logs_2.sqlite",
  },
  versionDetectors: [
    {
      kind: "json-file",
      path: "version.json",
      fieldPath: ["version"],
    },
    {
      kind: "command",
      command: "codex",
      args: ["--version"],
      parse: (stdout) => stdout.trim() || undefined,
    },
  ],
  processMatchers: ["codex app-server", " codex", "/resources/codex app-server"],
});
