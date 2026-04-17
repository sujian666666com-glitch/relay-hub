"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function Nav(): ReactNode {
  const pathname = usePathname();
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
        <Link
          key={link.path}
          href={link.path}
          className={`nav-link ${pathname === link.path ? "active" : ""}`}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
