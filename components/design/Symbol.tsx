import type { CSSProperties } from "react";

type SymbolName =
  | "sparkles"
  | "airplane"
  | "bed"
  | "car"
  | "train"
  | "map"
  | "calendar"
  | "person"
  | "heart"
  | "message"
  | "location"
  | "chevron"
  | "plus";

const symbols: Record<SymbolName, string> = {
  sparkles: "✦",
  airplane: "↗",
  bed: "▰",
  car: "◆",
  train: "▥",
  map: "⌁",
  calendar: "□",
  person: "●",
  heart: "♥",
  message: "◌",
  location: "⌖",
  chevron: "›",
  plus: "+",
};

export function Symbol({
  name,
  size = 20,
  className,
}: {
  name: SymbolName;
  size?: number;
  className?: string;
}) {
  const style: CSSProperties = { fontSize: size };
  return (
    <span aria-hidden="true" className={className ? `ui-symbol ${className}` : "ui-symbol"} style={style}>
      {symbols[name]}
    </span>
  );
}
