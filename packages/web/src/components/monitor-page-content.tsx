"use client";

import type { ReactNode } from "react";
import { mockRuntimes, mockHealthResults, mockEvents } from "@/lib/mock-data";
import { StatusBadge } from "@/components/status-badge";
import { useI18n } from "@/i18n/provider";

export function MonitorPageContent(): ReactNode {
  const { t, locale } = useI18n();

  const formatDate = (date: Date): string => new Date(date).toLocaleString(locale === "zh" ? "zh-CN" : "en-US");

  return (
    <div className="main-content">
      <h1 style={{ marginBottom: "2rem" }}>{t.pages.monitor.title}</h1>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ marginBottom: "1rem" }}>{t.pages.monitor.runtimeHealth}</h2>
        <div className="grid grid-4">
          {mockRuntimes.map((runtime, index) => {
            const health = mockHealthResults[index];
            const uptime = health.details?.uptime as string | undefined;
            const responseTime = health.details?.responseTime as string | undefined;
            return (
              <div key={runtime.runtimeId} className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                  <h3 style={{ margin: 0 }}>{runtime.runtimeId}</h3>
                  <StatusBadge status={health.status} />
                </div>
                <div style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}>
                  <div style={{ marginBottom: "0.5rem" }}><strong>{t.common.status}:</strong> {runtime.status}</div>
                  <div style={{ marginBottom: "0.5rem" }}><strong>{t.common.version}:</strong> {runtime.version}</div>
                  <div style={{ marginBottom: "0.5rem" }}><strong>{t.common.lastActive}:</strong> {formatDate(runtime.lastActiveAt)}</div>
                  {uptime && <div style={{ marginBottom: "0.5rem" }}><strong>{t.common.uptime}:</strong> {uptime}</div>}
                  {responseTime && <div><strong>{t.common.responseTime}:</strong> {responseTime}</div>}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 style={{ marginBottom: "1rem" }}>{t.pages.monitor.recentEvents}</h2>
        <div className="card" style={{ padding: 0 }}>
          <table className="table">
            <thead>
              <tr>
                <th>{t.common.time}</th>
                <th>{t.common.runtime}</th>
                <th>{t.common.type}</th>
                <th>{t.common.summary}</th>
                <th>{t.common.session}</th>
              </tr>
            </thead>
            <tbody>
              {mockEvents.map((event) => (
                <tr key={`${event.timestamp.toISOString()}-${event.sourceRuntime}`}>
                  <td style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}>{formatDate(event.timestamp)}</td>
                  <td><span className="badge" style={{ background: "var(--bg-tertiary)" }}>{event.sourceRuntime}</span></td>
                  <td><span className="badge" style={{ background: "rgba(59, 130, 246, 0.2)", color: "var(--info)" }}>{event.eventType}</span></td>
                  <td>{event.summary}</td>
                  <td style={{ color: event.sessionId ? "var(--text-primary)" : "var(--text-muted)" }}>{event.sessionId || t.common.noSession}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
