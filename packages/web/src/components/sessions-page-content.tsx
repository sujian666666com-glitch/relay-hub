"use client";

import type { SessionSummary } from "@relay-hub/core";
import { useI18n } from "@/i18n/provider";

function truncateString(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return `${str.substring(0, maxLength)}...`;
}

function truncateSessionId(sessionId: string): string {
  return `${truncateString(sessionId, 8)}...`;
}

function truncatePath(path: string, maxLength: number = 40): string {
  return truncateString(path, maxLength);
}

export function SessionsPageContent({ sessions }: { sessions: SessionSummary[] }) {
  const { t, locale } = useI18n();

  const formatDateTime = (date: Date): string => {
    return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  return (
    <div className="container">
      <h1 style={{ marginBottom: "1.5rem", fontSize: "1.875rem", fontWeight: "600" }}>
        {t.pages.sessions.title}
      </h1>
      <div style={{ overflowX: "auto", background: "var(--bg-secondary)", borderRadius: "0.5rem", border: "1px solid var(--border-primary)" }}>
        <table className="table">
          <thead>
            <tr>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>{t.common.runtime}</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>{t.common.sessionId}</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>{t.common.title}</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>{t.common.workingDir}</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>{t.common.project}</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>{t.common.started}</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>{t.common.lastActive}</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10, textAlign: "center" }}>{t.common.messages}</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>{t.common.tags}</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => (
              <tr key={session.sessionId}>
                <td>
                  <span className="badge" style={{ background: "rgba(59, 130, 246, 0.2)", color: "var(--info)" }}>
                    {session.sourceRuntime}
                  </span>
                </td>
                <td style={{ fontFamily: "monospace", fontSize: "0.875rem" }}>{truncateSessionId(session.sessionId)}</td>
                <td style={{ fontWeight: "500" }}>{session.title}</td>
                <td style={{ fontFamily: "monospace", fontSize: "0.875rem", color: "var(--text-secondary)" }}>
                  {truncatePath(session.cwd)}
                </td>
                <td style={{ fontFamily: "monospace", fontSize: "0.875rem", color: "var(--text-secondary)" }}>
                  {truncatePath(session.projectPath)}
                </td>
                <td style={{ color: "var(--text-secondary)", whiteSpace: "nowrap" }}>{formatDateTime(session.startedAt)}</td>
                <td style={{ color: "var(--text-secondary)", whiteSpace: "nowrap" }}>{formatDateTime(session.lastActiveAt)}</td>
                <td style={{ textAlign: "center", fontFamily: "monospace" }}>{session.messageCount}</td>
                <td>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.25rem" }}>
                    {session.tags.map((tag) => (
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
