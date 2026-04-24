import type { RuntimeSnapshot } from "@relay-hub/core";
import { StatusBadge } from "./status-badge";

export interface RuntimeCardProps {
  runtime: RuntimeSnapshot;
}

export function RuntimeCard({ runtime }: RuntimeCardProps) {
  const capList = runtime.capabilities.slice(0, 5);
  const availableSources = Object.entries(runtime.sourceAvailability).filter(
    ([, v]) => v,
  );

  return (
    <article className={`runtime-card runtime-card-${runtime.status}`}>
      <div className="runtime-card-header">
        <div className="runtime-title-group">
          <div className="runtime-mark" aria-hidden="true">
            {runtime.runtimeId.slice(0, 2).toUpperCase()}
          </div>
          <h2 className="runtime-name">{runtime.runtimeId}</h2>
        </div>
        <StatusBadge status={runtime.status} variant="runtime" />
      </div>

      <div className="runtime-meta-grid">
        <div className="runtime-meta">
          <span className="runtime-meta-label">Version</span>
          <span className="runtime-meta-value">{runtime.version}</span>
        </div>
        <div className="runtime-meta">
          <span className="runtime-meta-label">Path</span>
          <span className="runtime-meta-value runtime-path" title={runtime.installPath}>
            {runtime.installPath}
          </span>
        </div>
        <div className="runtime-meta">
          <span className="runtime-meta-label">Last active</span>
          <span className="runtime-meta-value">
            {runtime.lastActiveAt.toLocaleString()}
          </span>
        </div>
      </div>

      {capList.length > 0 && (
        <div className="runtime-capabilities">
          {capList.map((cap) => (
            <span key={cap} className="capability-chip">
              {cap}
            </span>
          ))}
          {runtime.capabilities.length > 5 && (
            <span className="capability-chip">+{runtime.capabilities.length - 5}</span>
          )}
        </div>
      )}

      {availableSources.length > 0 && (
        <div>
          <div className="section-label">Sources</div>
          <div className="source-grid">
            {availableSources.map(([source]) => (
              <span key={source} className="source-chip source-chip-on">
                <span className="source-dot" aria-hidden="true" />
                {source}
              </span>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
