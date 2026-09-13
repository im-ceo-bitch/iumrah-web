import { BottomNav } from "./BottomNav";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell app-shell-native">
      <main className="app-main app-main-native">{children}</main>
      <BottomNav />
    </div>
  );
}
