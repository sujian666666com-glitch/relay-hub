import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { collectOpenUsageReadModel, resolveOpenUsageSocketPath } from "./openusage.js";

function tempSocketPath(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "relay-openusage-"));
  return path.join(dir, "telemetry.sock");
}

test("resolveOpenUsageSocketPath prefers explicit option", () => {
  assert.equal(resolveOpenUsageSocketPath({ socketPath: "/tmp/custom.sock" }), "/tmp/custom.sock");
});

test("collectOpenUsageReadModel reads daemon health and snapshots", async () => {
  const socketPath = tempSocketPath();
  const server = http.createServer((request, response) => {
    if (request.url === "/healthz") {
      response.setHeader("content-type", "application/json");
      response.end(JSON.stringify({
        status: "ok",
        daemon_version: "test-daemon",
        api_version: "v1",
      }));
      return;
    }

    if (request.url === "/v1/read-model" && request.method === "POST") {
      response.setHeader("content-type", "application/json");
      response.end(JSON.stringify({
        snapshots: {
          "codex-default": {
            provider_id: "codex",
            account_id: "default",
            timestamp: "2026-04-28T08:00:00Z",
            status: "OK",
            metrics: {
              requests: { used: 4, limit: 10, remaining: 6, unit: "requests", window: "1d" },
            },
          },
        },
      }));
      return;
    }

    response.statusCode = 404;
    response.end("{}");
  });

  await new Promise<void>((resolve) => server.listen(socketPath, resolve));
  try {
    const usage = await collectOpenUsageReadModel({ socketPath, timeoutMs: 1000 });

    assert.equal(usage.source.status, "connected");
    assert.equal(usage.source.daemonVersion, "test-daemon");
    assert.equal(usage.summary.totalSnapshots, 1);
    assert.equal(usage.snapshots[0]?.providerId, "codex");
    assert.equal(usage.snapshots[0]?.metrics.requests?.percentUsed, 40);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});

test("collectOpenUsageReadModel returns unavailable model when socket is missing", async () => {
  const socketPath = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "relay-openusage-missing-")), "missing.sock");
  const usage = await collectOpenUsageReadModel({ socketPath, timeoutMs: 50 });

  assert.equal(usage.source.status, "unavailable");
  assert.equal(usage.snapshots.length, 0);
  assert.match(usage.source.message ?? "", /ENOENT|connect/i);
});
