import { access } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const requireFromCwd = createRequire(path.join(process.cwd(), "package.json"));
const distDir = process.argv[2] ?? "packages/web/.next-prod";
const entrypoints = [
  path.join(distDir, "server/app/page.js"),
  path.join(distDir, "server/app/api/analytics/route.js"),
];

async function ensureExists(path) {
  try {
    await access(requireFromCwd.resolve(`./${path}`));
  } catch {
    throw new Error(`未找到构建产物: ${path}`);
  }
}

async function main() {
  for (const entrypoint of entrypoints) {
    await ensureExists(entrypoint);
    requireFromCwd(`./${entrypoint}`);
    console.log(`PASS bundle ${entrypoint}`);
  }

  console.log("Build bundle verification passed.");
}

main().catch((error) => {
  console.error(`Build bundle verification failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
