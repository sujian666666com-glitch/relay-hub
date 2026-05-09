"use client";

import type { RuntimeSnapshot } from "@relay-hub/core";
import { CartoonCanvas } from "@/components/CartoonCanvas";
import { StatusBadge } from "@/components/status-badge";
import { useI18n } from "@/i18n/provider";

function getVersionLabel(runtime: RuntimeSnapshot, t: ReturnType<typeof useI18n>["t"]) {
  if (!runtime.configSummary.installed) {
    return t.common.notDetected;
  }

  if (runtime.version === "unknown") {
    return t.common.versionFallback;
  }

  return runtime.version;
}

function getStatusHint(runtime: RuntimeSnapshot, t: ReturnType<typeof useI18n>["t"]) {
  if (!runtime.configSummary.installed) {
    return t.common.runtimeNotDetected;
  }

  if (runtime.status === "running") {
    return t.common.runtimeRunningHint;
  }

  if (runtime.status === "idle") {
    return t.common.runtimeIdleHint;
  }

  if (runtime.status === "degraded") {
    return t.common.runtimeDegradedHint;
  }

  return t.common.runtimeStoppedHint;
}

export function DashboardPageContent({ runtimes }: { runtimes: RuntimeSnapshot[] }) {
  const { t, locale } = useI18n();
  const runningCount = runtimes.filter((runtime) => runtime.status === "running").length;
  const installedCount = runtimes.filter((runtime) => runtime.configSummary.installed).length;
  const degradedCount = runtimes.filter((runtime) => runtime.status === "degraded").length;
  const sourceCount = runtimes.reduce(
    (total, runtime) =>
      total + Object.values(runtime.sourceAvailability).filter(Boolean).length,
    0,
  );

  return (
    <div className="container">
      <section className="dashboard-hero">
        <CartoonCanvas className="dashboard-hero-cartoon" />
        <div className="dashboard-hero-content">
          <div className="page-kicker">{t.appName}</div>
          <h1 className="page-title">{t.pages.dashboard.title}</h1>
          <div className="metric-grid">
            <div className="metric-card">
              <div className="metric-label">{t.status.running}</div>
              <div className="metric-value">{runningCount}</div>
              <div className="metric-note">{t.common.runtime}</div>
            </div>
            <div className="metric-card">
              <div className="metric-label">{t.common.notDetected}</div>
              <div className="metric-value">{runtimes.length - installedCount}</div>
              <div className="metric-note">{installedCount}/{runtimes.length}</div>
            </div>
            <div className="metric-card">
              <div className="metric-label">{t.common.sourceAvailability}</div>
              <div className="metric-value">{sourceCount}</div>
              <div className="metric-note">{t.common.capabilities}</div>
            </div>
            <div className="metric-card">
              <div className="metric-label">{t.status.degraded}</div>
              <div className="metric-value">{degradedCount}</div>
              <div className="metric-note">{t.common.status}</div>
            </div>
          </div>
        </div>
      </section>

      <div className="runtime-grid">
        {runtimes.map((runtime) => {
          const installed = Boolean(runtime.configSummary.installed);
          const versionLabel = getVersionLabel(runtime, t);
          const statusHint = getStatusHint(runtime, t);

          return (
            <article key={runtime.runtimeId} className={`runtime-card runtime-card-${runtime.status}`}>
              <div className="runtime-card-header">
                <div className="runtime-title-group">
                  <div className="runtime-mark" aria-hidden="true">
                    {runtime.runtimeId.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="runtime-name">{runtime.runtimeId}</h2>
                    <div className="runtime-hint">{statusHint}</div>
                  </div>
                </div>
                <StatusBadge status={runtime.status} variant="runtime" />
              </div>

              <div className="runtime-meta-grid">
                <div className="runtime-meta">
                  <span className="runtime-meta-label">{t.common.version}</span>
                  <span className={`runtime-meta-value ${installed ? "" : "warning"}`}>
                    {versionLabel}
                  </span>
                </div>
                <div className="runtime-meta">
                  <span className="runtime-meta-label">{t.common.path}</span>
                  <span
                    className={`runtime-meta-value runtime-path ${installed ? "" : "warning"}`}
                    title={installed ? runtime.installPath : t.common.notDetected}
                  >
                    {installed ? runtime.installPath : t.common.notDetected}
                  </span>
                </div>
                <div className="runtime-meta">
                  <span className="runtime-meta-label">{t.common.lastActive}</span>
                  <span className="runtime-meta-value">
                    {runtime.lastActiveAt.getTime() > 0
                      ? runtime.lastActiveAt.toLocaleString(locale === "zh" ? "zh-CN" : "en-US")
                      : t.common.notDetected}
                  </span>
                </div>
              </div>

              <div style={{ marginTop: "1rem" }}>
                <div className="section-label">{t.common.capabilities}</div>
                <div className="runtime-capabilities">
                  {runtime.capabilities.length > 0 ? (
                    runtime.capabilities.map((cap) => (
                      <span key={cap} className="capability-chip">
                        {cap}
                      </span>
                    ))
                  ) : (
                    <span className="capability-chip">{t.common.none}</span>
                  )}
                </div>
              </div>

              <div style={{ marginTop: "1rem" }}>
                <div className="section-label">{t.common.sourceAvailability}</div>
                <div className="source-grid">
                  {Object.entries(runtime.sourceAvailability).map(([key, value]) => (
                    <span key={key} className={`source-chip ${value ? "source-chip-on" : "source-chip-off"}`}>
                      <span className="source-dot" aria-hidden="true" />
                      {key}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
