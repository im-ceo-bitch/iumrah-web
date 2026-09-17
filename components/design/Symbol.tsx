import type { CSSProperties, ReactNode } from "react";

export type SymbolName =
  | "sparkles"
  | "airplane"
  | "bed"
  | "car"
  | "train"
  | "map"
  | "calendar"
  | "person"
  | "people"
  | "heart"
  | "message"
  | "mic"
  | "waveform"
  | "speaker"
  | "speakerSlash"
  | "location"
  | "chevron"
  | "plus"
  | "minus"
  | "check"
  | "shield"
  | "envelope"
  | "lock"
  | "archive"
  | "branch"
  | "arrowLeft"
  | "apple"
  | "phone"
  | "globe"
  | "arrowRight"
  | "chevronRight"
  | "chevronDown"
  | "menu"
  | "close"
  | "ellipsis"
  | "share"
  | "star"
  | "antenna"
  | "box"
  | "creditCard"
  | "function"
  | "numberCircle"
  | "exclamationCircle";

type IconDefinition = {
  body: ReactNode;
  filled?: boolean;
};

const stroke = 1.9;

const icons: Record<SymbolName, IconDefinition> = {
  sparkles: {
    body: <><path d="M12 2.8c.55 3.1 2.1 4.65 5.2 5.2-3.1.55-4.65 2.1-5.2 5.2-.55-3.1-2.1-4.65-5.2-5.2 3.1-.55 4.65-2.1 5.2-5.2Z"/><path d="M5.2 13.6c.35 1.95 1.32 2.92 3.28 3.27-1.96.35-2.93 1.33-3.28 3.28-.35-1.95-1.32-2.93-3.28-3.28 1.96-.35 2.93-1.32 3.28-3.27Z"/><path d="M18.9 13.7c.25 1.4.95 2.1 2.35 2.35-1.4.25-2.1.95-2.35 2.35-.25-1.4-.95-2.1-2.35-2.35 1.4-.25 2.1-.95 2.35-2.35Z"/></>,
  },
  airplane: { body: <><path d="M2.8 13.25 21 5.4l-5.55 13.2-3.15-5.5-5.95 2.25-3.55-2.1Z"/><path d="m12.3 13.1 3.75-3.35"/></> },
  bed: { body: <><path d="M3 17V8.5a2 2 0 0 1 2-2h4.2a2 2 0 0 1 2 2V17"/><path d="M11.2 11.2h6.4A3.4 3.4 0 0 1 21 14.6V17H3"/><path d="M3 20v-3h18v3M6 9.2h2.4"/></> },
  car: { body: <><path d="m4.4 10.5 1.7-4.1A2.2 2.2 0 0 1 8.15 5h7.7a2.2 2.2 0 0 1 2.05 1.4l1.7 4.1"/><path d="M4 10.5h16a1.8 1.8 0 0 1 1.8 1.8v4.4A1.8 1.8 0 0 1 20 18.5H4a1.8 1.8 0 0 1-1.8-1.8v-4.4A1.8 1.8 0 0 1 4 10.5Z"/><path d="M5.2 18.5v1.7M18.8 18.5v1.7M6.1 14.1h.01M17.9 14.1h.01"/></> },
  train: { body: <><rect x="5" y="3" width="14" height="15" rx="3"/><path d="M8 7h8M8 12h8M8 21l2-3M16 18l2 3M9 15h.01M15 15h.01"/></> },
  map: { body: <><path d="m3 5.2 5-2 8 2.6 5-2v15l-5 2-8-2.6-5 2v-15Z"/><path d="M8 3.2v15M16 5.8v15"/></> },
  calendar: { body: <><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4M17 3v4M3 9h18M7.2 13h.01M12 13h.01M16.8 13h.01M7.2 17h.01M12 17h.01"/></> },
  person: { body: <><circle cx="12" cy="8" r="3.25"/><path d="M5.2 20c.8-4.1 3-6.1 6.8-6.1s6 2 6.8 6.1"/></> },
  people: { body: <><circle cx="9" cy="8.2" r="2.7"/><circle cx="16.3" cy="9.1" r="2.2"/><path d="M3.8 19.4c.7-3.7 2.5-5.45 5.2-5.45 2.9 0 4.7 1.8 5.4 5.45M14.1 14.7c3.1-.45 5 .9 6 4.7"/></> },
  heart: { body: <path d="M20.5 5.8c-2.1-2.2-5.5-2-7.5.35L12 7.35l-1-1.2C9 3.8 5.6 3.6 3.5 5.8 1.35 8.05 1.6 11.5 4 13.7L12 21l8-7.3c2.4-2.2 2.65-5.65.5-7.9Z"/> },
  message: { body: <path d="M5.2 4.5h13.6A2.7 2.7 0 0 1 21.5 7.2v8.1a2.7 2.7 0 0 1-2.7 2.7H11l-4.9 3 .75-3H5.2a2.7 2.7 0 0 1-2.7-2.7V7.2a2.7 2.7 0 0 1 2.7-2.7Z"/> },
  mic: { body: <><rect x="8.3" y="3" width="7.4" height="12" rx="3.7"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M8.5 21h7"/></> },
  waveform: { body: <><path d="M3 10v4M6 7v10M9 4v16M12 8v8M15 5v14M18 7v10M21 10v4"/></> },
  speaker: { body: <><path d="M4 9h4l5-4v14l-5-4H4V9Z"/><path d="M16 9.2a4 4 0 0 1 0 5.6M18.5 6.6a7.2 7.2 0 0 1 0 10.8"/></> },
  speakerSlash: { body: <><path d="M4 9h4l5-4v7M13 16v3l-5-4H4V9"/><path d="m4 4 16 16"/></> },
  location: { body: <><path d="M12 21s6-5.4 6-11a6 6 0 1 0-12 0c0 5.6 6 11 6 11Z"/><circle cx="12" cy="10" r="2.1"/></> },
  chevron: { body: <path d="m9 5.5 6 6-6 6"/> },
  plus: { body: <path d="M12 5v14M5 12h14"/> },
  minus: { body: <path d="M5 12h14"/> },
  check: { body: <path d="m5 12.5 4.1 4.1L19 6.9"/> },
  shield: { body: <><path d="M12 2.7 19 5.5v5.4c0 4.65-2.75 7.8-7 10.4-4.25-2.6-7-5.75-7-10.4V5.5l7-2.8Z"/><path d="m8.6 11.8 2.15 2.15 4.7-4.7"/></> },
  envelope: { body: <><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4.5 7 7.5 6 7.5-6"/></> },
  lock: { body: <><rect x="4.5" y="10" width="15" height="11" rx="3"/><path d="M8 10V7.6a4 4 0 0 1 8 0V10"/><circle cx="12" cy="15.3" r="1.2" fill="currentColor" stroke="none"/></> },
  archive: { body: <><rect x="4" y="7" width="16" height="13" rx="2.5"/><path d="M3 4h18v4H3zM9 12h6"/></> },
  branch: { body: <><circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><circle cx="18" cy="7" r="2"/><path d="M8 5h3a4 4 0 0 1 4 4v8M8 5h4a6 6 0 0 1 6 6v6"/></> },
  arrowLeft: { body: <><path d="M20 12H5"/><path d="m10 6-6 6 6 6"/></> },
  apple: { body: <path d="M15.9 3.2c-.8.05-1.75.56-2.27 1.18-.48.56-.9 1.39-.74 2.2.87.07 1.76-.44 2.26-1.08.49-.62.86-1.44.75-2.3Zm2.86 11.53c-.48 1.1-.71 1.58-1.33 2.56-.86 1.35-2.08 3.04-3.58 3.06-1.33.01-1.68-.88-3.48-.87-1.79.01-2.18.89-3.51.88-1.5-.02-2.65-1.54-3.51-2.89-2.4-3.77-2.65-8.2-1.17-10.54 1.05-1.66 2.71-2.63 4.28-2.63 1.59 0 2.59.89 3.91.89 1.28 0 2.06-.89 3.91-.89 1.4 0 2.88.78 3.93 2.12-3.45 1.93-2.89 6.93.55 8.31Z" fill="currentColor" stroke="none"/>, filled: true },
  phone: { body: <path d="M7.1 3.6 10 7.3 8.3 9.1c1.2 2.4 2.2 3.4 4.6 4.6l1.8-1.7 3.7 2.9-.7 3.2c-.25 1.1-1.2 1.9-2.35 1.9C8.9 20 4 15.1 4 8.65 4 7.5 4.8 6.55 5.9 6.3l1.2-2.7Z"/> },
  globe: { body: <><circle cx="12" cy="12" r="9"/><path d="M3.4 12h17.2M12 3c2.2 2.35 3.3 5.35 3.3 9S14.2 18.65 12 21M12 3C9.8 5.35 8.7 8.35 8.7 12S9.8 18.65 12 21"/></> },
  arrowRight: { body: <><path d="M4 12h15"/><path d="m14 6 6 6-6 6"/></> },
  chevronRight: { body: <path d="m9 5.5 6 6-6 6"/> },
  chevronDown: { body: <path d="m5.5 9 6 6 6-6"/> },
  menu: { body: <><path d="M4 6.5h16M4 12h16M4 17.5h16"/></> },
  close: { body: <><path d="m5 5 14 14M19 5 5 19"/></> },
  ellipsis: { body: <><circle cx="5" cy="12" r="1.25" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.25" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.25" fill="currentColor" stroke="none"/></> },
  share: { body: <><path d="M12 15V3M8 7l4-4 4 4"/><path d="M7 10H5.8A2.8 2.8 0 0 0 3 12.8v5.4A2.8 2.8 0 0 0 5.8 21h12.4a2.8 2.8 0 0 0 2.8-2.8v-5.4a2.8 2.8 0 0 0-2.8-2.8H17"/></> },
  star: { body: <path d="m12 3 2.65 5.55 6.05.8-4.4 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6-4.4-4.2 6.05-.8L12 3Z" fill="currentColor" stroke="none"/>, filled: true },
  antenna: { body: <><path d="M12 12v9M8.5 21h7"/><circle cx="12" cy="8" r="1.4" fill="currentColor" stroke="none"/><path d="M8.7 4.7a4.7 4.7 0 0 0 0 6.6M15.3 4.7a4.7 4.7 0 0 1 0 6.6M5.8 2a8.5 8.5 0 0 0 0 12M18.2 2a8.5 8.5 0 0 1 0 12"/></> },
  box: { body: <><path d="m4 7 8-4 8 4-8 4-8-4Z"/><path d="M4 7v10l8 4 8-4V7M12 11v10"/></> },
  creditCard: { body: <><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 9h18M7 15h3"/></> },
  function: { body: <><path d="M15.8 4.3c-2.25-.8-4.15.2-4.65 2.8L9 17c-.5 2.35-2.1 3.15-4.3 2.55M7.5 10h7"/><path d="m15.5 13.2 4 4M19.5 13.2l-4 4"/></> },
  numberCircle: { body: <><circle cx="12" cy="12" r="9"/><path d="M10.2 8.3h1.6v7.4M9.5 15.7h4.8"/></> },
  exclamationCircle: { body: <><circle cx="12" cy="12" r="9"/><path d="M12 7.2v6.3"/><circle cx="12" cy="17.1" r="1" fill="currentColor" stroke="none"/></> },
};

export function Symbol({ name, size = 20, className }: { name: SymbolName; size?: number; className?: string }) {
  const icon = icons[name];
  const style: CSSProperties = { width: size, height: size, flex: `0 0 ${size}px` };
  return (
    <svg
      aria-hidden="true"
      className={className ? `ui-symbol ${className}` : "ui-symbol"}
      style={style}
      viewBox="0 0 24 24"
      fill={icon.filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
    >
      {icon.body}
    </svg>
  );
}
