import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <a className="app-skip-link" href="#app-content">
        Перейти к содержимому
      </a>
      <main id="app-content" className="app-main" tabIndex={-1}>
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
