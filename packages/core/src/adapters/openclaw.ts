import { readdir, readFile, stat } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import type { ArtifactRef, SessionSummary } from "../models";
import type { ArtifactFilter, RuntimeAdapter } from "./base";
import { createFilesystemRuntimeAdapter } from "./shared";

const OPENCLAW_HOME_ENV = "RELAY_HUB_OPENCLAW_HOME";
const OPENCLAW_DIRECTORY = ".openclaw";
const IGNORED_SESSION_BASENAMES = new Set(["sessions.json", "auth-profiles.json", "models.json"]);
const IGNORED_SESSION_PATH_MARKERS = [".deleted.", ".reset."];

const baseAdapter = createFilesystemRuntimeAdapter({
  runtimeId: "openclaw",
  directoryName: OPENCLAW_DIRECTORY,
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

function resolveOpenclawHome(): string {
  return process.env[OPENCLAW_HOME_ENV] || path.join(homedir(), OPENCLAW_DIRECTORY);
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

function parseDateOrFallback(value: unknown, fallback: Date): Date {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }

  return fallback;
}

function shouldIgnoreSessionFile(filePath: string): boolean {
  const basename = path.basename(filePath).toLowerCase();
  if (IGNORED_SESSION_BASENAMES.has(basename)) {
    return true;
  }

  return IGNORED_SESSION_PATH_MARKERS.some((marker) => basename.includes(marker));
}

async function parseSessionFile(filePath: string): Promise<SessionSummary | null> {
  if (shouldIgnoreSessionFile(filePath)) {
    return null;
  }

  try {
    const raw = await readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const fileStat = await stat(filePath);

    const sessionId = typeof parsed.id === "string" ? parsed.id : path.basename(filePath, path.extname(filePath));
    const title = typeof parsed.title === "string" ? parsed.title : sessionId;
    const cwd = typeof parsed.cwd === "string" ? parsed.cwd : "";
    const startedAtFallback = fileStat.birthtimeMs > 0 ? fileStat.birthtime : fileStat.mtime;
    const startedAt = parseDateOrFallback(parsed.startedAt, startedAtFallback);
    const lastActiveAt = parseDateOrFallback(parsed.lastActiveAt, fileStat.mtime);

    return {
      sourceRuntime: "openclaw",
      sessionId,
      title,
      cwd,
      projectPath: cwd,
      sourcePath: filePath,
      sourceMtime: fileStat.mtime,
      startedAt,
      lastActiveAt,
      messageCount: 0,
      tags: [],
    };
  } catch {
    return null;
  }
}

async function collectSessionsFromTasks(openclawHome: string): Promise<SessionSummary[]> {
  const tasksDir = path.join(openclawHome, "tasks");
  const taskFiles = await collectFiles(tasksDir);

  const sessions = await Promise.all(
    taskFiles.map(async (taskPath) => parseSessionFile(taskPath)),
  );

  return sessions.filter((session): session is SessionSummary => session !== null);
}

async function collectSessionsFromAgents(openclawHome: string): Promise<SessionSummary[]> {
  const agentsDir = path.join(openclawHome, "agents");
  const agentFiles = await collectFiles(agentsDir);

  const sessions = await Promise.all(
    agentFiles.map(async (agentPath) => parseSessionFile(agentPath)),
  );

  return sessions.filter((session): session is SessionSummary => session !== null);
}

async function collectSessionsFromFlows(openclawHome: string): Promise<SessionSummary[]> {
  const flowsDir = path.join(openclawHome, "flows");
  const flowFiles = await collectFiles(flowsDir);

  const sessions = await Promise.all(
    flowFiles.map(async (flowPath) => parseSessionFile(flowPath)),
  );

  return sessions.filter((session): session is SessionSummary => session !== null);
}

async function toArtifact(
  kind: "skill" | "task" | "flow" | "agent",
  artifactPath: string,
  description: string,
): Promise<ArtifactRef> {
  const fileStat = await stat(artifactPath);
  const createdAt = fileStat.birthtimeMs > 0 ? fileStat.birthtime : fileStat.mtime;
  const artifact = {
    type: kind,
    kind,
    sourceRuntime: "openclaw",
    path: artifactPath,
    name: path.basename(artifactPath),
    description,
    createdAt,
    lastUsedAt: fileStat.atime,
    mtime: fileStat.mtime,
    size: fileStat.size,
    metadata: {
      kind,
      relativePath: path.relative(resolveOpenclawHome(), artifactPath),
      size: fileStat.size,
      mtime: fileStat.mtime.toISOString(),
    },
  };

  return artifact as ArtifactRef;
}

async function collectSkillArtifacts(openclawHome: string): Promise<ArtifactRef[]> {
  const skillPaths = await collectFiles(path.join(openclawHome, "skills"));

  return Promise.all(
    skillPaths.map((skillPath) => toArtifact("skill", skillPath, "OpenClaw skill artifact")),
  );
}

async function collectTaskArtifacts(openclawHome: string): Promise<ArtifactRef[]> {
  const taskPaths = await collectFiles(path.join(openclawHome, "tasks"));

  return Promise.all(
    taskPaths.map((taskPath) => toArtifact("task", taskPath, "OpenClaw task artifact")),
  );
}

async function collectFlowArtifacts(openclawHome: string): Promise<ArtifactRef[]> {
  const flowPaths = await collectFiles(path.join(openclawHome, "flows"));

  return Promise.all(
    flowPaths.map((flowPath) => toArtifact("flow", flowPath, "OpenClaw flow artifact")),
  );
}

async function collectAgentArtifacts(openclawHome: string): Promise<ArtifactRef[]> {
  const agentPaths = await collectFiles(path.join(openclawHome, "agents"));

  return Promise.all(
    agentPaths.map((agentPath) => toArtifact("agent", agentPath, "OpenClaw agent artifact")),
  );
}

function matchesFilter(artifact: ArtifactRef, filter?: ArtifactFilter): boolean {
  if (filter?.type && artifact.kind !== filter.type) {
    return false;
  }

  if (filter?.sessionId && !artifact.relatedSessionId) {
    const sessionIdFromPath = path.basename(path.dirname(artifact.path));
    return sessionIdFromPath === filter.sessionId;
  }

  return true;
}

export const openclawAdapter: RuntimeAdapter = {
  ...baseAdapter,
  async listSessions(): Promise<SessionSummary[]> {
    const openclawHome = resolveOpenclawHome();
    const sessions = [
      ...(await collectSessionsFromTasks(openclawHome)),
      ...(await collectSessionsFromAgents(openclawHome)),
      ...(await collectSessionsFromFlows(openclawHome)),
    ];

    const deduped = new Map<string, SessionSummary>();
    for (const session of sessions) {
      const existing = deduped.get(session.sessionId);
      if (!existing) {
        deduped.set(session.sessionId, session);
        continue;
      }

      const existingTime = existing.lastActiveAt.getTime();
      const currentTime = session.lastActiveAt.getTime();
      if (currentTime > existingTime || (currentTime === existingTime && session.sourcePath.localeCompare(existing.sourcePath) < 0)) {
        deduped.set(session.sessionId, session);
      }
    }

    return [...deduped.values()].sort((left, right) => {
      const leftTime = left.lastActiveAt.getTime();
      const rightTime = right.lastActiveAt.getTime();

      if (rightTime !== leftTime) {
        return rightTime - leftTime;
      }

      return left.sessionId.localeCompare(right.sessionId);
    });
  },
  async listArtifacts(filter?: ArtifactFilter): Promise<ArtifactRef[]> {
    const openclawHome = resolveOpenclawHome();
    const artifacts = [
      ...(await collectSkillArtifacts(openclawHome)),
      ...(await collectTaskArtifacts(openclawHome)),
      ...(await collectFlowArtifacts(openclawHome)),
      ...(await collectAgentArtifacts(openclawHome)),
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
