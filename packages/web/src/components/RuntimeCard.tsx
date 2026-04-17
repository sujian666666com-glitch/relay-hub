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
    <div
      style={{
        border: "1px solid #2a2a2a",
        borderRadius: 12,
        padding: 20,
        backgroundColor: "#111",
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span style={{ fontSize: 16, fontWeight: 700 }}>
          {runtime.runtimeId}
        </span>
        <StatusBadge status={runtime.status} variant="runtime" />
      </div>

      {/* Meta */}
      <div style={{ fontSize: 13, color: "#999", lineHeight: 1.6 }}>
        <div>
          <strong>Version:</strong> {runtime.version}
        </div>
        <div>
          <strong>Path:</strong>{" "}
          <code style={{ fontSize: 12 }}>{runtime.installPath}</code>
        </div>
        <div>
          <strong>Last active:</strong>{" "}
          {runtime.lastActiveAt.toLocaleString()}
        </div>
      </div>

      {/* Capabilities */}
      {capList.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {capList.map((cap) => (
            <span
              key={cap}
              style={{
                fontSize: 11,
                padding: "2px 8px",
                borderRadius: 9999,
                backgroundColor: "#1e293b",
                color: "#94a3b8",
              }}
            >
              {cap}
            </span>
          ))}
          {runtime.capabilities.length > 5 && (
            <span style={{ fontSize: 11, color: "#666" }}>
              +{runtime.capabilities.length - 5}
            </span>
          )}
        </div>
      )}

      {/* Sources */}
      {availableSources.length > 0 && (
        <div style={{ fontSize: 12, color: "#666" }}>
          Sources: {availableSources.map(([k]) => k).join(", ")}
        </div>
      )}
    </div>
  );
}
