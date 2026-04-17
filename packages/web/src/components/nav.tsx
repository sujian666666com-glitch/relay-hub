import type { ReactNode } from "react";

interface NavProps {
  currentPath: string;
}

export function Nav({ currentPath }: NavProps): ReactNode {
  const links = [
    { path: "/dashboard", label: "Dashboard" },
    { path: "/monitor", label: "Monitor" },
    { path: "/sessions", label: "Sessions" },
    { path: "/artifacts", label: "Artifacts" },
    { path: "/relay", label: "Relay" },
    { path: "/analytics", label: "Analytics" },
  ];

  return (
    <nav className="nav">
      <div style={{ marginBottom: "2rem", fontSize: "1.25rem", fontWeight: "bold" }}>
        Relay Hub
      </div>
      {links.map((link) => (
        <a
          key={link.path}
          href={link.path}
          className={`nav-link ${currentPath === link.path ? "active" : ""}`}
        >
          {link.label}
        </a>
      ))}
    </nav>
  );
}
