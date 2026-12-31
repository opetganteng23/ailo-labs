import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { getLang } from "@/site/i18n/server";
import { VERSION } from "@/site/version";

export const metadata: Metadata = {
  title: { default: "AILO, AI Learning For Optimization | Telkom University", template: "%s | AILO" },
  description: "AI Learning For Optimization, a Center of Excellence under Telkom University.",
  icons: { icon: "/logo-square.png", shortcut: "/logo-square.png", apple: "/logo-square.png" },
};

export const viewport: Viewport = { themeColor: "#00303c" };

/**
 * Root of the public site. It has its own stylesheet and scripts (public/site), separate from
 * the admin and lecturer area in (app), so moving between the two is a full page load.
 */
export default async function SiteLayout({ children }: { children: ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- loaded by name because the canvas drawings use "Poppins" too */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" />
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        {/* Not deferred: the translator has to be watching before the page is drawn. */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src={`/site-i18n?l=${lang}&v=${VERSION}`} />
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src={`/site/js/core/i18n.js?v=${VERSION}`} />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
