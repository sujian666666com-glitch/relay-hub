import { execFile } from "node:child_process";
import { access } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import type { RelayDatabase } from "../db";
import type { RuntimeId, RuntimeStatus } from "../models";
import { Logger } from "../utils/logger";

const monitorLogger = Logger.create({ service: "monitor" });

const execFileAsync = promisify(execFile);
const HOME_DIR = homedir();

interface ProcessInfo {
  pid: number;
  command: string;
  args: string;
  cpu: number;
  mem: number;
  startedAt: Date;
}

interface ProbeResult {
  runtimeId: RuntimeId;
  status: RuntimeStatus;
  pid?: number;
  startedAt?: Date;
  cpu?: number;
  mem?: number;
}

const RUNTIME_CONFIGS = {
  claude: {
    directoryName: ".claude",
    processMatchers: ["claude --", " claude ", "/resources/native-binary/claude"],
  },
  codex: {
    directoryName: ".codex",
    processMatchers: ["codex app-server", " codex", "/resources/codex app-server"],
  },
  openclaw: {
    directoryName: ".openclaw",
    processMatchers: ["openclaw-gateway", "openclaw-node", "openclaw"],
  },
  hermes: {
    directoryName: ".hermes",
    processMatchers: ["hermes", "tirith"],
  },
} as const;

async function pathExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

async function listProcesses(): Promise<ProcessInfo[]> {
  try {
    const { stdout } = await execFileAsync("ps", ["-axo", "pid,comm,args,%cpu,%mem,lstart"], {
      timeout: 5000,
      env: process.env,
    });

    return stdout
      .split("\n")
      .slice(1) // Skip header
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const parts = line.split(/\s+/);
        const pid = parseInt(parts[0], 10);
        const command = parts[1];
        const args = parts.slice(2, -4).join(" ");
        const cpu = parseFloat(parts[parts.length - 4]);
        const mem = parseFloat(parts[parts.length - 3]);
        const dateStr = parts.slice(parts.length - 3).join(" ");
        const startedAt = new Date(dateStr);

        return { pid, command, args, cpu, mem, startedAt };
      })
      .filter((proc) => !isNaN(proc.pid) && !isNaN(proc.cpu) && !isNaN(proc.mem));
  } catch {
    return [];
  }
}

function findMatchingProcess(processes: ProcessInfo[], matchers: readonly string[]): ProcessInfo | null {
  if (matchers.length === 0) {
    return null;
  }

  const normalizedMatchers = matchers.map((matcher) => matcher.toLowerCase());

  for (const process of processes) {
    const fullCommand = `${process.command} ${process.args}`.toLowerCase();

    if (normalizedMatchers.some((matcher) => fullCommand.includes(matcher))) {
      return process;
    }
  }

  return null;
}

function resolveRuntimeStatus(
  installed: boolean,
  processCount: number,
  matchers: readonly string[]
): RuntimeStatus {
  if (!installed) {
    return "stopped";
  }

  if (matchers.length === 0) {
    return "idle";
  }

  if (processCount === 0) {
    return "idle";
  }

  if (processCount > 12) {
    return "degraded";
  }

  return "running";
}

export async function probe(runtimeId: RuntimeId): Promise<ProbeResult> {
  const config = RUNTIME_CONFIGS[runtimeId];
  const installPath = join(HOME_DIR, config.directoryName);

  try {
    const [installed, processes] = await Promise.all([
      pathExists(installPath),
      listProcesses(),
    ]);

    const processMatchers = [...config.processMatchers];
    const normalizedMatchers = processMatchers.map((matcher) => matcher.toLowerCase());
    const matchedProcesses = processes.filter((proc) => {
      const fullCommand = `${proc.command} ${proc.args}`.toLowerCase();
      return normalizedMatchers.some((matcher) => fullCommand.includes(matcher));
    });

    const status = resolveRuntimeStatus(installed, matchedProcesses.length, processMatchers);
    const matchingProcess = findMatchingProcess(processes, processMatchers);

    return {
      runtimeId,
      status,
      pid: matchingProcess?.pid,
      startedAt: matchingProcess?.startedAt,
      cpu: matchingProcess?.cpu,
      mem: matchingProcess?.mem,
    };
  } catch (error) {
    return {
      runtimeId,
      status: "degraded",
    };
  }
}

export async function probeAll(): Promise<ProbeResult[]> {
  const runtimeIds: RuntimeId[] = ["claude", "codex", "openclaw", "hermes"];
  return Promise.all(runtimeIds.map(probe));
}

interface WatchOptions {
  intervalMs: number;
  db: RelayDatabase;
  onChange?: (result: ProbeResult) => void;
}

let watchInterval: NodeJS.Timeout | null = null;
let lastStatusMap = new Map<RuntimeId, RuntimeStatus>();
let watchToken = 0;

export async function watch(options: WatchOptions): Promise<void> {
  const { intervalMs, db, onChange } = options;

  // Clear existing watch if any
  if (watchInterval) {
    stopWatch();
  }

  const currentToken = ++watchToken;

  // Initialize last status map
  const initialResults = await probeAll();
  if (currentToken !== watchToken) {
    return;
  }

  for (const result of initialResults) {
    lastStatusMap.set(result.runtimeId, result.status);
  }

  watchInterval = setInterval(async () => {
    const results = await probeAll();
    if (currentToken !== watchToken) {
      return;
    }

    for (const result of results) {
      if (currentToken !== watchToken) {
        return;
      }

      const lastStatus = lastStatusMap.get(result.runtimeId);

      // Only trigger on status change
      if (lastStatus !== result.status) {
        lastStatusMap.set(result.runtimeId, result.status);

        // Write to database
        try {
          db.insertEvent({
            runtime_id: result.runtimeId,
            kind: "status_change",
            payload_json: JSON.stringify({
              from: lastStatus,
              to: result.status,
              pid: result.pid,
              cpu: result.cpu,
              mem: result.mem,
              startedAt: result.startedAt?.toISOString(),
            }),
            occurred_at: new Date().toISOString(),
          });
        } catch (error) {
          monitorLogger.error("Failed to write status_change event", {
            runtime: result.runtimeId,
            operation: "insert_status_change_event",
            result: "failure",
            metadata: { error: error instanceof Error ? error.message : String(error) },
          });
        }

        // Call onChange callback if provided
        if (onChange) {
          onChange(result);
        }
      }
    }
  }, intervalMs);
}

export function stopWatch(): void {
  watchToken++;
  if (watchInterval) {
    clearInterval(watchInterval);
    watchInterval = null;
  }
  lastStatusMap.clear();
}

export function isWatching(): boolean {
  return watchInterval !== null;
}
