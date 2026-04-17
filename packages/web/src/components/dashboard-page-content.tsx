"use client";

import type { RuntimeSnapshot } from "@relay-hub/core";
import { StatusBadge } from "@/components/status-badge";
import { useI18n } from "@/i18n/provider";

function getVersionLabel(runtime: RuntimeSnapshot, t: ReturnType<typeof useI18n>["t"]) {
  if (!runtime.configSummary.installed) {
    return t.common.notDetected;
  }

  if (runtime.version === "unknown") {
    return t.common.versionFallback;
  }

  return runtime.version;
}

function getStatusHint(runtime: RuntimeSnapshot, t: ReturnType<typeof useI18n>["t"]) {
  if (!runtime.configSummary.installed) {
    return t.common.runtimeNotDetected;
  }

  if (runtime.status === "running") {
    return t.common.runtimeRunningHint;
  }

  if (runtime.status === "idle") {
    return t.common.runtimeIdleHint;
  }

  if (runtime.status === "degraded") {
    return t.common.runtimeDegradedHint;
  }

  return t.common.runtimeStoppedHint;
}

export function DashboardPageContent({ runtimes }: { runtimes: RuntimeSnapshot[] }) {
  const { t, locale } = useI18n();

  return (
    <div className="container">
      <h1 style={{ marginBottom: "1.5rem", fontSize: "1.875rem", fontWeight: "bold" }}>
        {t.pages.dashboard.title}
      </h1>
      <div className="grid grid-2">
        {runtimes.map((runtime) => {
          const installed = Boolean(runtime.configSummary.installed);
          const versionLabel = getVersionLabel(runtime, t);
          const statusHint = getStatusHint(runtime, t);

          return (
            <div key={runtime.runtimeId} className="card">
              <div style={{ marginBottom: "1rem" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "1rem",
                    marginBottom: "0.5rem",
                  }}
                >
                  <h2 style={{ fontSize: "1.25rem", fontWeight: "600" }}>{runtime.runtimeId}</h2>
                  <StatusBadge status={runtime.status} variant="runtime" />
                </div>
                <div style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>{statusHint}</div>
              </div>
              <div style={{ display: "grid", gap: "0.75rem", fontSize: "0.875rem" }}>
                <div>
                  <span style={{ color: "var(--text-muted)" }}>{t.common.version}:</span>{" "}
                  <span style={{ color: installed ? "var(--text-secondary)" : "var(--warning)" }}>{versionLabel}</span>
                </div>
                <div>
                  <span style={{ color: "var(--text-muted)" }}>{t.common.path}:</span>{" "}
                  <span style={{ color: installed ? "var(--text-secondary)" : "var(--warning)" }}>
                    {installed ? runtime.installPath : t.common.notDetected}
                  </span>
                </div>
                <div>
                  <span style={{ color: "var(--text-muted)" }}>{t.common.lastActive}:</span>{" "}
                  <span style={{ color: "var(--text-secondary)" }}>
                    {runtime.lastActiveAt.getTime() > 0
                      ? runtime.lastActiveAt.toLocaleString(locale === "zh" ? "zh-CN" : "en-US")
                      : t.common.notDetected}
                  </span>
                </div>
                <div>
                  <span style={{ color: "var(--text-muted)" }}>{t.common.capabilities}:</span>
                  <div style={{ marginTop: "0.25rem", display: "flex", flexWrap: "wrap", gap: "0.25rem" }}>
                    {runtime.capabilities.map((cap) => (
                      <span
                        key={cap}
                        style={{
                          background: "var(--bg-tertiary)",
                          padding: "0.125rem 0.5rem",
                          borderRadius: "0.25rem",
                          fontSize: "0.75rem",
                          color: "var(--text-secondary)",
                        }}
                      >
                        {cap}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <span style={{ color: "var(--text-muted)" }}>{t.common.sourceAvailability}:</span>
                  <div style={{ marginTop: "0.25rem", fontSize: "0.75rem", display: "grid", gap: "0.125rem" }}>
                    {Object.entries(runtime.sourceAvailability).map(([key, value]) => (
                      <div key={key} style={{ color: value ? "var(--success)" : "var(--text-muted)" }}>
                        {value ? "✓" : "✗"} {key}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
