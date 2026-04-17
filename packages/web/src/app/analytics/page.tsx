import type { ReactNode } from "react";
import { mockAnalytics, mockSessions, mockArtifacts, mockRuntimes, mockRelayJobs } from "@/lib/mock-data";

export default function AnalyticsPage(): ReactNode {
  const activeRuntimes = mockRuntimes.filter((r) => r.status !== "stopped").length;

  const maxSessions = Math.max(...Object.values(mockAnalytics.runtimeBreakdown));

  return (
    <div className="main-content">
      <h1 style={{ marginBottom: "2rem" }}>Analytics</h1>

      <section style={{ marginBottom: "2rem" }}>
        <div className="grid grid-4">
          <div className="card">
            <h3 style={{ margin: "0 0 0.5rem 0", color: "var(--text-secondary)", fontSize: "0.875rem" }}>
              Total Sessions
            </h3>
            <div style={{ fontSize: "2.5rem", fontWeight: "bold", color: "var(--accent-primary)" }}>
              {mockSessions.length}
            </div>
          </div>

          <div className="card">
            <h3 style={{ margin: "0 0 0.5rem 0", color: "var(--text-secondary)", fontSize: "0.875rem" }}>
              Total Artifacts
            </h3>
            <div style={{ fontSize: "2.5rem", fontWeight: "bold", color: "var(--accent-secondary)" }}>
              {mockArtifacts.length}
            </div>
          </div>

          <div className="card">
            <h3 style={{ margin: "0 0 0.5rem 0", color: "var(--text-secondary)", fontSize: "0.875rem" }}>
              Active Runtimes
            </h3>
            <div style={{ fontSize: "2.5rem", fontWeight: "bold", color: "var(--success)" }}>
              {activeRuntimes}
            </div>
          </div>

          <div className="card">
            <h3 style={{ margin: "0 0 0.5rem 0", color: "var(--text-secondary)", fontSize: "0.875rem" }}>
              Relay Jobs
            </h3>
            <div style={{ fontSize: "2.5rem", fontWeight: "bold", color: "var(--warning)" }}>
              {mockRelayJobs.length}
            </div>
          </div>
        </div>
      </section>

      <section>
        <h2 style={{ marginBottom: "1rem" }}>Runtime Breakdown</h2>
        <div className="card">
          {Object.entries(mockAnalytics.runtimeBreakdown).map(([runtime, count]) => {
            const percentage = maxSessions > 0 ? (count / maxSessions) * 100 : 0;
            return (
              <div key={runtime} style={{ marginBottom: "1rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                  <span style={{ fontWeight: 500 }}>{runtime}</span>
                  <span style={{ color: "var(--text-secondary)" }}>{count} sessions</span>
                </div>
                <div
                  style={{
                    height: "8px",
                    background: "var(--bg-tertiary)",
                    borderRadius: "4px",
                    overflow: "hidden",
                  }}
                >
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
