import type { SessionSummary } from "@relay-hub/core";
import { mockSessions } from "@/lib/mock-data";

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

function truncateSessionId(sessionId: string): string {
  return truncateString(sessionId, 8) + "...";
}

function truncatePath(path: string, maxLength: number = 40): string {
  return truncateString(path, maxLength);
}

export default function SessionsPage() {
  return (
    <div className="container">
      <h1 style={{ marginBottom: "1.5rem", fontSize: "1.875rem", fontWeight: "600" }}>
        Sessions
      </h1>
      <div style={{ overflowX: "auto", background: "var(--bg-secondary)", borderRadius: "0.5rem", border: "1px solid var(--border-primary)" }}>
        <table className="table">
          <thead>
            <tr>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>Runtime</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>Session ID</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>Title</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>Working Dir</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>Project</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>Started</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>Last Active</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10, textAlign: "center" }}>Messages</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>Tags</th>
            </tr>
          </thead>
          <tbody>
            {mockSessions.map((session: SessionSummary) => (
              <tr key={session.sessionId}>
                <td>
                  <span className="badge" style={{
                    background: "rgba(59, 130, 246, 0.2)",
                    color: "var(--info)",
                  }}>
                    {session.sourceRuntime}
                  </span>
                </td>
                <td style={{ fontFamily: "monospace", fontSize: "0.875rem" }}>
                  {truncateSessionId(session.sessionId)}
                </td>
                <td style={{ fontWeight: "500" }}>{session.title}</td>
                <td style={{ fontFamily: "monospace", fontSize: "0.875rem", color: "var(--text-secondary)" }}>
                  {truncatePath(session.cwd)}
                </td>
                <td style={{ fontFamily: "monospace", fontSize: "0.875rem", color: "var(--text-secondary)" }}>
                  {truncatePath(session.projectPath)}
                </td>
                <td style={{ color: "var(--text-secondary)", whiteSpace: "nowrap" }}>
                  {formatDateTime(session.startedAt)}
                </td>
                <td style={{ color: "var(--text-secondary)", whiteSpace: "nowrap" }}>
                  {formatDateTime(session.lastActiveAt)}
                </td>
                <td style={{ textAlign: "center", fontFamily: "monospace" }}>
                  {session.messageCount}
                </td>
                <td>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.25rem" }}>
                    {session.tags.map((tag: string) => (
                      <span
                        key={tag}
                        className="badge"
                        style={{
                          background: "var(--bg-tertiary)",
                          color: "var(--text-secondary)",
                          fontSize: "0.75rem",
                          padding: "0.125rem 0.5rem",
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
