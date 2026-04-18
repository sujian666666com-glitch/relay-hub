"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useI18n } from "@/i18n/provider";
import { useMonitorStream } from "@/lib/useMonitorStream";
import { StatusBadge } from "@/components/status-badge";

interface MonitorEvent {
  id: number;
  runtime_id: string;
  kind: string;
  payload: {
    from?: string;
    to: string;
    pid?: number;
    cpu?: number;
    mem?: number;
    startedAt?: string;
  } | null;
  occurred_at: string;
}

interface RuntimeStatus {
  runtimeId: string;
  status: "running" | "idle" | "stopped" | "degraded";
  pid?: number;
  cpu?: number;
  mem?: number;
  startedAt?: string;
}

export function MonitorPageContent(): ReactNode {
  const { t, locale } = useI18n();
  const { events: sseEvents, connected, error } = useMonitorStream();

  const [historicalEvents, setHistoricalEvents] = useState<MonitorEvent[]>([]);
  const [runtimeStatuses, setRuntimeStatuses] = useState<Record<string, RuntimeStatus>>({});
  const [loading, setLoading] = useState(true);

  const formatDate = (date: Date | string): string =>
    new Date(date).toLocaleString(locale === "zh" ? "zh-CN" : "en-US");

  // Fetch historical events on mount
  useEffect(() => {
    async function fetchHistoricalEvents() {
      try {
        const response = await fetch("/api/monitor/events");
        if (response.ok) {
          const data = await response.json();
          setHistoricalEvents(data.events || []);

          // Initialize runtime statuses from latest events
          const latestStatuses: Record<string, RuntimeStatus> = {};
          const runtimeIds = ["claude", "codex", "openclaw", "hermes"];

          for (const runtimeId of runtimeIds) {
            const latestEvent = data.events?.find((e: MonitorEvent) => e.runtime_id === runtimeId);
            if (latestEvent?.payload) {
              latestStatuses[runtimeId] = {
                runtimeId,
                status: latestEvent.payload.to as any,
                pid: latestEvent.payload.pid,
                cpu: latestEvent.payload.cpu,
                mem: latestEvent.payload.mem,
                startedAt: latestEvent.payload.startedAt,
              };
            } else {
              latestStatuses[runtimeId] = {
                runtimeId,
                status: "idle",
              };
            }
          }

          setRuntimeStatuses(latestStatuses);
        }
      } catch (err) {
        console.error("Failed to fetch historical events:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchHistoricalEvents();
  }, []);

  // Update runtime statuses from SSE events
  useEffect(() => {
    for (const event of sseEvents) {
      if (event.type === "status_change" && event.runtimeId && event.status) {
        const runtimeId = String(event.runtimeId);
        const newStatus: RuntimeStatus = {
          runtimeId,
          status: event.status as any,
          pid: event.pid,
          cpu: event.cpu,
          mem: event.mem,
          startedAt: event.startedAt,
        };
        setRuntimeStatuses((prev) => ({
          ...prev,
          [runtimeId]: newStatus,
        }));
      }
    }
  }, [sseEvents]);

  // Combine historical and SSE events
  const allEvents = [
    ...historicalEvents.map((e) => ({
      timestamp: new Date(e.occurred_at),
      sourceRuntime: e.runtime_id,
      eventType: e.kind,
      summary: e.payload
        ? `${e.payload.from || "unknown"} → ${e.payload.to}`
        : "status change",
      sessionId: e.payload?.pid ? String(e.payload.pid) : undefined,
    })),
    ...sseEvents
      .filter((e) => e.type === "status_change")
      .map((e) => ({
        timestamp: new Date(e.timestamp),
        sourceRuntime: e.runtimeId,
        eventType: "status_change",
        summary: `${e.status}`,
        sessionId: e.pid ? String(e.pid) : undefined,
      })),
  ].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .slice(0, 50); // Keep only latest 50 events

  if (loading) {
    return (
      <div className="main-content">
        <h1 style={{ marginBottom: "2rem" }}>{t.pages.monitor.title}</h1>
        <div style={{ padding: "2rem", textAlign: "center", color: "var(--text-secondary)" }}>
          Loading...
        </div>
      </div>
    );
  }

  const runtimeIds = ["claude", "codex", "openclaw", "hermes"];

  return (
    <div className="main-content">
      <h1 style={{ marginBottom: "2rem" }}>
        {t.pages.monitor.title}
        <span style={{ marginLeft: "1rem", fontSize: "0.875rem" }}>
          {connected ? (
            <span style={{ color: "var(--success)" }}>● Connected</span>
          ) : error ? (
            <span style={{ color: "var(--error)" }}>● Reconnecting</span>
          ) : (
            <span style={{ color: "var(--warning)" }}>● Disconnected</span>
          )}
        </span>
      </h1>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ marginBottom: "1rem" }}>{t.pages.monitor.runtimeHealth}</h2>
        <div className="grid grid-4">
          {runtimeIds.map((runtimeId) => {
            const status = runtimeStatuses[runtimeId] || { runtimeId, status: "idle" as const };
            return (
              <div key={runtimeId} className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                  <h3 style={{ margin: 0 }}>{runtimeId}</h3>
                  <StatusBadge status={status.status} />
                </div>
                <div style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}>
                  <div style={{ marginBottom: "0.5rem" }}><strong>{t.common.status}:</strong> {status.status}</div>
                  {status.pid && <div style={{ marginBottom: "0.5rem" }}><strong>PID:</strong> {status.pid}</div>}
                  {status.cpu !== undefined && <div style={{ marginBottom: "0.5rem" }}><strong>CPU:</strong> {status.cpu.toFixed(1)}%</div>}
                  {status.mem !== undefined && <div style={{ marginBottom: "0.5rem" }}><strong>Memory:</strong> {status.mem.toFixed(1)}%</div>}
                  {status.startedAt && <div><strong>Started:</strong> {formatDate(status.startedAt)}</div>}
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
              {allEvents.map((event, index) => (
                <tr key={`${event.timestamp.toISOString()}-${event.sourceRuntime}-${index}`}>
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