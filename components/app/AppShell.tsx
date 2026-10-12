"use client";

import type { ReactNode } from "react";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { SiteLocale } from "@/lib/site-i18n";

const skipLabel: Record<SiteLocale, string> = {"ru": "Перейти к содержимому", "en": "Skip to content", "uz": "Asosiy mazmunga o‘tish", "uz-Cyrl": "Асосий мазмунга ўтиш", "tr": "İçeriğe geç", "id": "Lewati ke konten", "ms": "Langkau ke kandungan"};

export function AppShell({ children }: { children: ReactNode }) {
  const { locale } = useSiteLocale();
  return (
    <div className="app-shell">
      <a className="app-skip-link" href="#app-content">
        {skipLabel[locale]}
      </a>
      <main id="app-content" className="app-main" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
