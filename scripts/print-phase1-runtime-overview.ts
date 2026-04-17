import { discoverRuntimes } from "../packages/core/src/collectors/discovery";

async function main() {
  const runtimes = await discoverRuntimes();

  console.log("runtimeId\tstatus\tinstalled\tversion\tinstallPath\tlastActiveAt");
  for (const runtime of runtimes) {
    const installed = runtime.configSummary.installed ? "installed" : "missing";
    const lastActive = runtime.lastActiveAt.getTime() > 0 ? runtime.lastActiveAt.toISOString() : "not-detected";
    console.log([
      runtime.runtimeId,
      runtime.status,
      installed,
      runtime.version,
      runtime.installPath,
      lastActive,
    ].join("\t"));
  }
}

main().catch((error) => {
  console.error(`Failed to print runtime overview: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
