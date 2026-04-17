import type { RuntimeStatus } from "@relay-hub/core";

const colorMap: Record<RuntimeStatus, string> = {
  running: "#22c55e",
  idle: "#facc15",
  stopped: "#ef4444",
  degraded: "#f97316",
};

const labelMap: Record<RuntimeStatus, string> = {
  running: "Running",
  idle: "Idle",
  stopped: "Stopped",
  degraded: "Degraded",
};

export interface StatusBadgeProps {
  status: RuntimeStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const color = colorMap[status];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontSize: 12,
        fontWeight: 600,
        textTransform: "uppercase",
        letterSpacing: "0.04em",
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          backgroundColor: color,
        }}
      />
      {labelMap[status]}
    </span>
  );
}
