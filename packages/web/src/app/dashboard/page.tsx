import { getRuntimeSnapshots } from "@/lib/runtimes";
import { StatusBadge } from "@/components/status-badge";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const runtimes = await getRuntimeSnapshots();

  return (
    <div className="container">
      <h1 style={{ marginBottom: "1.5rem", fontSize: "1.875rem", fontWeight: "bold" }}>
        Dashboard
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
                <span style={{ color: "var(--text-muted)" }}>Version:</span>{" "}
                <span style={{ color: "var(--text-secondary)" }}>{runtime.version}</span>
              </div>
              <div>
                <span style={{ color: "var(--text-muted)" }}>Capabilities:</span>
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
                <span style={{ color: "var(--text-muted)" }}>Last Active:</span>{" "}
                <span style={{ color: "var(--text-secondary)" }}>
                  {runtime.lastActiveAt.getTime() > 0 ? runtime.lastActiveAt.toLocaleString() : "未检测到活动记录"}
                </span>
              </div>
              <div>
                <span style={{ color: "var(--text-muted)" }}>Source Availability:</span>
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
