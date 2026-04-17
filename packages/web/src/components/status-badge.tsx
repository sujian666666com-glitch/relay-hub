"use client";

import type { RelayJobStatus, RelayStepStatus, RuntimeHealthStatus, RuntimeStatus } from "@relay-hub/core";
import { useI18n } from "@/i18n/provider";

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

export function StatusBadge({ status, variant }: StatusBadgeProps) {
  const { t } = useI18n();
  const statusClass = STATUS_CLASS_MAP[status];
  const variantClass = variant ? `badge-${variant}` : "";

  return <span className={`badge ${statusClass} ${variantClass}`.trim()}>{t.status[status]}</span>;
}
