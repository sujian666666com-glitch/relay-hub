"use client";

import type { ReactNode } from "react";
import { useI18n } from "@/i18n/provider";

export function LanguageSwitcher(): ReactNode {
  const { locale, setLocale, t } = useI18n();

  return (
    <div className="language-switcher">
      <span className="language-switcher-label">{t.languageLabel}</span>
      <div className="language-switcher-buttons">
        <button
          type="button"
          className={`language-switcher-button ${locale === "zh" ? "active" : ""}`}
          onClick={() => setLocale("zh")}
        >
          中文
        </button>
        <button
          type="button"
          className={`language-switcher-button ${locale === "en" ? "active" : ""}`}
          onClick={() => setLocale("en")}
        >
          EN
        </button>
      </div>
    </div>
  );
}
