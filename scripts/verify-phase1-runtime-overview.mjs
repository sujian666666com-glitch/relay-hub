import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";

const execFileAsync = promisify(execFile);
const repoRoot = process.cwd();

async function main() {
  const { stdout } = await execFileAsync(
    process.execPath,
    [
      "--import",
      "tsx",
      path.join(repoRoot, "scripts/print-phase1-runtime-overview.ts"),
    ],
    {
      cwd: repoRoot,
      env: process.env,
    },
  );

  process.stdout.write(stdout);
}

main().catch((error) => {
  console.error(`Runtime verification failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
