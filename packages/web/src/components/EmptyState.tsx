export interface EmptyStateProps {
  title?: string;
  description?: string;
}

export function EmptyState({
  title = "No runtimes",
  description = "There are no runtimes to display.",
}: EmptyStateProps) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "64px 24px",
        textAlign: "center",
        color: "#888",
      }}
    >
      <p style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#ccc" }}>
        {title}
      </p>
      <p style={{ margin: "8px 0 0", fontSize: 14 }}>{description}</p>
    </div>
  );
}
