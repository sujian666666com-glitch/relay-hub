import { readdir, readFile, stat } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import type { ArtifactRef, SessionSummary } from "../models";
import type { ArtifactFilter, RuntimeAdapter } from "./base";
import { createFilesystemRuntimeAdapter } from "./shared";

const CODEX_HOME_ENV = "RELAY_HUB_CODEX_HOME";
const CODEX_DIRECTORY = ".codex";
const PROMPTS_DIRECTORY = "prompts";
const LOG_DIRECTORY = "log";
const LOG_DATABASE = "logs_2.sqlite";

const baseAdapter = createFilesystemRuntimeAdapter({
  runtimeId: "codex",
  directoryName: CODEX_DIRECTORY,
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

function resolveCodexHome(): string {
  return process.env[CODEX_HOME_ENV] || path.join(homedir(), CODEX_DIRECTORY);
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

async function toArtifact(kind: "prompt" | "log", artifactPath: string, description: string): Promise<ArtifactRef> {
  const fileStat = await stat(artifactPath);
  const createdAt = fileStat.birthtimeMs > 0 ? fileStat.birthtime : fileStat.mtime;
  const artifact = {
    type: kind,
    kind,
    sourceRuntime: "codex",
    path: artifactPath,
    name: path.basename(artifactPath),
    description,
    createdAt,
    lastUsedAt: fileStat.atime,
    mtime: fileStat.mtime,
    size: fileStat.size,
    metadata: {
      kind,
      relativePath: path.relative(resolveCodexHome(), artifactPath),
      size: fileStat.size,
      mtime: fileStat.mtime.toISOString(),
    },
  };

  return artifact as ArtifactRef;
}

async function collectPromptArtifacts(codexHome: string): Promise<ArtifactRef[]> {
  const promptPaths = await collectFiles(path.join(codexHome, PROMPTS_DIRECTORY));

  return Promise.all(
    promptPaths.map((promptPath) => toArtifact("prompt", promptPath, "Codex prompt artifact")),
  );
}

async function collectLogArtifacts(codexHome: string): Promise<ArtifactRef[]> {
  const logDirPaths = await collectFiles(path.join(codexHome, LOG_DIRECTORY));
  const logPaths = [...logDirPaths, path.join(codexHome, LOG_DATABASE)];
  const uniquePaths = [...new Set(logPaths)];

  const artifacts = await Promise.all(
    uniquePaths.map(async (logPath) => {
      try {
        return await toArtifact("log", logPath, "Codex log artifact");
      } catch {
        return null;
      }
    }),
  );

  return artifacts.filter((artifact): artifact is ArtifactRef => artifact !== null);
}

function matchesFilter(artifact: ArtifactRef, filter?: ArtifactFilter): boolean {
  if (!filter?.type) {
    return true;
  }

  return artifact.kind === filter.type;
}

interface CodexSessionEntry {
  id: string;
  thread_name: string;
  updated_at: string;
}

interface SessionEntry {
  type: string;
  timestamp: string;
  payload: { cwd?: string };
}

async function parseSessionIndex(codexHome: string): Promise<CodexSessionEntry[]> {
  const sessionIndexPath = path.join(codexHome, "session_index.jsonl");

  try {
    const content = await readFile(sessionIndexPath, "utf8");
    const lines = content.split("\n").filter(Boolean);
    const entries: CodexSessionEntry[] = [];

    for (const line of lines) {
      try {
        const parsed = JSON.parse(line) as CodexSessionEntry;
        if (parsed.id && parsed.thread_name) {
          entries.push(parsed);
        }
      } catch {
        // Skip corrupt lines silently
      }
    }

    return entries;
  } catch {
    return [];
  }
}

async function findSessionFile(codexHome: string, sessionId: string): Promise<string | null> {
  const sessionsDir = path.join(codexHome, "sessions");

  try {
    const years = await readdir(sessionsDir, { withFileTypes: true });
    for (const year of years) {
      if (!year.isDirectory()) {
        continue;
      }

      const yearPath = path.join(sessionsDir, year.name);
      const months = await readdir(yearPath, { withFileTypes: true });

      for (const month of months) {
        if (!month.isDirectory()) {
          continue;
        }

        const monthPath = path.join(yearPath, month.name);
        const days = await readdir(monthPath, { withFileTypes: true });

        for (const day of days) {
          if (!day.isDirectory()) {
            continue;
          }

          const dayPath = path.join(monthPath, day.name);
          const files = await readdir(dayPath);

          for (const file of files) {
            if (file.includes(sessionId)) {
              return path.join(dayPath, file);
            }
          }
        }
      }
    }
  } catch {
    // Directory not found or other error
  }

  return null;
}

async function extractSessionMetadata(sessionFilePath: string): Promise<{ cwd: string; messageCount: number }> {
  try {
    const content = await readFile(sessionFilePath, "utf8");
    const lines = content.split("\n").filter(Boolean);
    let cwd = "";
    let messageCount = 0;

    for (const line of lines) {
      try {
        const entry = JSON.parse(line) as SessionEntry;
        if (entry.type === "cwd" && entry.payload.cwd) {
          cwd = entry.payload.cwd;
        }
        if (entry.type === "message") {
          messageCount++;
        }
      } catch {
        // Skip corrupt lines
      }
    }

    return { cwd, messageCount };
  } catch {
    return { cwd: "", messageCount: 0 };
  }
}

async function buildSessionSummary(codexHome: string, entry: CodexSessionEntry): Promise<SessionSummary | null> {
  const sessionFile = await findSessionFile(codexHome, entry.id);

  if (!sessionFile) {
    return null;
  }

  const fileStat = await stat(sessionFile);
  const { cwd, messageCount } = await extractSessionMetadata(sessionFile);

  const startedAt = new Date(entry.updated_at);
  const lastActiveAt = fileStat.mtime;

  return {
    sourceRuntime: "codex",
    sessionId: entry.id,
    title: entry.thread_name || cwd.split("/").pop() || "Untitled Session",
    cwd,
    projectPath: cwd,
    sourcePath: sessionFile,
    sourceMtime: fileStat.mtime,
    startedAt,
    lastActiveAt,
    messageCount,
    tags: [],
  };
}

export const codexAdapter: RuntimeAdapter = {
  ...baseAdapter,
  async listSessions(): Promise<SessionSummary[]> {
    const codexHome = resolveCodexHome();
    const entries = await parseSessionIndex(codexHome);

    const summaries = await Promise.all(
      entries.map(async (entry) => buildSessionSummary(codexHome, entry)),
    );

    return summaries.filter((summary): summary is SessionSummary => summary !== null);
  },
  async listArtifacts(filter?: ArtifactFilter): Promise<ArtifactRef[]> {
    const codexHome = resolveCodexHome();
    const artifacts = [...(await collectPromptArtifacts(codexHome)), ...(await collectLogArtifacts(codexHome))];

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
