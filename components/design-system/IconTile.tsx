import type { CSSProperties } from "react";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import styles from "./IumrahUI.module.css";

type Props = {
  name: SymbolName;
  size?: 40 | 48 | 56;
  iconSize?: number;
  background?: string;
  color?: string;
};

export function IconTile({ name, size = 48, iconSize = 21, background = "#e8efff", color = "#0a66e8" }: Props) {
  const style = {
    "--tile-size": `${size}px`,
    "--tile-bg": background,
    "--tile-fg": color,
  } as CSSProperties;
  return <span className={styles.iconTile} style={style}><Symbol name={name} size={iconSize} /></span>;
}
