"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useI18n } from "@/i18n/provider";

export function Nav(): ReactNode {
  const pathname = usePathname();
  const { t } = useI18n();
  const links = [
    { path: "/dashboard", label: t.nav.dashboard },
    { path: "/monitor", label: t.nav.monitor },
    { path: "/sessions", label: t.nav.sessions },
    { path: "/artifacts", label: t.nav.artifacts },
    { path: "/relay", label: t.nav.relay },
    { path: "/analytics", label: t.nav.analytics },
  ];

  return (
    <nav className="nav">
      <div style={{ marginBottom: "2rem", fontSize: "1.25rem", fontWeight: "bold" }}>
        {t.appName}
      </div>
      <LanguageSwitcher />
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
