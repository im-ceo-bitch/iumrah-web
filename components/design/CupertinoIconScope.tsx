"use client";

import { createContext, type ReactNode, useContext } from "react";
import { usePathname } from "next/navigation";

const CupertinoIconScopeContext = createContext(false);

const CUPERTINO_ONLY_ROUTES = new Set(["/", "/flights", "/hotels", "/generator", "/support", "/support/chat"]);

export function CupertinoIconScope({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <CupertinoIconScopeContext.Provider value={CUPERTINO_ONLY_ROUTES.has(pathname)}>
      {children}
    </CupertinoIconScopeContext.Provider>
  );
}

export function useCupertinoIconScope() {
  return useContext(CupertinoIconScopeContext);
}
