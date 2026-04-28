import http from "node:http";
import os from "node:os";
import path from "node:path";
import type { UsageReadModel, OpenUsageReadModelResponse, UsageSourceStatus } from "../models/usage";
import {
  buildUsageSummary,
  createUnavailableUsageReadModel,
  normalizeOpenUsageSnapshots,
} from "../models/usage";

export type OpenUsageTimeWindow = "1d" | "7d" | "30d" | "all";

export interface OpenUsageCollectorOptions {
  socketPath?: string;
  timeoutMs?: number;
  timeWindow?: OpenUsageTimeWindow;
}

interface OpenUsageHealthResponse {
  status?: string;
  daemon_version?: string;
  api_version?: string;
  integration_version?: string;
  provider_registry_hash?: string;
}

function defaultOpenUsageSocketPath(): string {
  const envSocket = process.env.OPENUSAGE_TELEMETRY_SOCKET?.trim();
  if (envSocket) {
    return envSocket;
  }

  const stateHome = process.env.XDG_STATE_HOME?.trim();
  if (stateHome) {
    return path.join(stateHome, "openusage", "telemetry.sock");
  }

  return path.join(os.homedir(), ".local", "state", "openusage", "telemetry.sock");
}

function requestJson<T>(
  socketPath: string,
  method: "GET" | "POST",
  requestPath: string,
  body: unknown,
  timeoutMs: number,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const payload = body === undefined ? undefined : JSON.stringify(body);
    const request = http.request(
      {
        socketPath,
        path: requestPath,
        method,
        headers: {
          "content-type": "application/json",
          ...(payload ? { "content-length": Buffer.byteLength(payload).toString() } : {}),
        },
        timeout: timeoutMs,
      },
      (response) => {
        const chunks: Buffer[] = [];
        response.on("data", (chunk: Buffer) => chunks.push(chunk));
        response.on("end", () => {
          const text = Buffer.concat(chunks).toString("utf8");
          if ((response.statusCode ?? 500) >= 300) {
            reject(new Error(`OpenUsage ${requestPath} failed: ${response.statusCode} ${text.trim()}`));
            return;
          }

          if (!text.trim()) {
            resolve({} as T);
            return;
          }

          try {
            resolve(JSON.parse(text) as T);
          } catch (error) {
            reject(error);
          }
        });
      },
    );

    request.on("timeout", () => {
      request.destroy(new Error(`OpenUsage ${requestPath} timed out after ${timeoutMs}ms`));
    });
    request.on("error", reject);
    if (payload) {
      request.write(payload);
    }
    request.end();
  });
}

function sourceStatusFromHealth(health: OpenUsageHealthResponse): UsageSourceStatus {
  return String(health.status ?? "").trim().toLowerCase() === "ok" ? "connected" : "degraded";
}

export function resolveOpenUsageSocketPath(options: Pick<OpenUsageCollectorOptions, "socketPath"> = {}): string {
  return options.socketPath?.trim() || defaultOpenUsageSocketPath();
}

export async function collectOpenUsageReadModel(
  options: OpenUsageCollectorOptions = {},
): Promise<UsageReadModel> {
  const socketPath = resolveOpenUsageSocketPath(options);
  const timeoutMs = options.timeoutMs ?? 2500;
  const checkedAt = new Date().toISOString();

  try {
    const health = await requestJson<OpenUsageHealthResponse>(socketPath, "GET", "/healthz", undefined, timeoutMs);
    const readModel = await requestJson<OpenUsageReadModelResponse>(
      socketPath,
      "POST",
      "/v1/read-model",
      { time_window: options.timeWindow ?? "7d" },
      timeoutMs,
    );
    const snapshots = normalizeOpenUsageSnapshots(readModel.snapshots);

    return {
      source: {
        id: "openusage",
        status: snapshots.length === 0 ? "degraded" : sourceStatusFromHealth(health),
        socketPath,
        checkedAt,
        daemonVersion: health.daemon_version,
        apiVersion: health.api_version,
        integrationVersion: health.integration_version,
        providerRegistryHash: health.provider_registry_hash,
        message: snapshots.length === 0 ? "OpenUsage daemon 可达，但当前 read-model 没有返回快照" : undefined,
      },
      snapshots,
      summary: buildUsageSummary(snapshots),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return createUnavailableUsageReadModel(socketPath, message);
  }
}
