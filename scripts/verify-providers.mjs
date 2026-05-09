import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = process.cwd();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "relay-provider-verify-"));
const env = {
  ...process.env,
  RELAY_HUB_HOME: path.join(tmp, ".relay-hub"),
  RELAY_HUB_DB_PATH: path.join(tmp, "relay.db"),
  RELAY_HUB_CODEX_HOME: path.join(tmp, ".codex"),
  RELAY_HUB_CLAUDE_HOME: path.join(tmp, ".claude"),
  RELAY_HUB_OPENCLAW_HOME: path.join(tmp, ".openclaw"),
};

function mkdir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: root,
    env,
    encoding: "utf8",
    stdio: options.capture ? "pipe" : "inherit",
  });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed\n${result.stderr ?? ""}`);
  }
  return result.stdout;
}

function writeFixtures() {
  mkdir(env.RELAY_HUB_CODEX_HOME);
  mkdir(env.RELAY_HUB_CLAUDE_HOME);
  mkdir(env.RELAY_HUB_OPENCLAW_HOME);
  fs.writeFileSync(path.join(env.RELAY_HUB_CODEX_HOME, "auth.json"), JSON.stringify({ OPENAI_API_KEY: "old" }, null, 2));
  fs.writeFileSync(path.join(env.RELAY_HUB_CODEX_HOME, "config.toml"), [
    'model = "old"',
    'model_provider = "old"',
    "",
    "[mcp_servers.fetch]",
    'command = "uvx"',
    "",
  ].join("\n"));
  fs.writeFileSync(path.join(env.RELAY_HUB_CLAUDE_HOME, "settings.json"), JSON.stringify({
    env: { ANTHROPIC_API_KEY: "old", ANTHROPIC_BASE_URL: "https://old.example", ANTHROPIC_MODEL: "old" },
    permissions: { allow: ["Read"] },
  }, null, 2));
  fs.writeFileSync(path.join(env.RELAY_HUB_OPENCLAW_HOME, "openclaw.json"), JSON.stringify({
    models: { mode: "merge", providers: {} },
    agents: { defaults: { model: { primary: "old/old" } } },
  }, null, 2));
}

writeFixtures();

console.log("Running provider service tests...");
run("node", ["--import", "tsx", "--test", "packages/core/src/services/provider.service.test.ts"]);

console.log("Running provider CLI smoke...");
run("pnpm", [
  "exec",
  "tsx",
  "packages/cli/src/index.ts",
  "providers",
  "add",
  "--id",
  "verify",
  "--name",
  "Verify Provider",
  "--base-url",
  "https://verify.example/v1",
  "--api-key",
  "verify-secret",
  "--model",
  "verify-model",
  "--api-format",
  "openai_responses",
  "--runtimes",
  "codex,claude,openclaw",
]);

const preview = run("pnpm", ["exec", "tsx", "packages/cli/src/index.ts", "providers", "preview", "verify"], { capture: true });
if (preview.includes("verify-secret")) {
  throw new Error("preview leaked raw API key");
}

run("pnpm", ["exec", "tsx", "packages/cli/src/index.ts", "providers", "apply", "verify", "--confirm"]);

const codexConfig = fs.readFileSync(path.join(env.RELAY_HUB_CODEX_HOME, "config.toml"), "utf8");
const claudeSettings = fs.readFileSync(path.join(env.RELAY_HUB_CLAUDE_HOME, "settings.json"), "utf8");
const openclawConfig = fs.readFileSync(path.join(env.RELAY_HUB_OPENCLAW_HOME, "openclaw.json"), "utf8");

if (!codexConfig.includes("[model_providers.verify]") || !codexConfig.includes("[mcp_servers.fetch]")) {
  throw new Error("Codex config was not updated or did not preserve MCP config");
}
if (!claudeSettings.includes("verify-model") || !claudeSettings.includes("verify-secret")) {
  throw new Error("Claude settings were not updated");
}
if (!openclawConfig.includes("verify/verify-model")) {
  throw new Error("OpenClaw config was not updated");
}

const history = run("pnpm", ["exec", "tsx", "packages/cli/src/index.ts", "providers", "history"], { capture: true });
if (!history.includes("completed") || !history.includes("backups")) {
  throw new Error("provider history did not include completed apply and backups");
}

console.log("Provider verification passed.");
