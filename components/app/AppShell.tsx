import Image from "next/image";
import Link from "next/link";
import { BottomNav } from "./BottomNav";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell">
      <header className="app-topbar">
        <Link href="/" className="app-brand" aria-label="iumrah home">
          <Image src="/iumrah-logo-wide.png" alt="iumrah" width={132} height={34} priority />
        </Link>
        <div className="app-topbar-status"><span className="status-dot" /> Fixed Dates</div>
      </header>
      <main className="app-main">{children}</main>
      <BottomNav />
    </div>
  );
}
