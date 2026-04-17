#!/usr/bin/env node

import { discoverRuntimes } from "../packages/core/src/collectors/discovery.ts";

const runtimes = await discoverRuntimes();

const lines = runtimes.map((runtime) => {
  const installed = runtime.configSummary.installed ? "installed" : "missing";
  const lastActive = runtime.lastActiveAt.getTime() > 0 ? runtime.lastActiveAt.toISOString() : "not-detected";
  return [runtime.runtimeId, runtime.status, installed, runtime.version, runtime.installPath, lastActive].join("\t");
});

console.log("runtimeId\tstatus\tinstalled\tversion\tinstallPath\tlastActiveAt");
for (const line of lines) {
  console.log(line);
}
