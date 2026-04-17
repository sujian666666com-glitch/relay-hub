"use client";

import type { ReactNode } from "react";
import { mockRelayJobs } from "@/lib/mock-data";
import { StatusBadge } from "@/components/status-badge";
import { useI18n } from "@/i18n/provider";

export function RelayPageContent(): ReactNode {
  const { t, locale } = useI18n();
  const formatDate = (date: Date): string => new Date(date).toLocaleString(locale === "zh" ? "zh-CN" : "en-US");

  return (
    <div className="main-content">
      <h1 style={{ marginBottom: "2rem" }}>{t.pages.relay.title}</h1>
      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(500px, 1fr))" }}>
        {mockRelayJobs.map((job) => (
          <div key={job.jobId} className="card">
            <div style={{ marginBottom: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "0.5rem" }}>
                <h3 style={{ margin: 0 }}>{job.jobId.slice(0, 8)}...</h3>
                <StatusBadge status={job.status} variant="relay" />
              </div>
              <p style={{ color: "var(--text-secondary)", margin: "0.5rem 0" }}>{job.goal}</p>
            </div>
            <div style={{ fontSize: "0.875rem", color: "var(--text-secondary)", marginBottom: "1rem" }}>
              <div style={{ marginBottom: "0.25rem" }}><strong>{t.common.created}:</strong> {formatDate(job.createdAt)}</div>
              <div><strong>{t.common.updated}:</strong> {formatDate(job.updatedAt)}</div>
            </div>
            <div style={{ marginBottom: "1rem" }}>
              <h4 style={{ fontSize: "0.875rem", marginBottom: "0.5rem", color: "var(--text-secondary)" }}>
                {t.common.steps} ({job.steps.length})
              </h4>
              {job.steps.map((step) => (
                <div key={step.stepId} style={{ padding: "0.5rem 0.75rem", marginBottom: "0.5rem", background: "var(--bg-tertiary)", borderRadius: "0.375rem", fontSize: "0.875rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.25rem" }}>
                    <span><strong>{step.fromRuntime}</strong> → <strong>{step.toRuntime}</strong></span>
                    <StatusBadge status={step.status} variant="relay" />
                  </div>
                  <div style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>{step.expectedOutput}</div>
                </div>
              ))}
            </div>
            <div style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}><strong>{t.common.artifacts}:</strong> {job.artifacts.length}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
