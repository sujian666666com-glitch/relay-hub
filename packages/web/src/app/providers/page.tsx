"use client";

import { useEffect, useMemo, useState } from "react";
import type {
  ProviderApplyHistory,
  ProviderLiveBackup,
  ProviderPreset,
  ProviderPreview,
  ProviderProfile,
  ProviderRuntimeTarget,
} from "@relay-hub/core";

const runtimeOptions: ProviderRuntimeTarget[] = ["codex", "claude", "openclaw"];

interface ProvidersPayload {
  providers: ProviderProfile[];
  presets: ProviderPreset[];
}

interface HistoryPayload {
  history: ProviderApplyHistory[];
  backups: ProviderLiveBackup[];
}

function parseTargets(form: HTMLFormElement): ProviderRuntimeTarget[] {
  return runtimeOptions.filter((runtime) => {
    const field = form.elements.namedItem(`runtime-${runtime}`) as HTMLInputElement | null;
    return Boolean(field?.checked);
  });
}

export default function ProvidersPage() {
  const [providers, setProviders] = useState<ProviderProfile[]>([]);
  const [presets, setPresets] = useState<ProviderPreset[]>([]);
  const [history, setHistory] = useState<ProviderApplyHistory[]>([]);
  const [backups, setBackups] = useState<ProviderLiveBackup[]>([]);
  const [selectedProviderId, setSelectedProviderId] = useState("");
  const [preview, setPreview] = useState<ProviderPreview | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const selectedProvider = useMemo(
    () => providers.find((provider) => provider.id === selectedProviderId),
    [providers, selectedProviderId],
  );

  async function load() {
    setLoading(true);
    const [providersResponse, historyResponse] = await Promise.all([
      fetch("/api/providers", { cache: "no-store" }),
      fetch("/api/providers/history", { cache: "no-store" }),
    ]);
    const providersPayload = await providersResponse.json() as ProvidersPayload;
    const historyPayload = await historyResponse.json() as HistoryPayload;
    setProviders(providersPayload.providers);
    setPresets(providersPayload.presets);
    setHistory(historyPayload.history);
    setBackups(historyPayload.backups);
    setSelectedProviderId((current) => current || providersPayload.providers[0]?.id || "");
    setLoading(false);
  }

  useEffect(() => {
    void load().catch((error) => {
      setMessage(error instanceof Error ? error.message : String(error));
      setLoading(false);
    });
  }, []);

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      presetId: String(formData.get("presetId") || "") || undefined,
      id: String(formData.get("id") || "") || undefined,
      name: String(formData.get("name") || ""),
      category: String(formData.get("category") || "custom"),
      baseUrl: String(formData.get("baseUrl") || ""),
      apiKey: String(formData.get("apiKey") || ""),
      model: String(formData.get("model") || ""),
      apiFormat: String(formData.get("apiFormat") || "openai_responses"),
      runtimeTargets: parseTargets(form),
      notes: String(formData.get("notes") || ""),
    };
    const response = await fetch("/api/providers", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error(`创建供应商失败: ${response.status}`);
    }
    const provider = await response.json() as ProviderProfile;
    setSelectedProviderId(provider.id);
    setMessage(`已保存供应商 ${provider.name}`);
    form.reset();
    await load();
  }

  async function handlePreview() {
    if (!selectedProviderId) {
      return;
    }
    const response = await fetch("/api/providers/preview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ providerId: selectedProviderId }),
    });
    if (!response.ok) {
      throw new Error(`预览失败: ${response.status}`);
    }
    setPreview(await response.json() as ProviderPreview);
  }

  async function handleApply() {
    if (!selectedProviderId) {
      return;
    }
    const response = await fetch("/api/providers/apply", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ providerId: selectedProviderId, confirm: true }),
    });
    if (!response.ok) {
      throw new Error(`切换失败: ${response.status}`);
    }
    const result = await response.json() as ProviderApplyHistory;
    setMessage(`已切换供应商，历史记录 ${result.id}`);
    setPreview(null);
    await load();
  }

  async function handleRestore(backupId: string) {
    const response = await fetch("/api/providers/restore", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ backupId, confirm: true }),
    });
    if (!response.ok) {
      throw new Error(`恢复失败: ${response.status}`);
    }
    setMessage(`已恢复备份 ${backupId}`);
    await load();
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <div className="page-kicker">Provider Switch</div>
          <h1 className="page-title">供应商切换</h1>
          <p className="page-subtitle">统一管理 Codex、Claude Code、OpenClaw 的供应商配置。写回真实配置前会先生成预览，并保留可恢复备份。</p>
        </div>
      </div>

      {message ? <div className="card" style={{ marginBottom: "1rem" }}>{message}</div> : null}
      {loading ? <div className="card">正在加载供应商...</div> : null}

      <div className="grid" style={{ gridTemplateColumns: "minmax(320px, 420px) minmax(0, 1fr)", alignItems: "start" }}>
        <section className="card">
          <h2 style={{ marginTop: 0 }}>新增供应商</h2>
          <form onSubmit={(event) => void handleCreate(event).catch((error) => setMessage(error instanceof Error ? error.message : String(error)))} style={{ display: "grid", gap: "0.75rem" }}>
            <label>
              <span className="section-label">预设</span>
              <select name="presetId" style={{ width: "100%" }}>
                <option value="">自定义</option>
                {presets.map((preset) => (
                  <option key={preset.id} value={preset.id}>{preset.name}</option>
                ))}
              </select>
            </label>
            <input name="id" placeholder="provider id，例如 zhipu" />
            <input name="name" placeholder="名称" required />
            <input name="category" placeholder="分类" defaultValue="custom" />
            <input name="baseUrl" placeholder="Base URL" required />
            <input name="apiKey" placeholder="API Key" required type="password" />
            <input name="model" placeholder="默认模型" required />
            <select name="apiFormat" defaultValue="openai_responses">
              <option value="openai_responses">openai_responses</option>
              <option value="openai_chat">openai_chat</option>
              <option value="anthropic">anthropic</option>
            </select>
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              {runtimeOptions.map((runtime) => (
                <label key={runtime} style={{ display: "flex", gap: "0.35rem", alignItems: "center" }}>
                  <input name={`runtime-${runtime}`} type="checkbox" defaultChecked />
                  {runtime}
                </label>
              ))}
            </div>
            <textarea name="notes" placeholder="备注" rows={3} />
            <button className="nav-link active" type="submit" style={{ border: 0, cursor: "pointer" }}>保存供应商</button>
          </form>
        </section>

        <section style={{ display: "grid", gap: "1rem" }}>
          <div className="card">
            <h2 style={{ marginTop: 0 }}>供应商档案</h2>
            <div style={{ display: "grid", gap: "0.75rem" }}>
              {providers.map((provider) => (
                <button
                  key={provider.id}
                  onClick={() => {
                    setSelectedProviderId(provider.id);
                    setPreview(null);
                  }}
                  style={{
                    textAlign: "left",
                    border: selectedProviderId === provider.id ? "1px solid var(--accent-primary)" : "1px solid var(--border-primary)",
                    borderRadius: "0.5rem",
                    padding: "0.875rem",
                    background: "var(--bg-primary)",
                    color: "inherit",
                  }}
                  type="button"
                >
                  <strong>{provider.name}</strong>
                  <div style={{ color: "var(--text-secondary)", marginTop: "0.35rem" }}>{provider.baseUrl}</div>
                  <div style={{ color: "var(--text-muted)", marginTop: "0.35rem" }}>
                    {provider.model} · {provider.apiFormat} · key {provider.apiKeyPreview || "未设置"}
                  </div>
                </button>
              ))}
              {providers.length === 0 ? <div style={{ color: "var(--text-secondary)" }}>还没有供应商。</div> : null}
            </div>
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0 }}>预览与切换</h2>
            <p style={{ color: "var(--text-secondary)" }}>
              当前选择：{selectedProvider ? `${selectedProvider.name} (${selectedProvider.id})` : "无"}
            </p>
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <button onClick={() => void handlePreview().catch((error) => setMessage(error instanceof Error ? error.message : String(error)))} type="button">
                生成预览
              </button>
              <button
                disabled={!preview}
                onClick={() => void handleApply().catch((error) => setMessage(error instanceof Error ? error.message : String(error)))}
                type="button"
              >
                确认切换
              </button>
            </div>
            {preview ? (
              <div style={{ display: "grid", gap: "0.75rem", marginTop: "1rem" }}>
                {preview.changes.map((change) => (
                  <details key={`${change.runtimeId}-${change.configPath}`} open>
                    <summary>{change.runtimeId} · {change.changed ? "会修改" : "无变化"} · {change.configPath}</summary>
                    <pre style={{ overflow: "auto", maxHeight: 260, background: "var(--bg-primary)", padding: "0.75rem" }}>{change.afterText}</pre>
                  </details>
                ))}
              </div>
            ) : null}
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0 }}>切换历史</h2>
            <div style={{ display: "grid", gap: "0.75rem" }}>
              {history.slice(0, 8).map((item) => (
                <div key={item.id} style={{ borderBottom: "1px solid var(--border-primary)", paddingBottom: "0.75rem" }}>
                  <strong>{item.providerId}</strong> · {item.status} · {item.summary}
                  <div style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>{item.id}</div>
                </div>
              ))}
              {history.length === 0 ? <div style={{ color: "var(--text-secondary)" }}>还没有切换历史。</div> : null}
            </div>
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0 }}>备份</h2>
            <div style={{ display: "grid", gap: "0.75rem" }}>
              {backups.slice(0, 8).map((backup) => (
                <div key={backup.id} style={{ display: "grid", gap: "0.35rem", borderBottom: "1px solid var(--border-primary)", paddingBottom: "0.75rem" }}>
                  <strong>{backup.runtimeId}</strong>
                  <code style={{ whiteSpace: "pre-wrap", wordBreak: "break-all" }}>{backup.configPath}</code>
                  <button onClick={() => void handleRestore(backup.id).catch((error) => setMessage(error instanceof Error ? error.message : String(error)))} type="button">
                    恢复此备份
                  </button>
                </div>
              ))}
              {backups.length === 0 ? <div style={{ color: "var(--text-secondary)" }}>还没有备份。</div> : null}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
