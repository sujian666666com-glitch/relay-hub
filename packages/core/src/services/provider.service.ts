import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { RelayDatabase } from "../db/database";
import type {
  ProviderApiFormat,
  ProviderApplyHistory,
  ProviderLiveBackup,
  ProviderPreset,
  ProviderPreview,
  ProviderPreviewChange,
  ProviderProfile,
  ProviderRuntimeTarget,
  ProviderUpsertInput,
} from "../models/provider";
import { PROVIDER_API_FORMATS, PROVIDER_RUNTIME_TARGETS } from "../models/provider";

interface ProviderRow {
  id: string;
  name: string;
  category: string;
  base_url: string;
  encrypted_api_key: string;
  model: string;
  api_format: string;
  runtime_targets_json: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

interface ProviderApplyHistoryRow {
  id: string;
  provider_id: string;
  runtime_targets_json: string;
  status: "pending" | "completed" | "failed";
  summary: string;
  error_message: string | null;
  created_at: string;
}

interface ProviderLiveBackupRow {
  id: string;
  history_id: string;
  provider_id: string;
  runtime_id: string;
  config_path: string;
  backup_path: string;
  content_sha256: string;
  created_at: string;
}

interface LiveChange extends ProviderPreviewChange {
  afterTextRaw: string;
}

const DEFAULT_PROVIDER_SECRET_NAME = "provider-secret.key";

export const PROVIDER_PRESETS: ProviderPreset[] = [
  {
    id: "openai",
    name: "OpenAI",
    category: "official",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-5.5",
    apiFormat: "openai_responses",
    runtimeTargets: ["codex", "openclaw"],
    notes: "OpenAI-compatible provider preset.",
  },
  {
    id: "anthropic",
    name: "Anthropic",
    category: "official",
    baseUrl: "https://api.anthropic.com",
    model: "claude-sonnet-4.5",
    apiFormat: "anthropic",
    runtimeTargets: ["claude"],
    notes: "Claude Code native Anthropic preset.",
  },
  {
    id: "zhipu",
    name: "Zhipu GLM",
    category: "openai-compatible",
    baseUrl: "https://open.bigmodel.cn/api/anthropic",
    model: "glm-5.1",
    apiFormat: "anthropic",
    runtimeTargets: ["claude", "openclaw"],
    notes: "Zhipu endpoint commonly used by Claude-compatible clients.",
  },
  {
    id: "dashscope",
    name: "DashScope",
    category: "openai-compatible",
    baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    model: "qwen-plus",
    apiFormat: "openai_chat",
    runtimeTargets: ["codex", "openclaw"],
    notes: "Alibaba DashScope OpenAI-compatible preset.",
  },
];

function nowIso(): string {
  return new Date().toISOString();
}

function relayHubDir(): string {
  return process.env.RELAY_HUB_HOME ?? path.join(os.homedir(), ".relay-hub");
}

function providerSecretPath(): string {
  return process.env.RELAY_HUB_PROVIDER_SECRET_PATH ?? path.join(relayHubDir(), DEFAULT_PROVIDER_SECRET_NAME);
}

function ensureDir(dir: string): void {
  fs.mkdirSync(dir, { recursive: true });
}

function readOrCreateSecret(): Buffer {
  const secretPath = providerSecretPath();
  ensureDir(path.dirname(secretPath));
  if (!fs.existsSync(secretPath)) {
    const secret = crypto.randomBytes(32).toString("hex");
    fs.writeFileSync(secretPath, secret, { mode: 0o600 });
  }

  const raw = fs.readFileSync(secretPath, "utf8").trim();
  const key = /^[a-f0-9]{64}$/i.test(raw)
    ? Buffer.from(raw, "hex")
    : crypto.createHash("sha256").update(raw).digest();
  if (key.length !== 32) {
    throw new Error("Provider secret must resolve to 32 bytes");
  }
  return key;
}

function encryptSecret(value: string): string {
  if (!value) {
    return "";
  }
  const key = readOrCreateSecret();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString("base64")}:${tag.toString("base64")}:${encrypted.toString("base64")}`;
}

function decryptSecret(value: string): string {
  if (!value) {
    return "";
  }
  const [version, ivRaw, tagRaw, encryptedRaw] = value.split(":");
  if (version !== "v1" || !ivRaw || !tagRaw || !encryptedRaw) {
    throw new Error("Unsupported provider secret format");
  }
  const key = readOrCreateSecret();
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(ivRaw, "base64"));
  decipher.setAuthTag(Buffer.from(tagRaw, "base64"));
  return Buffer.concat([
    decipher.update(Buffer.from(encryptedRaw, "base64")),
    decipher.final(),
  ]).toString("utf8");
}

function redactSecret(text: string): string {
  return text
    .replace(/(["']?(?:api[_-]?key|token|secret|password|authorization)["']?\s*[:=]\s*["']?)([^"',\n}]+)/gi, "$1<redacted>")
    .replace(/(OPENAI_API_KEY\s*=\s*["']?)([^"'\n]+)/gi, "$1<redacted>")
    .replace(/(ANTHROPIC_(?:API_KEY|AUTH_TOKEN)\s*["']?\s*:\s*["'])([^"']+)/gi, "$1<redacted>");
}

function maskKey(value: string): string {
  if (!value) {
    return "";
  }
  if (value.length <= 8) {
    return "********";
  }
  return `${value.slice(0, 4)}...${value.slice(-4)}`;
}

function slugify(value: string): string {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || crypto.randomUUID();
}

function parseRuntimeTargets(value: string | undefined): ProviderRuntimeTarget[] {
  try {
    const parsed = JSON.parse(value ?? "[]");
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter((item): item is ProviderRuntimeTarget => PROVIDER_RUNTIME_TARGETS.includes(item));
  } catch {
    return [];
  }
}

function normalizeRuntimeTargets(targets?: ProviderRuntimeTarget[]): ProviderRuntimeTarget[] {
  const input = targets && targets.length > 0 ? targets : PROVIDER_RUNTIME_TARGETS;
  return Array.from(new Set(input.filter((target) => PROVIDER_RUNTIME_TARGETS.includes(target))));
}

function normalizeApiFormat(value?: string): ProviderApiFormat {
  return PROVIDER_API_FORMATS.includes(value as ProviderApiFormat)
    ? value as ProviderApiFormat
    : "openai_responses";
}

function parseDate(value: string): Date {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date(0) : parsed;
}

function mapProvider(row: ProviderRow, includeSecret: boolean): ProviderProfile {
  const apiKey = decryptSecret(row.encrypted_api_key);
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    baseUrl: row.base_url,
    apiKey: includeSecret ? apiKey : undefined,
    apiKeyPreview: maskKey(apiKey),
    model: row.model,
    apiFormat: normalizeApiFormat(row.api_format),
    runtimeTargets: parseRuntimeTargets(row.runtime_targets_json),
    notes: row.notes,
    createdAt: parseDate(row.created_at),
    updatedAt: parseDate(row.updated_at),
  };
}

function mapHistory(row: ProviderApplyHistoryRow): ProviderApplyHistory {
  return {
    id: row.id,
    providerId: row.provider_id,
    runtimeTargets: parseRuntimeTargets(row.runtime_targets_json),
    status: row.status,
    summary: row.summary,
    errorMessage: row.error_message ?? undefined,
    createdAt: parseDate(row.created_at),
  };
}

function mapBackup(row: ProviderLiveBackupRow): ProviderLiveBackup {
  return {
    id: row.id,
    historyId: row.history_id,
    providerId: row.provider_id,
    runtimeId: row.runtime_id as ProviderRuntimeTarget,
    configPath: row.config_path,
    backupPath: row.backup_path,
    contentSha256: row.content_sha256,
    createdAt: parseDate(row.created_at),
  };
}

function codexHome(): string {
  return process.env.RELAY_HUB_CODEX_HOME ?? path.join(os.homedir(), ".codex");
}

function claudeHome(): string {
  return process.env.RELAY_HUB_CLAUDE_HOME ?? path.join(os.homedir(), ".claude");
}

function openclawHome(): string {
  return process.env.RELAY_HUB_OPENCLAW_HOME ?? path.join(os.homedir(), ".openclaw");
}

function readText(filePath: string): string {
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
}

function stripTomlSection(input: string, sectionName: string): string {
  const lines = input.split(/\r?\n/);
  const output: string[] = [];
  let skipping = false;
  const header = `[${sectionName}]`;
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^\[[^\]]+\]$/.test(trimmed)) {
      skipping = trimmed === header;
      if (skipping) {
        continue;
      }
    }
    if (!skipping) {
      output.push(line);
    }
  }
  return output.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd();
}

function upsertTomlTopLevel(input: string, key: string, value: string): string {
  const lines = input.split(/\r?\n/);
  let inSection = false;
  let replaced = false;
  const output: string[] = [];
  for (const line of lines) {
    if (/^\s*\[/.test(line)) {
      if (!replaced) {
        output.push(`${key} = ${JSON.stringify(value)}`);
        replaced = true;
      }
      inSection = true;
    }
    if (!inSection && new RegExp(`^\\s*${key}\\s*=`).test(line)) {
      if (!replaced) {
        output.push(`${key} = ${JSON.stringify(value)}`);
        replaced = true;
      }
      continue;
    }
    output.push(line);
  }
  if (!replaced) {
    output.push(`${key} = ${JSON.stringify(value)}`);
  }
  return output.join("\n");
}

function codexWireApi(format: ProviderApiFormat): string {
  return format === "openai_chat" ? "chat" : "responses";
}

function buildCodexConfig(provider: ProviderProfile): LiveChange[] {
  const home = codexHome();
  const authPath = path.join(home, "auth.json");
  const configPath = path.join(home, "config.toml");
  const authBefore = readText(authPath);
  const configBefore = readText(configPath);
  const auth = authBefore.trim() ? JSON.parse(authBefore) as Record<string, unknown> : {};
  auth.OPENAI_API_KEY = provider.apiKey ?? "";

  let config = stripTomlSection(configBefore, `model_providers.${provider.id}`);
  config = upsertTomlTopLevel(config, "model", provider.model);
  config = upsertTomlTopLevel(config, "model_provider", provider.id);
  config = `${config.trimEnd()}\n\n[model_providers.${provider.id}]\nname = ${JSON.stringify(provider.name)}\nbase_url = ${JSON.stringify(provider.baseUrl)}\nwire_api = ${JSON.stringify(codexWireApi(provider.apiFormat))}\n`;

  return [
    {
      runtimeId: "codex",
      configPath: authPath,
      beforeText: redactSecret(authBefore),
      afterText: redactSecret(`${JSON.stringify(auth, null, 2)}\n`),
      afterTextRaw: `${JSON.stringify(auth, null, 2)}\n`,
      changed: authBefore !== `${JSON.stringify(auth, null, 2)}\n`,
    },
    {
      runtimeId: "codex",
      configPath,
      beforeText: redactSecret(configBefore),
      afterText: redactSecret(config),
      afterTextRaw: config,
      changed: configBefore !== config,
    },
  ];
}

function buildClaudeConfig(provider: ProviderProfile): LiveChange[] {
  const settingsPath = path.join(claudeHome(), "settings.json");
  const before = readText(settingsPath);
  const settings = before.trim() ? JSON.parse(before) as Record<string, unknown> : {};
  const env = typeof settings.env === "object" && settings.env !== null
    ? settings.env as Record<string, unknown>
    : {};
  env.ANTHROPIC_BASE_URL = provider.baseUrl;
  env.ANTHROPIC_API_KEY = provider.apiKey ?? "";
  delete env.ANTHROPIC_AUTH_TOKEN;
  env.ANTHROPIC_MODEL = provider.model;
  settings.env = env;
  settings.model = provider.model;
  const after = `${JSON.stringify(settings, null, 2)}\n`;
  return [{
    runtimeId: "claude",
    configPath: settingsPath,
    beforeText: redactSecret(before),
    afterText: redactSecret(after),
    afterTextRaw: after,
    changed: before !== after,
  }];
}

function parseLooseJson(input: string): Record<string, unknown> {
  if (!input.trim()) {
    return {};
  }
  const stripped = input
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1")
    .replace(/,\s*([}\]])/g, "$1");
  return JSON.parse(stripped) as Record<string, unknown>;
}

function objectAt(parent: Record<string, unknown>, key: string): Record<string, unknown> {
  const current = parent[key];
  if (typeof current === "object" && current !== null && !Array.isArray(current)) {
    return current as Record<string, unknown>;
  }
  const next: Record<string, unknown> = {};
  parent[key] = next;
  return next;
}

function buildOpenClawConfig(provider: ProviderProfile): LiveChange[] {
  const configPath = path.join(openclawHome(), "openclaw.json");
  const before = readText(configPath);
  const config = parseLooseJson(before);
  const models = objectAt(config, "models");
  models.mode = "merge";
  const providers = objectAt(models, "providers");
  providers[provider.id] = {
    baseUrl: provider.baseUrl,
    apiKey: provider.apiKey ?? "",
    api: provider.apiFormat === "anthropic" ? "anthropic" : "openai-completions",
    models: [{ id: provider.model, name: provider.model }],
  };
  const agents = objectAt(config, "agents");
  const defaults = objectAt(agents, "defaults");
  defaults.model = {
    primary: `${provider.id}/${provider.model}`,
    fallbacks: [],
  };
  const after = `${JSON.stringify(config, null, 2)}\n`;
  return [{
    runtimeId: "openclaw",
    configPath,
    beforeText: redactSecret(before),
    afterText: redactSecret(after),
    afterTextRaw: after,
    changed: before !== after,
  }];
}

function buildLiveChanges(provider: ProviderProfile, targets: ProviderRuntimeTarget[]): LiveChange[] {
  return targets.flatMap((target) => {
    if (target === "codex") {
      return buildCodexConfig(provider);
    }
    if (target === "claude") {
      return buildClaudeConfig(provider);
    }
    return buildOpenClawConfig(provider);
  });
}

function atomicWriteText(filePath: string, content: string): void {
  ensureDir(path.dirname(filePath));
  const tmp = path.join(path.dirname(filePath), `.${path.basename(filePath)}.tmp.${process.pid}.${Date.now()}`);
  fs.writeFileSync(tmp, content);
  if (fs.existsSync(filePath)) {
    fs.chmodSync(tmp, fs.statSync(filePath).mode);
  }
  fs.renameSync(tmp, filePath);
}

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export class ProviderService {
  constructor(private readonly db: RelayDatabase) {}

  presets(): ProviderPreset[] {
    return PROVIDER_PRESETS;
  }

  listProviders(): ProviderProfile[] {
    const rows = this.db.raw.prepare("SELECT * FROM providers ORDER BY updated_at DESC, created_at DESC").all() as unknown as ProviderRow[];
    return rows.map((row) => mapProvider(row, false));
  }

  getProvider(providerId: string, includeSecret = false): ProviderProfile {
    const row = this.db.raw.prepare("SELECT * FROM providers WHERE id = ?").get(providerId) as ProviderRow | undefined;
    if (!row) {
      throw new Error(`Provider not found: ${providerId}`);
    }
    return mapProvider(row, includeSecret);
  }

  upsertProvider(input: ProviderUpsertInput): ProviderProfile {
    const id = slugify(input.id ?? input.name);
    const now = nowIso();
    const existing = this.db.raw.prepare("SELECT * FROM providers WHERE id = ?").get(id) as ProviderRow | undefined;
    const encryptedApiKey = input.apiKey !== undefined
      ? encryptSecret(input.apiKey)
      : existing?.encrypted_api_key ?? "";
    const row = {
      id,
      name: input.name.trim(),
      category: input.category?.trim() || "custom",
      base_url: input.baseUrl.trim(),
      encrypted_api_key: encryptedApiKey,
      model: input.model.trim(),
      api_format: normalizeApiFormat(input.apiFormat),
      runtime_targets_json: JSON.stringify(normalizeRuntimeTargets(input.runtimeTargets)),
      notes: input.notes?.trim() ?? "",
      created_at: existing?.created_at ?? now,
      updated_at: now,
    };

    this.db.raw.prepare(`
      INSERT INTO providers (
        id, name, category, base_url, encrypted_api_key, model, api_format,
        runtime_targets_json, notes, created_at, updated_at
      )
      VALUES (
        :id, :name, :category, :base_url, :encrypted_api_key, :model, :api_format,
        :runtime_targets_json, :notes, :created_at, :updated_at
      )
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        category = excluded.category,
        base_url = excluded.base_url,
        encrypted_api_key = excluded.encrypted_api_key,
        model = excluded.model,
        api_format = excluded.api_format,
        runtime_targets_json = excluded.runtime_targets_json,
        notes = excluded.notes,
        updated_at = excluded.updated_at
    `).run(row);

    return this.getProvider(id);
  }

  createFromPreset(presetId: string, apiKey: string, overrides: Partial<ProviderUpsertInput> = {}): ProviderProfile {
    const preset = PROVIDER_PRESETS.find((item) => item.id === presetId);
    if (!preset) {
      throw new Error(`Provider preset not found: ${presetId}`);
    }
    return this.upsertProvider({
      ...preset,
      ...overrides,
      apiKey,
      id: overrides.id ?? preset.id,
      name: overrides.name ?? preset.name,
      baseUrl: overrides.baseUrl ?? preset.baseUrl,
      model: overrides.model ?? preset.model,
      apiFormat: overrides.apiFormat ?? preset.apiFormat,
      runtimeTargets: overrides.runtimeTargets ?? preset.runtimeTargets,
      notes: overrides.notes ?? preset.notes,
    });
  }

  preview(providerId: string, runtimeTargets?: ProviderRuntimeTarget[]): ProviderPreview {
    const provider = this.getProvider(providerId, true);
    const targets = normalizeRuntimeTargets(runtimeTargets ?? provider.runtimeTargets);
    const changes = buildLiveChanges(provider, targets).map(({ afterTextRaw: _raw, ...change }) => change);
    return {
      provider: { ...provider, apiKey: undefined },
      changes,
    };
  }

  apply(providerId: string, runtimeTargets?: ProviderRuntimeTarget[]): ProviderApplyHistory {
    const provider = this.getProvider(providerId, true);
    const targets = normalizeRuntimeTargets(runtimeTargets ?? provider.runtimeTargets);
    const changes = buildLiveChanges(provider, targets);
    const historyId = crypto.randomUUID();
    const createdAt = nowIso();
    const written: Array<{ path: string; before: string }> = [];
    this.db.raw.prepare(`
      INSERT INTO provider_apply_history (
        id, provider_id, runtime_targets_json, status, summary, error_message, created_at
      )
      VALUES (?, ?, ?, 'pending', '正在写回 live 配置', NULL, ?)
    `).run(historyId, provider.id, JSON.stringify(targets), createdAt);

    try {
      for (const change of changes) {
        const beforeRaw = readText(change.configPath);
        const backupId = crypto.randomUUID();
        const backupDir = path.join(relayHubDir(), "provider-backups", createdAt.slice(0, 10));
        ensureDir(backupDir);
        const backupPath = path.join(backupDir, `${backupId}-${path.basename(change.configPath)}`);
        fs.writeFileSync(backupPath, beforeRaw);
        this.db.raw.prepare(`
          INSERT INTO provider_live_backups (
            id, history_id, provider_id, runtime_id, config_path, backup_path, content_sha256, created_at
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(backupId, historyId, provider.id, change.runtimeId, change.configPath, backupPath, sha256(beforeRaw), createdAt);

        atomicWriteText(change.configPath, change.afterTextRaw);
        written.push({ path: change.configPath, before: beforeRaw });
      }

      this.db.raw.prepare(`
        UPDATE provider_apply_history
        SET status = 'completed', summary = ?, error_message = NULL
        WHERE id = ?
      `).run(`已写回 ${changes.length} 个配置文件`, historyId);
      for (const target of targets) {
        this.db.raw.prepare(`
          INSERT INTO provider_runtime_bindings (runtime_id, provider_id, applied_at)
          VALUES (?, ?, ?)
          ON CONFLICT(runtime_id) DO UPDATE SET provider_id = excluded.provider_id, applied_at = excluded.applied_at
        `).run(target, provider.id, createdAt);
      }
    } catch (error) {
      for (const item of written.reverse()) {
        atomicWriteText(item.path, item.before);
      }
      const message = error instanceof Error ? error.message : String(error);
      this.db.raw.prepare(`
        UPDATE provider_apply_history
        SET status = 'failed', summary = '写回失败，已尝试回滚', error_message = ?
        WHERE id = ?
      `).run(message, historyId);
      throw error;
    }

    return this.getHistory(historyId);
  }

  listHistory(limit = 50): ProviderApplyHistory[] {
    const rows = this.db.raw
      .prepare("SELECT * FROM provider_apply_history ORDER BY created_at DESC LIMIT ?")
      .all(limit) as unknown as ProviderApplyHistoryRow[];
    return rows.map(mapHistory);
  }

  getHistory(historyId: string): ProviderApplyHistory {
    const row = this.db.raw
      .prepare("SELECT * FROM provider_apply_history WHERE id = ?")
      .get(historyId) as ProviderApplyHistoryRow | undefined;
    if (!row) {
      throw new Error(`Provider apply history not found: ${historyId}`);
    }
    return mapHistory(row);
  }

  listBackups(limit = 100): ProviderLiveBackup[] {
    const rows = this.db.raw
      .prepare("SELECT * FROM provider_live_backups ORDER BY created_at DESC LIMIT ?")
      .all(limit) as unknown as ProviderLiveBackupRow[];
    return rows.map(mapBackup);
  }

  restoreBackup(backupId: string): ProviderLiveBackup {
    const row = this.db.raw
      .prepare("SELECT * FROM provider_live_backups WHERE id = ?")
      .get(backupId) as ProviderLiveBackupRow | undefined;
    if (!row) {
      throw new Error(`Provider live backup not found: ${backupId}`);
    }
    const backup = mapBackup(row);
    atomicWriteText(backup.configPath, readText(backup.backupPath));
    return backup;
  }

  activeBindings(): Record<string, string> {
    const rows = this.db.raw
      .prepare("SELECT runtime_id, provider_id FROM provider_runtime_bindings ORDER BY runtime_id ASC")
      .all() as Array<{ runtime_id: string; provider_id: string }>;
    return Object.fromEntries(rows.map((row) => [row.runtime_id, row.provider_id]));
  }
}
