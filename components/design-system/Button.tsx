import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./IumrahUI.module.css";

type ButtonVariant = "primary" | "secondary" | "quiet";

type Props = {
  children: ReactNode;
  href?: string;
  variant?: ButtonVariant;
  small?: boolean;
  className?: string;
};

export function IumrahButton({ children, href, variant = "primary", small = false, className = "" }: Props) {
  const classes = [styles.button, styles[variant], small ? styles.small : "", className].filter(Boolean).join(" ");
  if (href) return <Link href={href} className={classes}>{children}</Link>;
  return <button type="button" className={classes}>{children}</button>;
}
