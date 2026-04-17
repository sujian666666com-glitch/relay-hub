import type { ReactNode } from "react";
import { Nav } from "@/components/nav";
import "./globals.css";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps): ReactNode {
  return (
    <html lang="en">
      <body>
        <Nav currentPath="/dashboard" />
        <div className="main-content">{children}</div>
      </body>
    </html>
  );
}
