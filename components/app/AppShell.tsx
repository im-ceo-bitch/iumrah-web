import Image from "next/image";
import Link from "next/link";
import { BottomNav } from "./BottomNav";
import { Symbol } from "@/components/design/Symbol";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell app-shell-native">
      <header className="site-header">
        <div className="site-header-inner page-width">
          <Link href="/" className="site-brand" aria-label="iumrah home">
            <Image src="/iumrah-logo-wide.png" alt="iumrah" width={116} height={30} priority />
          </Link>
          <nav className="site-desktop-nav" aria-label="Основная навигация">
            <Link href="/generator">Configurator</Link>
            <Link href="/booking">Booking</Link>
            <Link href="/support">Care</Link>
          </nav>
          <Link href="/generator" className="site-header-cta">Собрать Умру <Symbol name="chevron" size={14} /></Link>
        </div>
      </header>
      <main className="app-main app-main-native">{children}</main>
      <BottomNav />
    </div>
  );
}
