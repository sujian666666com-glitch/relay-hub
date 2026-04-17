import type { RuntimeSnapshot } from "@relay-hub/core";
import { RuntimeCard } from "./RuntimeCard";
import { EmptyState } from "./EmptyState";

export interface RuntimeGridProps {
  runtimes: RuntimeSnapshot[];
}

export function RuntimeGrid({ runtimes }: RuntimeGridProps) {
  if (runtimes.length === 0) {
    return <EmptyState />;
  }

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
        gap: 16,
      }}
    >
      {runtimes.map((rt) => (
        <RuntimeCard key={rt.runtimeId} runtime={rt} />
      ))}
    </div>
  );
}
