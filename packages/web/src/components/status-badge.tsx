import type { RelayJobStatus, RelayStepStatus, RuntimeHealthStatus, RuntimeStatus } from "@relay-hub/core";

type BadgeStatus = RuntimeStatus | RuntimeHealthStatus | RelayJobStatus | RelayStepStatus;

export interface StatusBadgeProps {
  status: BadgeStatus;
  variant?: "runtime" | "relay";
}

const STATUS_CLASS_MAP: Record<BadgeStatus, string> = {
  running: "badge-running",
  idle: "badge-idle",
  stopped: "badge-stopped",
  degraded: "badge-degraded",
  healthy: "badge-healthy",
  offline: "badge-offline",
  pending: "badge-pending",
  in_progress: "badge-in_progress",
  completed: "badge-completed",
  failed: "badge-failed",
  cancelled: "badge-cancelled",
};

function formatStatusLabel(status: BadgeStatus): string {
  return status
    .split("_")
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

export function StatusBadge({ status, variant }: StatusBadgeProps) {
  const statusClass = STATUS_CLASS_MAP[status];
  const variantClass = variant ? `badge-${variant}` : "";

  return <span className={`badge ${statusClass} ${variantClass}`.trim()}>{formatStatusLabel(status)}</span>;
}
