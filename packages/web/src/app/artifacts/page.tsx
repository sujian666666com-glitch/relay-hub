import type { ArtifactRef } from "@relay-hub/core";
import { mockArtifacts } from "@/lib/mock-data";

function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function truncateString(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength) + "...";
}

function truncatePath(path: string, maxLength: number = 50): string {
  return truncateString(path, maxLength);
}

function getTypeColor(type: string): { bg: string; color: string } {
  const typeLower = type.toLowerCase();
  switch (typeLower) {
    case "skill":
      return { bg: "rgba(139, 92, 246, 0.2)", color: "var(--accent-secondary)" };
    case "prompt":
      return { bg: "rgba(16, 185, 129, 0.2)", color: "var(--success)" };
    case "file":
      return { bg: "rgba(59, 130, 246, 0.2)", color: "var(--info)" };
    case "task":
      return { bg: "rgba(245, 158, 11, 0.2)", color: "var(--warning)" };
    case "config":
      return { bg: "rgba(239, 68, 68, 0.2)", color: "var(--error)" };
    case "log":
      return { bg: "rgba(107, 114, 128, 0.2)", color: "var(--text-muted)" };
    case "output":
      return { bg: "rgba(59, 130, 246, 0.2)", color: "var(--info)" };
    default:
      return { bg: "var(--bg-tertiary)", color: "var(--text-secondary)" };
  }
}

export default function ArtifactsPage() {
  return (
    <div className="container">
      <h1 style={{ marginBottom: "1.5rem", fontSize: "1.875rem", fontWeight: "600" }}>
        Artifacts
      </h1>
      <div style={{ overflowX: "auto", background: "var(--bg-secondary)", borderRadius: "0.5rem", border: "1px solid var(--border-primary)" }}>
        <table className="table">
          <thead>
            <tr>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>Type</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>Runtime</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>Name</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>Description</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>Path</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>Session</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>Created</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>Last Used</th>
            </tr>
          </thead>
          <tbody>
            {mockArtifacts.map((artifact: ArtifactRef) => {
              const typeColor = getTypeColor(artifact.type);
              return (
                <tr key={artifact.path}>
                  <td>
                    <span className="badge" style={{
                      background: typeColor.bg,
                      color: typeColor.color,
                    }}>
                      {artifact.type}
                    </span>
                  </td>
                  <td>
                    <span className="badge" style={{
                      background: "rgba(59, 130, 246, 0.2)",
                      color: "var(--info)",
                    }}>
                      {artifact.sourceRuntime}
                    </span>
                  </td>
                  <td style={{ fontWeight: "500" }}>{artifact.name}</td>
                  <td style={{ color: "var(--text-secondary)", maxWidth: "300px", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {artifact.description}
                  </td>
                  <td style={{ fontFamily: "monospace", fontSize: "0.875rem", color: "var(--text-secondary)" }}>
                    {truncatePath(artifact.path)}
                  </td>
                  <td style={{ fontFamily: "monospace", fontSize: "0.875rem", color: "var(--text-secondary)" }}>
                    {artifact.relatedSessionId ? truncateString(artifact.relatedSessionId, 8) + "..." : "—"}
                  </td>
                  <td style={{ color: "var(--text-secondary)", whiteSpace: "nowrap" }}>
                    {formatDateTime(artifact.createdAt)}
                  </td>
                  <td style={{ color: "var(--text-secondary)", whiteSpace: "nowrap" }}>
                    {artifact.lastUsedAt ? formatDateTime(artifact.lastUsedAt) : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
