import type { CSSProperties } from "react";

export type SymbolName =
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

// CupertinoIcons codepoints from Flutter's official cupertino_icons asset.
// This keeps the website icon language aligned with iOS-style Cupertino glyphs
// instead of approximating symbols with Unicode characters.
const codepoints: Record<SymbolName, number> = {
  sparkles: 0xf7e8,
  airplane: 0xf4d4,
  bed: 0xf589, // bed_double_fill
  car: 0xf36f, // car_fill
  train: 0xf36d, // transport fallback: Cupertino bus glyph
  map: 0xf704, // map_fill
  calendar: 0xf5b0,
  person: 0xf74d, // person_crop_circle_fill
  heart: 0xf443, // heart_fill
  message: 0xf5a6, // bubble_left_fill
  location: 0xf6f1, // location_fill
  chevron: 0xf3d1, // chevron_forward
  plus: 0xf489,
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
  const style: CSSProperties = { fontSize: size, width: size, height: size };

  return (
    <span
      aria-hidden="true"
      className={className ? `ui-symbol ${className}` : "ui-symbol"}
      style={style}
    >
      {String.fromCodePoint(codepoints[name])}
    </span>
  );
}
