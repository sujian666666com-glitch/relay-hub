"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import type { UsageMetric, UsageReadModel, UsageSnapshot } from "@relay-hub/core";
import { mockAnalytics, mockSessions, mockArtifacts, mockRuntimes, mockRelayJobs } from "@/lib/mock-data";
import { useI18n } from "@/i18n/provider";

const METRIC_PRIORITY = [
  "credit_balance",
  "available_balance",
  "remaining_credits",
  "spend_limit",
  "usage_daily",
  "usage_monthly",
  "monthly_spend",
  "daily_spend",
  "plan_percent_used",
  "rate_limit_primary",
  "rate_limit_secondary",
  "rpm",
  "tpm",
  "requests",
  "tokens_total",
];

function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat("zh-CN", {
    maximumFractionDigits: value >= 100 ? 0 : 2,
    notation: Math.abs(value) >= 10000 ? "compact" : "standard",
  }).format(value);
}

function formatMetricValue(value: number | undefined, unit: string): string {
  if (value === undefined) {
    return "-";
  }
  if (unit.toUpperCase() === "USD") {
    return `$${value.toFixed(value >= 100 ? 0 : 2)}`;
  }
  if (unit === "%") {
    return `${value.toFixed(1)}%`;
  }
  return `${formatCompactNumber(value)}${unit ? ` ${unit}` : ""}`;
}

function formatMetricLabel(key: string): string {
  return key
    .replace(/^model_/, "model ")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (value) => value.toUpperCase());
}

function formatWindow(window: string): string {
  if (!window) {
    return "当前窗口";
  }
  const labels: Record<string, string> = {
    "1m": "1 分钟",
    "1h": "1 小时",
    "1d": "今日",
    "7d": "7 天",
    month: "本月",
    "rolling-5h": "5 小时滚动",
  };
  return labels[window] ?? window;
}

function formatDate(value: string | undefined): string {
  if (!value) {
    return "-";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function statusLabel(status: UsageSnapshot["status"] | UsageReadModel["source"]["status"]): string {
  const labels: Record<string, string> = {
    ok: "正常",
    near_limit: "接近上限",
    limited: "已限流",
    auth_required: "需认证",
    unsupported: "不支持",
    error: "错误",
    unknown: "未知",
    connected: "已连接",
    degraded: "降级",
    unavailable: "不可用",
  };
  return labels[status] ?? status;
}

function sortedMetrics(snapshot: UsageSnapshot): Array<[string, UsageMetric]> {
  return Object.entries(snapshot.metrics)
    .sort(([left], [right]) => {
      const leftPriority = METRIC_PRIORITY.indexOf(left);
      const rightPriority = METRIC_PRIORITY.indexOf(right);
      if (leftPriority !== -1 || rightPriority !== -1) {
        return (leftPriority === -1 ? 999 : leftPriority) - (rightPriority === -1 ? 999 : rightPriority);
      }
      return left.localeCompare(right);
    })
    .slice(0, 4);
}

function metricPercent(metric: UsageMetric): number | undefined {
  if (metric.percentUsed !== undefined) {
    return metric.percentUsed;
  }
  if (metric.percentRemaining !== undefined) {
    return 100 - metric.percentRemaining;
  }
  return undefined;
}

function ProviderUsageCard({ snapshot }: { snapshot: UsageSnapshot }) {
  const metrics = sortedMetrics(snapshot);
  const diagnostics = Object.entries(snapshot.diagnostics).slice(0, 2);
  const resets = Object.entries(snapshot.resets).slice(0, 2);

  return (
    <article className={`usage-card usage-card-${snapshot.status}`}>
      <div className="usage-card-header">
        <div>
          <div className="usage-provider">{snapshot.providerId}</div>
          <div className="usage-account">{snapshot.accountId}</div>
        </div>
        <span className={`usage-status usage-status-${snapshot.status}`}>{statusLabel(snapshot.status)}</span>
      </div>

      {snapshot.message ? <p className="usage-message">{snapshot.message}</p> : null}

      <div className="usage-metric-list">
        {metrics.length > 0 ? (
          metrics.map(([key, metric]) => {
            const percent = metricPercent(metric);
            return (
              <div className="usage-metric-row" key={key}>
                <div className="usage-metric-copy">
                  <span>{formatMetricLabel(key)}</span>
                  <strong>
                    {metric.used !== undefined
                      ? formatMetricValue(metric.used, metric.unit)
                      : formatMetricValue(metric.remaining ?? metric.limit, metric.unit)}
                  </strong>
                </div>
                <div className="usage-metric-meta">
                  <span>{formatWindow(metric.window)}</span>
                  {metric.limit !== undefined ? <span>上限 {formatMetricValue(metric.limit, metric.unit)}</span> : null}
                </div>
                {percent !== undefined ? (
                  <div className="usage-meter" aria-label={`${formatMetricLabel(key)} ${percent.toFixed(1)}%`}>
                    <div style={{ width: `${percent}%` }} />
                  </div>
                ) : null}
              </div>
            );
          })
        ) : (
          <div className="usage-empty-line">OpenUsage 当前没有返回可展示指标。</div>
        )}
      </div>

      <div className="usage-foot">
        <span>采集 {formatDate(snapshot.capturedAt)}</span>
        {resets.map(([key, value]) => (
          <span key={key}>{formatMetricLabel(key)} reset {formatDate(value)}</span>
        ))}
      </div>

      {diagnostics.length > 0 ? (
        <div className="usage-diagnostics">
          {diagnostics.map(([key, value]) => (
            <span key={key}>{formatMetricLabel(key)}: {value}</span>
          ))}
        </div>
      ) : null}
    </article>
  );
}

export function AnalyticsPageContent(): ReactNode {
  const { t } = useI18n();
  const [range, setRange] = useState<"1d" | "7d" | "30d">("7d");
  const [usage, setUsage] = useState<UsageReadModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const activeRuntimes = mockRuntimes.filter((r) => r.status !== "stopped").length;
  const maxSessions = Math.max(...Object.values(mockAnalytics.runtimeBreakdown));
  const usageCards = useMemo(() => usage?.snapshots ?? [], [usage]);

  useEffect(() => {
    let cancelled = false;

    async function loadUsage() {
      setLoading(true);
      setLoadError(null);
      try {
        const response = await fetch(`/api/usage?range=${range}`, { cache: "no-store" });
        if (!response.ok) {
          throw new Error(`GET /api/usage failed: ${response.status}`);
        }
        const data = await response.json() as UsageReadModel;
        if (!cancelled) {
          setUsage(data);
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(error instanceof Error ? error.message : String(error));
          setUsage(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadUsage();

    return () => {
      cancelled = true;
    };
  }, [range]);

  return (
    <div className="main-content">
      <div className="page-header">
        <div>
          <div className="page-kicker">Usage Intelligence</div>
          <h1 className="page-title">{t.pages.analytics.title}</h1>
          <p className="page-subtitle">从 OpenUsage 读取本机 agent/provider 的额度、用量、限流窗口和 reset 状态；该链路独立于 swclaw。</p>
        </div>
        <div className="usage-range-control" aria-label="用量时间窗口">
          {(["1d", "7d", "30d"] as const).map((item) => (
            <button
              className={range === item ? "usage-range-active" : ""}
              key={item}
              onClick={() => setRange(item)}
              type="button"
            >
              {item === "1d" ? "24h" : item}
            </button>
          ))}
        </div>
      </div>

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

      <section className="usage-section">
        <div className="section-title-row">
          <div>
            <h2>额度与用量</h2>
            <p>数据源：OpenUsage daemon read-model。Relay Hub 只读快照，不保存 API key。</p>
          </div>
          {usage ? (
            <span className={`usage-source-status usage-source-${usage.source.status}`}>
              {statusLabel(usage.source.status)}
            </span>
          ) : null}
        </div>

        <div className="usage-source-panel">
          <div>
            <span className="usage-source-label">Provider</span>
            <strong>{usage?.summary.providers.length ?? 0}</strong>
          </div>
          <div>
            <span className="usage-source-label">Snapshots</span>
            <strong>{usage?.summary.totalSnapshots ?? 0}</strong>
          </div>
          <div>
            <span className="usage-source-label">Limited</span>
            <strong>{usage?.summary.limitedSnapshots ?? 0}</strong>
          </div>
          <div>
            <span className="usage-source-label">Socket</span>
            <code>{usage?.source.socketPath ?? "checking"}</code>
          </div>
        </div>

        {loading ? <div className="usage-placeholder">正在读取 OpenUsage 快照...</div> : null}
        {loadError ? <div className="usage-placeholder usage-placeholder-error">读取失败：{loadError}</div> : null}
        {!loading && !loadError && usage?.source.status === "unavailable" ? (
          <div className="usage-placeholder usage-placeholder-error">
            OpenUsage daemon 不可用：{usage.source.message ?? "未连接到 telemetry socket"}
          </div>
        ) : null}
        {!loading && !loadError && usage?.source.status !== "unavailable" && usageCards.length === 0 ? (
          <div className="usage-placeholder">OpenUsage 已连接，但当前没有发现可展示的额度快照。</div>
        ) : null}

        <div className="usage-card-grid">
          {usageCards.map((snapshot) => (
            <ProviderUsageCard key={snapshot.snapshotId} snapshot={snapshot} />
          ))}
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
