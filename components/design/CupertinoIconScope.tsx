"use client";

import { createContext, type ReactNode, useContext } from "react";
import { usePathname } from "next/navigation";

const CupertinoIconScopeContext = createContext(false);

const CUPERTINO_ONLY_ROUTES = new Set(["/", "/flights", "/hotels", "/generator", "/booking", "/support", "/support/chat", "/account", "/care", "/privacy", "/refund", "/terms"]);
const CUPERTINO_ROUTE_PREFIXES = ["/flights/", "/hotels/", "/integrations/"];

export function CupertinoIconScope({ children, force = false }: { children: ReactNode; force?: boolean }) {
  const pathname = usePathname();
  const isCupertinoOnly = force || CUPERTINO_ONLY_ROUTES.has(pathname) || CUPERTINO_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  return (
    <CupertinoIconScopeContext.Provider value={isCupertinoOnly}>
      {children}
    </CupertinoIconScopeContext.Provider>
  );
}

export function useCupertinoIconScope() {
  return useContext(CupertinoIconScopeContext);
}
