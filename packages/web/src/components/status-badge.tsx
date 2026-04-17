import type { ReactNode } from "react";

interface StatusBadgeProps {
  status: string;
  variant?: "runtime" | "relay";
}

export function StatusBadge({ status, variant }: StatusBadgeProps): ReactNode {
  const getStatusClass = (): string => {
    const normalizedStatus = status.toLowerCase().replace(/\s+/g, "_");

    if (variant === "relay") {
      switch (normalizedStatus) {
        case "pending":
          return "badge-pending";
        case "in_progress":
          return "badge-in_progress";
        case "completed":
          return "badge-completed";
        case "failed":
          return "badge-failed";
        case "cancelled":
          return "badge-cancelled";
        default:
          return "badge-idle";
      }
    }

    // Default to runtime status
    switch (normalizedStatus) {
      case "running":
        return "badge-running";
      case "idle":
        return "badge-idle";
      case "stopped":
        return "badge-stopped";
      case "degraded":
        return "badge-degraded";
      default:
        return "badge-idle";
    }
  };

  return <span className={`badge ${getStatusClass()}`}>{status}</span>;
}
