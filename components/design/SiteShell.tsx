import Link from "next/link";
import { Symbol } from "./Symbol";

const nav = [
  { href: "/", label: "Home" },
  { href: "/plan", label: "Plan" },
  { href: "/journey", label: "Journey" },
  { href: "/care", label: "Care" },
];

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-shell">
      <header className="topbar">
        <Link href="/" className="brand" aria-label="iumrah home">
          <img src="/iumrah-logo-wide.png" alt="iumrah" />
        </Link>
        <nav className="desktop-nav" aria-label="Primary navigation">
          {nav.map((item) => (
            <Link key={item.href} href={item.href}>{item.label}</Link>
          ))}
        </nav>
        <button className="glass-icon" aria-label="Open account"><Symbol name="person" size={16} /></button>
      </header>
      <main>{children}</main>
      <footer className="footer">
        <span>iumrah</span>
        <span>Designed for a calmer Umrah.</span>
      </footer>
    </div>
  );
}
