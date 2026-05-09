import type { ReactNode } from "react";

export interface DashboardShellProps {
  children: ReactNode;
  title?: string;
}

export function DashboardShell({
  children,
  title = "AI Hub Dashboard",
}: DashboardShellProps) {
  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "var(--bg-primary)",
        color: "var(--text-primary)",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      <header
        style={{
          borderBottom: "1px solid var(--border-primary)",
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
        }}
      >
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{title}</h1>
      </header>
      <main style={{ padding: 24 }}>{children}</main>
    </div>
  );
}
