import { readdir, readFile, stat } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import type { ArtifactRef, SessionSummary } from "../models";
import type { ArtifactFilter, RuntimeAdapter } from "./base";
import { createFilesystemRuntimeAdapter } from "./shared";

const HERMES_HOME_ENV = "RELAY_HUB_HERMES_HOME";
const HERMES_DIRECTORY = ".hermes";
const SESSIONS_DIRECTORY = "sessions";
const SKILLS_DIRECTORY = "skills";
const CONFIG_DIRECTORY = "config";

const baseAdapter = createFilesystemRuntimeAdapter({
  runtimeId: "hermes",
  directoryName: HERMES_DIRECTORY,
  capabilities: ["sessions", "state", "skills", "workflow"],
  sourceChecks: {
    sessions: "sessions",
    stateDb: "state.db",
    skills: "skills",
    config: "config.yaml",
    logs: "logs",
  },
  versionDetectors: [
    { kind: "command", command: "hermes", args: ["--version"], parse: (stdout, stderr) => {
      const output = `${stdout}\n${stderr}`.trim();
      return output || undefined;
    }},
  ],
  processMatchers: ["hermes", "tirith"],
});

function resolveHermesHome(): string {
  return process.env[HERMES_HOME_ENV] || path.join(homedir(), HERMES_DIRECTORY);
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

async function toArtifact(kind: "skill" | "config", artifactPath: string, description: string): Promise<ArtifactRef> {
  const fileStat = await stat(artifactPath);
  const createdAt = fileStat.birthtimeMs > 0 ? fileStat.birthtime : fileStat.mtime;
  const artifact: ArtifactRef = {
    kind,
    sourceRuntime: "hermes",
    path: artifactPath,
    name: path.basename(artifactPath),
    description,
    createdAt,
    lastUsedAt: fileStat.atime,
    mtime: fileStat.mtime,
    size: fileStat.size,
    metadata: {
      kind,
      relativePath: path.relative(resolveHermesHome(), artifactPath),
      size: fileStat.size,
      mtime: fileStat.mtime.toISOString(),
    },
  };

  return artifact;
}

async function collectSkillArtifacts(hermesHome: string): Promise<ArtifactRef[]> {
  try {
    const entries = await readdir(hermesHome, { withFileTypes: true });
    const skillDirs = entries.filter((entry) => entry.isDirectory() && entry.name.toLowerCase().includes("skill"));

    const allSkillPaths = await Promise.all(
      skillDirs.map((dir) => collectFiles(path.join(hermesHome, dir.name))),
    );

    const skillPaths = allSkillPaths.flat();
    return Promise.all(
      skillPaths.map((skillPath) => toArtifact("skill", skillPath, "Hermes skill artifact")),
    );
  } catch {
    return [];
  }
}

async function collectConfigArtifacts(hermesHome: string): Promise<ArtifactRef[]> {
  const configPaths = await collectFiles(path.join(hermesHome, CONFIG_DIRECTORY));

  return Promise.all(
    configPaths.map((configPath) => toArtifact("config", configPath, "Hermes config artifact")),
  );
}

function matchesFilter(artifact: ArtifactRef, filter?: ArtifactFilter): boolean {
  if (!filter?.type) {
    return true;
  }

  return artifact.kind === filter.type;
}

async function parseSessionFile(sessionPath: string, hermesHome: string): Promise<SessionSummary | null> {
  try {
    const rawContent = await readFile(sessionPath, "utf8");
    const sessionData = JSON.parse(rawContent) as Record<string, unknown>;

    if (typeof sessionData.sessionId !== "string") {
      return null;
    }

    const fileStat = await stat(sessionPath);
    const cwd = typeof sessionData.cwd === "string" ? sessionData.cwd : "";
    const startedAt = sessionData.startedAt ? new Date(sessionData.startedAt as string) : fileStat.birthtime;
    const lastActiveAt = sessionData.lastActiveAt ? new Date(sessionData.lastActiveAt as string) : fileStat.mtime;
    const messageCount = typeof sessionData.messageCount === "number" ? sessionData.messageCount : 0;
    const tags = Array.isArray(sessionData.tags) ? sessionData.tags.map(String) : [];

    return {
      sourceRuntime: "hermes",
      sessionId: sessionData.sessionId,
      title: sessionData.title ? String(sessionData.title) : sessionData.sessionId,
      cwd,
      projectPath: cwd,
      sourcePath: sessionPath,
      sourceMtime: fileStat.mtime,
      sourceHash: undefined,
      startedAt,
      lastActiveAt,
      messageCount,
      tags,
    };
  } catch {
    return null;
  }
}

async function collectSessionSummaries(hermesHome: string): Promise<SessionSummary[]> {
  const sessionsDir = path.join(hermesHome, SESSIONS_DIRECTORY);

  try {
    const entries = await readdir(sessionsDir, { withFileTypes: true });
    const sessionFiles = entries.filter((entry) => entry.isFile()).map((entry) => path.join(sessionsDir, entry.name));

    const sessions = await Promise.all(
      sessionFiles.map((sessionPath) => parseSessionFile(sessionPath, hermesHome)),
    );

    return sessions.filter((session): session is SessionSummary => session !== null);
  } catch {
    return [];
  }
}

export const hermesAdapter: RuntimeAdapter = {
  ...baseAdapter,
  async listSessions(): Promise<SessionSummary[]> {
    const hermesHome = resolveHermesHome();
    return collectSessionSummaries(hermesHome);
  },
  async listArtifacts(filter?: ArtifactFilter): Promise<ArtifactRef[]> {
    const hermesHome = resolveHermesHome();
    const artifacts = [...(await collectSkillArtifacts(hermesHome)), ...(await collectConfigArtifacts(hermesHome))];

    return artifacts
      .filter((artifact) => matchesFilter(artifact, filter))
      .sort((left, right) => {
        const leftTime = left.mtime.getTime();
        const rightTime = right.mtime.getTime();

        if (rightTime !== leftTime) {
          return rightTime - leftTime;
        }

        return left.path.localeCompare(right.path);
      });
  },
};
