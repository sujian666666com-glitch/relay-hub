"use client";

import type { ArtifactRef } from "@relay-hub/core";
import { useI18n } from "@/i18n/provider";

function truncateString(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return `${str.substring(0, maxLength)}...`;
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
    case "flow":
    case "command":
      return { bg: "rgba(59, 130, 246, 0.2)", color: "var(--info)" };
    case "task":
      return { bg: "rgba(245, 158, 11, 0.2)", color: "var(--warning)" };
    case "config":
      return { bg: "rgba(239, 68, 68, 0.2)", color: "var(--error)" };
    case "log":
      return { bg: "rgba(107, 114, 128, 0.2)", color: "var(--text-muted)" };
    case "agent":
      return { bg: "rgba(236, 72, 153, 0.2)", color: "#ec4899" };
    default:
      return { bg: "var(--bg-tertiary)", color: "var(--text-secondary)" };
  }
}

interface ArtifactsPageContentProps {
  artifacts: ArtifactRef[];
}

export function ArtifactsPageContent({ artifacts }: ArtifactsPageContentProps) {
  const { t, locale } = useI18n();
  const formatDateTime = (date: Date): string => new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);

  return (
    <div className="container">
      <h1 style={{ marginBottom: "1.5rem", fontSize: "1.875rem", fontWeight: "600" }}>{t.pages.artifacts.title}</h1>
      <div style={{ overflowX: "auto", background: "var(--bg-secondary)", borderRadius: "0.5rem", border: "1px solid var(--border-primary)" }}>
        <table className="table">
          <thead>
            <tr>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>{t.common.type}</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>{t.common.runtime}</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>{t.common.name}</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>{t.common.description}</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>{t.common.path}</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>{t.common.session}</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>{t.common.created}</th>
              <th style={{ position: "sticky", top: 0, zIndex: 10 }}>{t.common.lastUsed}</th>
            </tr>
          </thead>
          <tbody>
            {artifacts.map((artifact: ArtifactRef) => {
              const typeColor = getTypeColor(artifact.kind);
              return (
                <tr key={artifact.path}>
                  <td><span className="badge" style={{ background: typeColor.bg, color: typeColor.color }}>{artifact.kind}</span></td>
                  <td><span className="badge" style={{ background: "rgba(59, 130, 246, 0.2)", color: "var(--info)" }}>{artifact.sourceRuntime}</span></td>
                  <td style={{ fontWeight: "500" }}>{artifact.name}</td>
                  <td style={{ color: "var(--text-secondary)", maxWidth: "300px", overflow: "hidden", textOverflow: "ellipsis" }}>{artifact.description}</td>
                  <td style={{ fontFamily: "monospace", fontSize: "0.875rem", color: "var(--text-secondary)" }}>{truncatePath(artifact.path)}</td>
                  <td style={{ fontFamily: "monospace", fontSize: "0.875rem", color: "var(--text-secondary)" }}>{artifact.relatedSessionId ? `${truncateString(artifact.relatedSessionId, 8)}...` : t.common.noSession}</td>
                  <td style={{ color: "var(--text-secondary)", whiteSpace: "nowrap" }}>{formatDateTime(artifact.createdAt)}</td>
                  <td style={{ color: "var(--text-secondary)", whiteSpace: "nowrap" }}>{artifact.lastUsedAt ? formatDateTime(artifact.lastUsedAt) : t.common.noSession}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}