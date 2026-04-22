"use client";

import { useI18n } from "@/i18n/provider";
import {
  formatOptionalDateTime,
  type RelayJobDetailItem,
  type RelayJobSummaryListItem,
} from "@/lib/api-models";
import { StatusBadge } from "@/components/status-badge";

interface RelayPageContentProps {
  jobs: RelayJobSummaryListItem[];
  selectedJobId?: string;
  detail?: RelayJobDetailItem;
  loadingDetail: boolean;
  detailError?: string | null;
  onSelectJob: (jobId: string) => void;
}

function PacketField({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ marginBottom: "0.75rem" }}>
      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "0.25rem", textTransform: "uppercase", letterSpacing: "0.04em" }}>
        {label}
      </div>
      <div style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{value}</div>
    </div>
  );
}

export function RelayPageContent({
  jobs,
  selectedJobId,
  detail,
  loadingDetail,
  detailError,
  onSelectJob,
}: RelayPageContentProps) {
  const { t, locale } = useI18n();
  const selectedSummary = jobs.find((job) => job.jobId === selectedJobId);

  return (
    <div className="container">
      <h1 style={{ marginBottom: "1.5rem", fontSize: "1.875rem", fontWeight: 600 }}>{t.pages.relay.title}</h1>
      <div
        className="grid"
        style={{
          gridTemplateColumns: "minmax(280px, 360px) minmax(0, 1fr)",
          alignItems: "start",
        }}
      >
        <aside className="card" style={{ padding: "1rem" }}>
          <div style={{ display: "grid", gap: "0.75rem" }}>
            {jobs.map((job) => {
              const active = job.jobId === selectedJobId;
              return (
                <button
                  key={job.jobId}
                  type="button"
                  onClick={() => onSelectJob(job.jobId)}
                  style={{
                    textAlign: "left",
                    border: active ? "1px solid var(--accent-primary)" : "1px solid var(--border-primary)",
                    background: active ? "rgba(59, 130, 246, 0.12)" : "var(--bg-primary)",
                    borderRadius: "0.5rem",
                    padding: "0.875rem",
                    cursor: "pointer",
                    color: "inherit",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem", marginBottom: "0.5rem", alignItems: "start" }}>
                    <strong style={{ wordBreak: "break-word" }}>{job.goal}</strong>
                    <StatusBadge status={job.status} variant="relay" />
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", display: "grid", gap: "0.25rem" }}>
                    <div><strong>{t.common.jobId}:</strong> {job.jobId}</div>
                    <div><strong>{t.common.currentStep}:</strong> {job.currentStepId ?? t.common.none}</div>
                    <div><strong>{t.common.completedSteps}:</strong> {job.completedSteps}/{job.totalSteps}</div>
                    <div><strong>{t.common.updated}:</strong> {formatOptionalDateTime(job.updatedAt, locale, t.common.noSession)}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        <section style={{ display: "grid", gap: "1rem" }}>
          {!selectedSummary ? (
            <div className="card" style={{ color: "var(--text-secondary)" }}>
              {t.pages.relay.selectPrompt}
            </div>
          ) : loadingDetail ? (
            <div className="card" style={{ color: "var(--text-secondary)" }}>
              {t.pages.relay.loading}
            </div>
          ) : detailError ? (
            <div className="card" style={{ color: "var(--error)" }}>
              {t.pages.relay.detailError}: {detailError}
            </div>
          ) : detail ? (
            <>
              <div className="card">
                <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "start", marginBottom: "1rem" }}>
                  <div>
                    <div style={{ fontSize: "0.875rem", color: "var(--text-secondary)", marginBottom: "0.25rem" }}>{t.common.goal}</div>
                    <h2 style={{ margin: 0, fontSize: "1.5rem" }}>{detail.job.goal}</h2>
                  </div>
                  <StatusBadge status={detail.job.status} variant="relay" />
                </div>
                <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
                  <div>
                    <div style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginBottom: "0.25rem" }}>{t.common.jobId}</div>
                    <div style={{ fontFamily: "monospace", wordBreak: "break-all" }}>{detail.job.jobId}</div>
                  </div>
                  <div>
                    <div style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginBottom: "0.25rem" }}>{t.common.currentStep}</div>
                    <div style={{ fontFamily: "monospace" }}>{selectedSummary.currentStepId ?? t.common.none}</div>
                  </div>
                  <div>
                    <div style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginBottom: "0.25rem" }}>{t.common.created}</div>
                    <div>{formatOptionalDateTime(detail.job.createdAt, locale, t.common.noSession)}</div>
                  </div>
                  <div>
                    <div style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginBottom: "0.25rem" }}>{t.common.updated}</div>
                    <div>{formatOptionalDateTime(detail.job.updatedAt, locale, t.common.noSession)}</div>
                  </div>
                </div>
              </div>

              <div className="card">
                <h3 style={{ marginBottom: "1rem" }}>{t.common.timeline}</h3>
                <div style={{ display: "grid", gap: "0.75rem" }}>
                  {detail.job.timeline.map((event, index) => (
                    <div
                      key={`${event.eventType}-${event.stepId ?? "job"}-${index}`}
                      style={{
                        borderLeft: "2px solid var(--accent-primary)",
                        paddingLeft: "0.875rem",
                      }}
                    >
                      <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "0.25rem" }}>
                        {formatOptionalDateTime(event.timestamp, locale, t.common.noSession)}
                      </div>
                      <div style={{ marginBottom: "0.25rem" }}>{event.summary}</div>
                      {(event.fromRuntime || event.toRuntime) && (
                        <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                          {event.fromRuntime ?? t.common.none} → {event.toRuntime ?? t.common.none}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <h3 style={{ marginBottom: "1rem" }}>{t.common.steps}</h3>
                <div style={{ display: "grid", gap: "0.75rem" }}>
                  {detail.job.steps.map((step) => (
                    <div
                      key={step.stepId}
                      style={{
                        border: "1px solid var(--border-primary)",
                        borderRadius: "0.5rem",
                        padding: "0.875rem",
                        background: "var(--bg-primary)",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", marginBottom: "0.5rem", alignItems: "start" }}>
                        <div>
                          <div style={{ fontWeight: 600 }}>{step.fromRuntime} → {step.toRuntime}</div>
                          <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontFamily: "monospace" }}>{step.stepId}</div>
                        </div>
                        <StatusBadge status={step.status} variant="relay" />
                      </div>
                      <div style={{ display: "grid", gap: "0.375rem", fontSize: "0.9rem" }}>
                        <div><strong>{t.common.expectedOutput}:</strong> {step.expectedOutput}</div>
                        <div><strong>{t.common.actualOutput}:</strong> {step.actualOutput ?? t.common.none}</div>
                        <div><strong>{t.common.created}:</strong> {formatOptionalDateTime(step.startedAt, locale, t.common.noSession)}</div>
                        <div><strong>{t.common.updated}:</strong> {formatOptionalDateTime(step.finishedAt, locale, t.common.noSession)}</div>
                        <div><strong>{t.common.relatedSessions}:</strong> {step.relatedSessionIds.join(", ") || t.common.none}</div>
                        <div><strong>{t.common.operatorNote}:</strong> {step.operatorNote ?? t.common.none}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1rem" }}>
                <div className="card">
                  <h3 style={{ marginBottom: "1rem" }}>{t.common.handoffPacket}</h3>
                  {detail.currentPacket ? (
                    <>
                      <PacketField label="task_summary" value={detail.currentPacket.task_summary} />
                      <PacketField label="current_state" value={detail.currentPacket.current_state || t.common.none} />
                      <PacketField label="constraints" value={detail.currentPacket.constraints.join("\n") || t.common.none} />
                      <PacketField label="files_or_paths" value={detail.currentPacket.files_or_paths.join("\n") || t.common.none} />
                      <PacketField label="previous_outputs" value={detail.currentPacket.previous_outputs.join("\n") || t.common.none} />
                      <PacketField label="next_expected_output" value={detail.currentPacket.next_expected_output} />
                      <PacketField label="operator_note" value={detail.currentPacket.operator_note || t.common.none} />
                    </>
                  ) : (
                    <div style={{ color: "var(--text-secondary)" }}>{t.pages.relay.noPacket}</div>
                  )}
                </div>

                <div className="card">
                  <h3 style={{ marginBottom: "1rem" }}>{t.common.references}</h3>
                  <div style={{ marginBottom: "1rem" }}>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "0.5rem", textTransform: "uppercase" }}>
                      {t.common.artifacts}
                    </div>
                    {detail.resolvedArtifacts.length > 0 ? (
                      <div style={{ display: "grid", gap: "0.5rem" }}>
                        {detail.resolvedArtifacts.map((artifact) => (
                          <div key={artifact.path} style={{ padding: "0.75rem", borderRadius: "0.5rem", background: "var(--bg-primary)", border: "1px solid var(--border-primary)" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem", marginBottom: "0.25rem" }}>
                              <strong>{artifact.name}</strong>
                              <span className="badge" style={{ background: "rgba(59, 130, 246, 0.2)", color: "var(--info)" }}>{artifact.kind}</span>
                            </div>
                            <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", wordBreak: "break-all" }}>{artifact.path}</div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div style={{ color: "var(--text-secondary)" }}>{t.common.none}</div>
                    )}
                  </div>

                  <div style={{ marginBottom: "1rem" }}>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "0.5rem", textTransform: "uppercase" }}>
                      {t.common.unresolvedReferences}
                    </div>
                    {detail.unresolvedArtifactPaths.length > 0 ? (
                      <div style={{ display: "grid", gap: "0.5rem" }}>
                        {detail.unresolvedArtifactPaths.map((artifactPath) => (
                          <code key={artifactPath} style={{ whiteSpace: "pre-wrap", wordBreak: "break-all", color: "var(--warning)" }}>{artifactPath}</code>
                        ))}
                      </div>
                    ) : (
                      <div style={{ color: "var(--text-secondary)" }}>{t.common.none}</div>
                    )}
                  </div>

                  <div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "0.5rem", textTransform: "uppercase" }}>
                      {t.common.relatedSessions}
                    </div>
                    {detail.relatedSessionIds.length > 0 ? (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                        {detail.relatedSessionIds.map((sessionId) => (
                          <span key={sessionId} className="badge" style={{ background: "var(--bg-primary)", color: "var(--text-secondary)" }}>
                            {sessionId}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div style={{ color: "var(--text-secondary)" }}>{t.common.none}</div>
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="card" style={{ color: "var(--text-secondary)" }}>
              {t.pages.relay.selectPrompt}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
