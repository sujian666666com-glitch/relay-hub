import { execFile } from "node:child_process";
import { access, readFile, stat } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import type { ArtifactRef, RuntimeSnapshot, RuntimeStatus, SessionSummary } from "../models";
import type { RuntimeAdapter, RuntimeHealthResult } from "./base";

const HOME_DIR = homedir();
const EMPTY_DATE = new Date(0);
const execFileAsync = promisify(execFile);

export interface VersionDetector {
  kind: "json-file" | "command";
  path?: string;
  fieldPath?: string[];
  command?: string;
  args?: string[];
  parse?: (stdout: string, stderr: string) => string | undefined;
}

export interface FilesystemRuntimeAdapterConfig {
  runtimeId: RuntimeSnapshot["runtimeId"];
  directoryName: string;
  capabilities: string[];
  sourceChecks: Record<string, string>;
  versionDetectors?: VersionDetector[];
  processMatchers?: string[];
}

function getInstallPath(config: FilesystemRuntimeAdapterConfig): string {
  return join(HOME_DIR, config.directoryName);
}

async function pathExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

async function readJsonField(path: string, fieldPath: string[]): Promise<string | undefined> {
  try {
    const raw = await readFile(path, "utf8");
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const value = fieldPath.reduce<unknown>((current, field) => {
      if (typeof current === "object" && current !== null && field in current) {
        return (current as Record<string, unknown>)[field];
      }

      return undefined;
    }, parsed);

    return typeof value === "string" && value.trim() ? value.trim() : undefined;
  } catch {
    return undefined;
  }
}

async function readCommandVersion(detector: VersionDetector): Promise<string | undefined> {
  if (!detector.command) {
    return undefined;
  }

  try {
    const { stdout = "", stderr = "" } = await execFileAsync(detector.command, detector.args ?? [], {
      timeout: 5000,
      env: process.env,
    });
    const parsed = detector.parse?.(stdout, stderr);

    if (parsed) {
      return parsed;
    }

    const trimmedStdout = stdout.trim();
    if (trimmedStdout) {
      return trimmedStdout;
    }

    const trimmedStderr = stderr.trim();
    return trimmedStderr || undefined;
  } catch {
    return undefined;
  }
}

async function readVersion(runtimeDir: string, detectors: VersionDetector[]): Promise<string> {
  for (const detector of detectors) {
    if (detector.kind === "json-file" && detector.path && detector.fieldPath) {
      const value = await readJsonField(join(runtimeDir, detector.path), detector.fieldPath);
      if (value) {
        return value;
      }
    }

    if (detector.kind === "command") {
      const value = await readCommandVersion(detector);
      if (value) {
        return value;
      }
    }
  }

  return "unknown";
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
    return EMPTY_DATE;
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

function buildUnavailableSourceAvailability(sourceChecks: Record<string, string>): Record<string, boolean> {
  return Object.fromEntries(Object.keys(sourceChecks).map((key) => [key, false]));
}

async function listProcesses(): Promise<string[]> {
  try {
    const { stdout } = await execFileAsync("ps", ["-axo", "comm=,args="], {
      timeout: 5000,
      env: process.env,
    });

    return stdout
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

function resolveRuntimeStatus(installed: boolean, processLines: string[], matchers: string[]): RuntimeStatus {
  if (!installed) {
    return "stopped";
  }

  if (matchers.length === 0) {
    return "idle";
  }

  const normalizedMatchers = matchers.map((matcher) => matcher.toLowerCase());
  const matchedCount = processLines.filter((line) =>
    normalizedMatchers.some((matcher) => line.toLowerCase().includes(matcher)),
  ).length;

  if (matchedCount === 0) {
    return "idle";
  }

  if (matchedCount > 12) {
    return "degraded";
  }

  return "running";
}

function buildConfigSummary(
  installPath: string,
  installed: boolean,
  version: string,
  status: RuntimeStatus,
  processLines: string[],
  matchers: string[],
): Record<string, unknown> {
  const normalizedMatchers = matchers.map((matcher) => matcher.toLowerCase());
  const matchedProcesses = processLines.filter((line) =>
    normalizedMatchers.some((matcher) => line.toLowerCase().includes(matcher)),
  );

  return {
    installed,
    homeDirectory: installPath,
    discoveryMode: "filesystem+process+command",
    versionSource: version === "unknown" ? "fallback" : version === "not-installed" ? "not-installed" : "detected",
    statusReason:
      status === "running"
        ? "detected-active-process"
        : status === "idle"
          ? "installed-without-active-process"
          : status === "degraded"
            ? "too-many-matching-processes"
            : "directory-missing",
    matchedProcessCount: matchedProcesses.length,
    matchedProcesses: matchedProcesses.slice(0, 10),
  };
}

function mapRuntimeStatusToHealth(status: RuntimeStatus): RuntimeHealthResult["status"] {
  if (status === "running") {
    return "healthy";
  }

  if (status === "degraded") {
    return "degraded";
  }

  return "offline";
}

async function discoverFilesystemRuntime(config: FilesystemRuntimeAdapterConfig): Promise<RuntimeSnapshot> {
  const installPath = getInstallPath(config);

  try {
    const [installed, processLines] = await Promise.all([pathExists(installPath), listProcesses()]);
    const sourceAvailability = installed
      ? await buildSourceAvailability(installPath, config.sourceChecks)
      : buildUnavailableSourceAvailability(config.sourceChecks);
    const status = resolveRuntimeStatus(installed, processLines, config.processMatchers ?? []);
    const version = installed ? await readVersion(installPath, config.versionDetectors ?? []) : "not-installed";

    return {
      runtimeId: config.runtimeId,
      status,
      version,
      installPath,
      capabilities: config.capabilities,
      lastActiveAt: installed ? await getLastActiveAt(installPath, config.sourceChecks) : EMPTY_DATE,
      sourceAvailability,
      configSummary: buildConfigSummary(installPath, installed, version, status, processLines, config.processMatchers ?? []),
    } satisfies RuntimeSnapshot;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    return {
      runtimeId: config.runtimeId,
      status: "degraded",
      version: "unknown",
      installPath,
      capabilities: config.capabilities,
      lastActiveAt: EMPTY_DATE,
      sourceAvailability: buildUnavailableSourceAvailability(config.sourceChecks),
      configSummary: {
        installed: false,
        homeDirectory: installPath,
        discoveryMode: "filesystem+process+command",
        errorMessage: message,
      },
    } satisfies RuntimeSnapshot;
  }
}

export function createFilesystemRuntimeAdapter(config: FilesystemRuntimeAdapterConfig): RuntimeAdapter {
  const discover = async (): Promise<RuntimeSnapshot> => discoverFilesystemRuntime(config);

  return {
    discover,
    async listSessions(): Promise<SessionSummary[]> {
      return [];
    },
    async readSession(): Promise<SessionSummary | null> {
      return null;
    },
    async listArtifacts(): Promise<ArtifactRef[]> {
      return [];
    },
    async health(): Promise<RuntimeHealthResult> {
      const snapshot = await discover();

      return {
        status: mapRuntimeStatusToHealth(snapshot.status),
        details: {
          runtimeId: config.runtimeId,
          installPath: snapshot.installPath,
          installed: snapshot.configSummary.installed,
          status: snapshot.status,
        },
      };
    },
  };
}
