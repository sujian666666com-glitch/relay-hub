import type { ReactNode } from "react";
import { Nav } from "@/components/nav";
import { I18nProvider } from "@/i18n/provider";
import "./globals.css";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps): ReactNode {
  return (
    <html lang="zh-CN">
      <body>
        <I18nProvider>
          <Nav />
          <div className="main-content">{children}</div>
        </I18nProvider>
      </body>
    </html>
  );
}
