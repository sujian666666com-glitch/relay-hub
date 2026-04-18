import { readdir, readFile, stat } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import type { ArtifactRef, SessionSummary } from "../models";
import type { ArtifactFilter, RuntimeAdapter } from "./base";
import { createFilesystemRuntimeAdapter } from "./shared";

const CLAUDE_HOME_ENV = "RELAY_HUB_CLAUDE_HOME";
const CLAUDE_DIRECTORY = ".claude";
const SESSIONS_DIRECTORY = "sessions";
const HISTORY_FILE = "history.jsonl";
const SKILLS_DIRECTORY = "skills";
const PROMPTS_DIRECTORY = "prompts";
const AGENTS_DIRECTORY = "agents";
const COMMANDS_DIRECTORY = "commands";

const baseAdapter = createFilesystemRuntimeAdapter({
  runtimeId: "claude",
  directoryName: CLAUDE_DIRECTORY,
  capabilities: ["sessions", "projects", "history", "skills"],
  sourceChecks: {
    sessions: "sessions",
    projects: "projects",
    settings: "settings.json",
    history: "history.jsonl",
    skills: "skills",
  },
  versionDetectors: [
    { kind: "json-file", path: ".omc-version.json", fieldPath: ["version"] },
    { kind: "command", command: "claude", args: ["--version"], parse: (stdout) => stdout.trim() || undefined },
  ],
  processMatchers: ["claude --", " claude ", "/resources/native-binary/claude"],
});

function resolveClaudeHome(): string {
  return process.env[CLAUDE_HOME_ENV] || path.join(homedir(), CLAUDE_DIRECTORY);
}

async function collectFiles(rootPath: string): Promise<string[]> {
  try {
    const entries = await readdir(rootPath, { withFileTypes: true });
    const nested = await Promise.all(
      entries.map(async (entry) => {
        const entryPath = path.join(rootPath, entry.name);

        if (entry.isDirectory()) {
          return collectFiles(entryPath);
        }

        if (entry.isFile()) {
          return [entryPath];
        }

        return [];
      }),
    );

    return nested.flat();
  } catch {
    return [];
  }
}

async function readSessions(claudeHome: string): Promise<SessionSummary[]> {
  const sessionsDir = path.join(claudeHome, SESSIONS_DIRECTORY);

  try {
    const entries = await readdir(sessionsDir, { withFileTypes: true });
    const sessions = await Promise.all(
      entries.map(async (entry) => {
        const sessionPath = path.join(sessionsDir, entry.name);

        try {
          const fileStat = await stat(sessionPath);

          if (entry.isDirectory()) {
            const sessionFile = path.join(sessionPath, "session.json");
            try {
              const content = await readFile(sessionFile, "utf8");
              const data = JSON.parse(content) as Record<string, unknown>;

              return {
                sourceRuntime: "claude",
                sessionId: entry.name,
                title: typeof data.name === "string" ? data.name : entry.name,
                cwd: typeof data.cwd === "string" ? data.cwd : "",
                projectPath: typeof data.projectPath === "string" ? data.projectPath : "",
                sourcePath: sessionPath,
                sourceMtime: fileStat.mtime,
                sourceHash: undefined,
                startedAt: typeof data.startedAt === "string" ? new Date(data.startedAt) : fileStat.birthtime,
                lastActiveAt: typeof data.lastActiveAt === "string" ? new Date(data.lastActiveAt) : fileStat.mtime,
                messageCount: typeof data.messageCount === "number" ? data.messageCount : 0,
                tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
              } as SessionSummary;
            } catch {
              return null;
            }
          }

          if (entry.isFile() && entry.name.endsWith(".json")) {
            const content = await readFile(sessionPath, "utf8");
            const data = JSON.parse(content) as Record<string, unknown>;

            return {
              sourceRuntime: "claude",
              sessionId: entry.name.replace(".json", ""),
              title: typeof data.name === "string" ? data.name : entry.name,
              cwd: typeof data.cwd === "string" ? data.cwd : "",
              projectPath: typeof data.projectPath === "string" ? data.projectPath : "",
              sourcePath: sessionPath,
              sourceMtime: fileStat.mtime,
              sourceHash: undefined,
              startedAt: typeof data.startedAt === "string" ? new Date(data.startedAt) : fileStat.birthtime,
              lastActiveAt: typeof data.lastActiveAt === "string" ? new Date(data.lastActiveAt) : fileStat.mtime,
              messageCount: typeof data.messageCount === "number" ? data.messageCount : 0,
              tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
            } as SessionSummary;
          }

          return null;
        } catch {
          return null;
        }
      }),
    );

    return sessions.filter((session): session is SessionSummary => session !== null);
  } catch {
    return [];
  }
}

async function toArtifact(
  kind: "skill" | "prompt" | "agent" | "command",
  artifactPath: string,
  description: string,
): Promise<ArtifactRef> {
  const fileStat = await stat(artifactPath);
  const createdAt = fileStat.birthtimeMs > 0 ? fileStat.birthtime : fileStat.mtime;
  const artifact = {
    type: kind,
    kind,
    sourceRuntime: "claude",
    path: artifactPath,
    name: path.basename(artifactPath),
    description,
    createdAt,
    lastUsedAt: fileStat.atime,
    mtime: fileStat.mtime,
    size: fileStat.size,
    metadata: {
      kind,
      relativePath: path.relative(resolveClaudeHome(), artifactPath),
      size: fileStat.size,
      mtime: fileStat.mtime.toISOString(),
    },
  };

  return artifact as ArtifactRef;
}

async function collectSkillArtifacts(claudeHome: string): Promise<ArtifactRef[]> {
  const skillPaths = await collectFiles(path.join(claudeHome, SKILLS_DIRECTORY));

  return Promise.all(
    skillPaths.map((skillPath) => toArtifact("skill", skillPath, "Claude skill artifact")),
  );
}

async function collectPromptArtifacts(claudeHome: string): Promise<ArtifactRef[]> {
  const promptPaths = await collectFiles(path.join(claudeHome, PROMPTS_DIRECTORY));

  return Promise.all(
    promptPaths.map((promptPath) => toArtifact("prompt", promptPath, "Claude prompt artifact")),
  );
}

async function collectAgentArtifacts(claudeHome: string): Promise<ArtifactRef[]> {
  const agentPaths = await collectFiles(path.join(claudeHome, AGENTS_DIRECTORY));

  return Promise.all(
    agentPaths.map((agentPath) => toArtifact("agent", agentPath, "Claude agent artifact")),
  );
}

async function collectCommandArtifacts(claudeHome: string): Promise<ArtifactRef[]> {
  const commandPaths = await collectFiles(path.join(claudeHome, COMMANDS_DIRECTORY));

  return Promise.all(
    commandPaths.map((commandPath) => toArtifact("command", commandPath, "Claude command artifact")),
  );
}

function matchesFilter(artifact: ArtifactRef, filter?: ArtifactFilter): boolean {
  if (!filter?.type) {
    return true;
  }

  return artifact.kind === filter.type;
}

export const claudeAdapter: RuntimeAdapter = {
  ...baseAdapter,
  async listSessions(): Promise<SessionSummary[]> {
    const claudeHome = resolveClaudeHome();
    return readSessions(claudeHome);
  },
  async listArtifacts(filter?: ArtifactFilter): Promise<ArtifactRef[]> {
    const claudeHome = resolveClaudeHome();
    const artifacts = [
      ...(await collectSkillArtifacts(claudeHome)),
      ...(await collectPromptArtifacts(claudeHome)),
      ...(await collectAgentArtifacts(claudeHome)),
      ...(await collectCommandArtifacts(claudeHome)),
    ];

    return artifacts
      .filter((artifact) => matchesFilter(artifact, filter))
      .sort((left, right) => {
        const leftTime = (left as ArtifactRef & { mtime?: Date }).mtime?.getTime() ?? left.createdAt.getTime();
        const rightTime = (right as ArtifactRef & { mtime?: Date }).mtime?.getTime() ?? right.createdAt.getTime();

        if (rightTime !== leftTime) {
          return rightTime - leftTime;
        }

        return left.path.localeCompare(right.path);
      });
  },
};
