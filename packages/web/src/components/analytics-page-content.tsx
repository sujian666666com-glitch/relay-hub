"use client";

import type { ReactNode } from "react";
import { mockAnalytics, mockSessions, mockArtifacts, mockRuntimes, mockRelayJobs } from "@/lib/mock-data";
import { useI18n } from "@/i18n/provider";

export function AnalyticsPageContent(): ReactNode {
  const { t } = useI18n();
  const activeRuntimes = mockRuntimes.filter((r) => r.status !== "stopped").length;
  const maxSessions = Math.max(...Object.values(mockAnalytics.runtimeBreakdown));

  return (
    <div className="main-content">
      <h1 style={{ marginBottom: "2rem" }}>{t.pages.analytics.title}</h1>

      <section style={{ marginBottom: "2rem" }}>
        <div className="grid grid-4">
          <div className="card">
            <h3 style={{ margin: "0 0 0.5rem 0", color: "var(--text-secondary)", fontSize: "0.875rem" }}>{t.common.totalSessions}</h3>
            <div style={{ fontSize: "2.5rem", fontWeight: "bold", color: "var(--accent-primary)" }}>{mockSessions.length}</div>
          </div>
          <div className="card">
            <h3 style={{ margin: "0 0 0.5rem 0", color: "var(--text-secondary)", fontSize: "0.875rem" }}>{t.common.totalArtifacts}</h3>
            <div style={{ fontSize: "2.5rem", fontWeight: "bold", color: "var(--accent-secondary)" }}>{mockArtifacts.length}</div>
          </div>
          <div className="card">
            <h3 style={{ margin: "0 0 0.5rem 0", color: "var(--text-secondary)", fontSize: "0.875rem" }}>{t.common.activeRuntimes}</h3>
            <div style={{ fontSize: "2.5rem", fontWeight: "bold", color: "var(--success)" }}>{activeRuntimes}</div>
          </div>
          <div className="card">
            <h3 style={{ margin: "0 0 0.5rem 0", color: "var(--text-secondary)", fontSize: "0.875rem" }}>{t.common.relayJobs}</h3>
            <div style={{ fontSize: "2.5rem", fontWeight: "bold", color: "var(--warning)" }}>{mockRelayJobs.length}</div>
          </div>
        </div>
      </section>

      <section>
        <h2 style={{ marginBottom: "1rem" }}>{t.common.runtimeBreakdown}</h2>
        <div className="card">
          {Object.entries(mockAnalytics.runtimeBreakdown).map(([runtime, count]) => {
            const percentage = maxSessions > 0 ? (count / maxSessions) * 100 : 0;
            return (
              <div key={runtime} style={{ marginBottom: "1rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                  <span style={{ fontWeight: 500 }}>{runtime}</span>
                  <span style={{ color: "var(--text-secondary)" }}>{count} {t.common.sessionsUnit}</span>
                </div>
                <div style={{ height: "8px", background: "var(--bg-tertiary)", borderRadius: "4px", overflow: "hidden" }}>
                  <div
                    style={{
                      height: "100%",
                      width: `${percentage}%`,
                      background: "var(--accent-primary)",
                      borderRadius: "4px",
                      transition: "width 0.3s ease",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
