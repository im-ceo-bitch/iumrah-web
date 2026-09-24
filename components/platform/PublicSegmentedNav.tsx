"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import { CupertinoIconScope } from "@/components/design/CupertinoIconScope";
import styles from "./PublicSegmentedNav.module.css";

export type PublicSegmentedNavItem = {
  href: string;
  label: string;
  icon: SymbolName;
};

type PublicSegmentedNavProps = {
  items: PublicSegmentedNavItem[];
  activeHref?: string | null;
  ariaLabel: string;
};

export function PublicSegmentedNav({ items, activeHref = null, ariaLabel }: PublicSegmentedNavProps) {
  const style = { "--public-segment-count": items.length } as CSSProperties;

  return (
    <CupertinoIconScope force>
      <nav
        className={styles.root}
        style={style}
        data-count={items.length}
        aria-label={ariaLabel}
      >
        {items.map((item) => {
          const active = activeHref === item.href;
          return (
            <Link
              href={item.href}
              className={styles.item}
              data-active={active ? "true" : "false"}
              aria-current={active ? "page" : undefined}
              key={item.href}
            >
              <span className={styles.icon} aria-hidden="true"><Symbol name={item.icon} size={18} /></span>
              <span className={styles.label}>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </CupertinoIconScope>
  );
}
