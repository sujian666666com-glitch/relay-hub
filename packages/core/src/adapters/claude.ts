import { createFilesystemRuntimeAdapter } from "./shared";

export const claudeAdapter = createFilesystemRuntimeAdapter({
  runtimeId: "claude",
  directoryName: ".claude",
  capabilities: ["sessions", "projects", "history", "skills"],
  sourceChecks: {
    sessions: "sessions",
    projects: "projects",
    settings: "settings.json",
    history: "history.jsonl",
    skills: "skills",
  },
  versionDetectors: [
    {
      kind: "json-file",
      path: ".omc-version.json",
      fieldPath: ["version"],
    },
    {
      kind: "command",
      command: "claude",
      args: ["--version"],
      parse: (stdout) => stdout.trim() || undefined,
    },
  ],
  processMatchers: ["claude --", " claude ", "/resources/native-binary/claude"],
});
