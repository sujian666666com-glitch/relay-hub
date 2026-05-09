import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { RelayDatabase } from "../db/database";
import { ProviderService } from "./provider.service";

function makeFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "relay-provider-test-"));
  const codexHome = path.join(root, ".codex");
  const claudeHome = path.join(root, ".claude");
  const openclawHome = path.join(root, ".openclaw");
  fs.mkdirSync(codexHome, { recursive: true });
  fs.mkdirSync(claudeHome, { recursive: true });
  fs.mkdirSync(openclawHome, { recursive: true });

  fs.writeFileSync(path.join(codexHome, "auth.json"), JSON.stringify({ OPENAI_API_KEY: "old-key" }, null, 2));
  fs.writeFileSync(path.join(codexHome, "config.toml"), [
    'model = "old-model"',
    'model_provider = "old-provider"',
    "",
    '[projects."/tmp/demo"]',
    'trust_level = "trusted"',
    "",
    "[mcp_servers.fetch]",
    'command = "uvx"',
    "",
  ].join("\n"));
  fs.writeFileSync(path.join(claudeHome, "settings.json"), JSON.stringify({
    env: {
      ANTHROPIC_API_KEY: "old-key",
      ANTHROPIC_BASE_URL: "https://old.example",
      ANTHROPIC_MODEL: "old-model",
    },
    permissions: { allow: ["Read"] },
  }, null, 2));
  fs.writeFileSync(path.join(openclawHome, "openclaw.json"), JSON.stringify({
    models: {
      mode: "merge",
      providers: {
        old: { baseUrl: "https://old.example", apiKey: "old-key", models: [{ id: "old-model" }] },
      },
    },
    agents: { defaults: { model: { primary: "old/old-model" } } },
  }, null, 2));

  return { root, codexHome, claudeHome, openclawHome };
}

function withProviderEnv<T>(fixture: ReturnType<typeof makeFixture>, fn: () => T): T {
  const old = {
    home: process.env.RELAY_HUB_HOME,
    db: process.env.RELAY_HUB_DB_PATH,
    codex: process.env.RELAY_HUB_CODEX_HOME,
    claude: process.env.RELAY_HUB_CLAUDE_HOME,
    openclaw: process.env.RELAY_HUB_OPENCLAW_HOME,
  };
  process.env.RELAY_HUB_HOME = path.join(fixture.root, ".relay-hub");
  process.env.RELAY_HUB_CODEX_HOME = fixture.codexHome;
  process.env.RELAY_HUB_CLAUDE_HOME = fixture.claudeHome;
  process.env.RELAY_HUB_OPENCLAW_HOME = fixture.openclawHome;
  try {
    return fn();
  } finally {
    process.env.RELAY_HUB_HOME = old.home;
    process.env.RELAY_HUB_DB_PATH = old.db;
    process.env.RELAY_HUB_CODEX_HOME = old.codex;
    process.env.RELAY_HUB_CLAUDE_HOME = old.claude;
    process.env.RELAY_HUB_OPENCLAW_HOME = old.openclaw;
  }
}

test("ProviderService stores secrets encrypted and previews redacted live config changes", () => {
  const fixture = makeFixture();
  withProviderEnv(fixture, () => {
    const db = RelayDatabase.create(path.join(fixture.root, "relay.db"));
    const service = new ProviderService(db);
    try {
      const provider = service.upsertProvider({
        id: "zhipu",
        name: "Zhipu",
        category: "openai-compatible",
        baseUrl: "https://open.bigmodel.cn/api/anthropic",
        apiKey: "secret-key-123456",
        model: "glm-5.1",
        apiFormat: "anthropic",
        runtimeTargets: ["codex", "claude", "openclaw"],
      });

      assert.equal(provider.apiKey, undefined);
      assert.equal(provider.apiKeyPreview, "secr...3456");
      const row = db.raw.prepare("SELECT encrypted_api_key FROM providers WHERE id = ?").get("zhipu") as { encrypted_api_key: string };
      assert.ok(!row.encrypted_api_key.includes("secret-key-123456"));

      const preview = service.preview("zhipu");
      assert.equal(preview.changes.length, 4);
      assert.ok(preview.changes.every((change) => !change.afterText.includes("secret-key-123456")));
      assert.ok(preview.changes.some((change) => change.afterText.includes('[projects."/tmp/demo"]')));
      assert.ok(preview.changes.some((change) => change.configPath.endsWith("openclaw.json")));
    } finally {
      db.close();
    }
  });
});

test("ProviderService applies provider configs, records backups, and restores a backup", () => {
  const fixture = makeFixture();
  withProviderEnv(fixture, () => {
    const db = RelayDatabase.create(path.join(fixture.root, "relay.db"));
    const service = new ProviderService(db);
    try {
      service.upsertProvider({
        id: "dashscope",
        name: "DashScope",
        baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1",
        apiKey: "dashscope-secret",
        model: "qwen-plus",
        apiFormat: "openai_chat",
        runtimeTargets: ["codex", "claude", "openclaw"],
      });

      const history = service.apply("dashscope");
      assert.equal(history.status, "completed");
      assert.deepEqual(service.activeBindings(), {
        claude: "dashscope",
        codex: "dashscope",
        openclaw: "dashscope",
      });

      const codexConfig = fs.readFileSync(path.join(fixture.codexHome, "config.toml"), "utf8");
      assert.ok(codexConfig.includes('model = "qwen-plus"'));
      assert.ok(codexConfig.includes("[mcp_servers.fetch]"));
      assert.ok(codexConfig.includes("[model_providers.dashscope]"));

      const claudeSettings = JSON.parse(fs.readFileSync(path.join(fixture.claudeHome, "settings.json"), "utf8")) as any;
      assert.equal(claudeSettings.env.ANTHROPIC_BASE_URL, "https://dashscope.aliyuncs.com/compatible-mode/v1");
      assert.equal(claudeSettings.env.ANTHROPIC_API_KEY, "dashscope-secret");
      assert.deepEqual(claudeSettings.permissions.allow, ["Read"]);

      const openclawConfig = JSON.parse(fs.readFileSync(path.join(fixture.openclawHome, "openclaw.json"), "utf8")) as any;
      assert.equal(openclawConfig.models.providers.dashscope.baseUrl, "https://dashscope.aliyuncs.com/compatible-mode/v1");
      assert.equal(openclawConfig.agents.defaults.model.primary, "dashscope/qwen-plus");

      const backups = service.listBackups();
      assert.equal(backups.length, 4);
      const codexBackup = backups.find((backup) => backup.configPath.endsWith("config.toml"));
      assert.ok(codexBackup);
      fs.writeFileSync(codexBackup.configPath, "broken = true\n");
      service.restoreBackup(codexBackup.id);
      assert.ok(fs.readFileSync(codexBackup.configPath, "utf8").includes("old-provider"));
    } finally {
      db.close();
    }
  });
});
