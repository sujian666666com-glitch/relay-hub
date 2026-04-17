import { access, readFile, stat } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import type { RuntimeId, RuntimeSnapshot } from "../models";

interface RuntimeDiscoveryConfig {
  runtimeId: RuntimeId;
  directoryName: string;
  capabilities: string[];
  sourceChecks: Record<string, string>;
}

const HOME_DIR = homedir();

const RUNTIME_DISCOVERY_CONFIG: RuntimeDiscoveryConfig[] = [
  {
    runtimeId: "claude",
    directoryName: ".claude",
    capabilities: ["sessions", "projects", "history", "skills"],
    sourceChecks: {
      sessions: "sessions",
      projects: "projects",
      settings: "settings.json",
    },
  },
  {
    runtimeId: "codex",
    directoryName: ".codex",
    capabilities: ["sessions", "prompts", "skills", "logs"],
    sourceChecks: {
      prompts: "prompts",
      skills: "skills",
      sessionIndex: "session_index.jsonl",
    },
  },
  {
    runtimeId: "openclaw",
    directoryName: ".openclaw",
    capabilities: ["agents", "tasks", "flows", "skills"],
    sourceChecks: {
      agents: "agents",
      tasks: "tasks",
      skills: "skills",
    },
  },
  {
    runtimeId: "hermes",
    directoryName: ".hermes",
    capabilities: ["sessions", "state", "skills", "workflow"],
    sourceChecks: {
      sessions: "sessions",
      stateDb: "state.db",
      skills: "skills",
    },
  },
];

async function pathExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

async function readVersion(runtimeDir: string): Promise<string> {
  const packageJsonPath = join(runtimeDir, "package.json");

  if (!(await pathExists(packageJsonPath))) {
    return "unknown";
  }

  try {
    const packageJson = await readFile(packageJsonPath, "utf8");
    const parsed = JSON.parse(packageJson) as { version?: string };
    return parsed.version ?? "unknown";
  } catch {
    return "unknown";
  }
}

async function getLastActiveAt(runtimeDir: string, sourceChecks: Record<string, string>): Promise<Date> {
  const candidatePaths = [runtimeDir, ...Object.values(sourceChecks).map((relativePath) => join(runtimeDir, relativePath))];
  const timestamps = await Promise.all(
    candidatePaths.map(async (candidatePath) => {
      try {
        const fileStat = await stat(candidatePath);
        return fileStat.mtime;
      } catch {
        return undefined;
      }
    }),
  );

  const existingTimestamps = timestamps.filter((timestamp): timestamp is Date => timestamp instanceof Date);

  if (existingTimestamps.length === 0) {
    return new Date(0);
  }

  return new Date(Math.max(...existingTimestamps.map((timestamp) => timestamp.getTime())));
}

async function buildSourceAvailability(
  runtimeDir: string,
  sourceChecks: Record<string, string>,
): Promise<Record<string, boolean>> {
  const entries = await Promise.all(
    Object.entries(sourceChecks).map(async ([sourceName, relativePath]) => {
      return [sourceName, await pathExists(join(runtimeDir, relativePath))] as const;
    }),
  );

  return Object.fromEntries(entries);
}

export async function discoverRuntimes(): Promise<RuntimeSnapshot[]> {
  return Promise.all(
    RUNTIME_DISCOVERY_CONFIG.map(async (config) => {
      const runtimeDir = join(HOME_DIR, config.directoryName);
      const installed = await pathExists(runtimeDir);
      const sourceAvailability = installed
        ? await buildSourceAvailability(runtimeDir, config.sourceChecks)
        : Object.fromEntries(Object.keys(config.sourceChecks).map((key) => [key, false]));

      return {
        runtimeId: config.runtimeId,
        status: installed ? "idle" : "stopped",
        version: installed ? await readVersion(runtimeDir) : "not-installed",
        installPath: runtimeDir,
        capabilities: config.capabilities,
        lastActiveAt: installed ? await getLastActiveAt(runtimeDir, config.sourceChecks) : new Date(0),
        sourceAvailability,
        configSummary: {
          installed,
          homeDirectory: runtimeDir,
          discoveryMode: "filesystem",
        },
      } satisfies RuntimeSnapshot;
    }),
  );
}
