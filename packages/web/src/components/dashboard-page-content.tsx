"use client";

import type { RuntimeSnapshot } from "@relay-hub/core";
import { StatusBadge } from "@/components/status-badge";
import { useI18n } from "@/i18n/provider";

export function DashboardPageContent({ runtimes }: { runtimes: RuntimeSnapshot[] }) {
  const { t, locale } = useI18n();

  return (
    <div className="container">
      <h1 style={{ marginBottom: "1.5rem", fontSize: "1.875rem", fontWeight: "bold" }}>
        {t.pages.dashboard.title}
      </h1>
      <div className="grid grid-2">
        {runtimes.map((runtime) => (
          <div key={runtime.runtimeId} className="card">
            <div style={{ marginBottom: "1rem" }}>
              <h2 style={{ fontSize: "1.25rem", fontWeight: "600", marginBottom: "0.5rem" }}>
                {runtime.runtimeId}
              </h2>
              <div style={{ marginBottom: "1rem" }}>
                <StatusBadge status={runtime.status} variant="runtime" />
              </div>
            </div>
            <div style={{ display: "grid", gap: "0.5rem", fontSize: "0.875rem" }}>
              <div>
                <span style={{ color: "var(--text-muted)" }}>{t.common.version}:</span>{" "}
                <span style={{ color: "var(--text-secondary)" }}>{runtime.version}</span>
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
                <span style={{ color: "var(--text-muted)" }}>{t.common.lastActive}:</span>{" "}
                <span style={{ color: "var(--text-secondary)" }}>
                  {runtime.lastActiveAt.getTime() > 0
                    ? runtime.lastActiveAt.toLocaleString(locale === "zh" ? "zh-CN" : "en-US")
                    : t.common.notDetected}
                </span>
              </div>
              <div>
                <span style={{ color: "var(--text-muted)" }}>{t.common.sourceAvailability}:</span>
                <div style={{ marginTop: "0.25rem", fontSize: "0.75rem" }}>
                  {Object.entries(runtime.sourceAvailability).map(([key, value]) => (
                    <div key={key} style={{ color: value ? "var(--success)" : "var(--text-muted)" }}>
                      {value ? "✓" : "✗"} {key}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
