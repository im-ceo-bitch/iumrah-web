"use client";

import type { CSSProperties, ReactNode } from "react";
import { useCupertinoIconScope } from "./CupertinoIconScope";

/**
 * Canonical Iumrah public-web icon layer.
 *
 * The public storefront routes (Platform, Flights, Hotels) are forced through
 * the official Flutter CupertinoIcons font. Other routes keep the legacy SVG
 * layer until they are migrated separately.
 */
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
  | "exclamationCircle"
  | "refund"
  | "tools"
  | "personAdd"
  | "shieldCheck"
  | "documentText"
  | "checkSeal"
  | "chartBar"
  | "building"
  | "magnify"
  | "clock"
  | "refresh";

type IconDefinition = {
  body: ReactNode;
  filled?: boolean;
};

// Official Flutter cupertino_icons 1.0.9 font code points. On /, /flights,
// and /hotels every Symbol renders through the locally vendored font instead
// of the legacy SVG layer. The 25 symbols currently reachable on these routes
// are mapped explicitly; any future unmapped symbol still falls back to an
// official Cupertino ellipsis glyph, never to a custom SVG on these routes.
const CUPERTINO_CODEPOINTS: Partial<Record<SymbolName, number>> = {
  chartBar: 0xf5c5, // CupertinoIcons.chart_bar
  building: 0xf8b5, // CupertinoIcons.building_2_fill
  sparkles: 0xf7e8,
  airplane: 0xf4d4,
  bed: 0xf588,
  car: 0xf36f,
  train: 0xf86c, // tram_fill
  map: 0xf703,
  calendar: 0xf5b0,
  person: 0xf47d,
  people: 0xf47b,
  heart: 0xf442,
  message: 0xf3fb,
  mic: 0xf460,
  waveform: 0xf894,
  speaker: 0xf7e9,
  speakerSlash: 0xf7ee,
  location: 0xf6ee,
  chevron: 0xf3d3,
  plus: 0xf489,
  minus: 0xf70f,
  check: 0xf3fd,
  shield: 0xf7cf,
  envelope: 0xf422,
  lock: 0xf4c8,
  archive: 0xf4e1, // archivebox
  branch: 0xf4e8, // arrow_branch
  magnify: 0xf4a5, // search
  antenna: 0xf4dc, // antenna_radiowaves_left_right
  box: 0xf61b, // cube_box
  creditCard: 0xf616, // creditcard
  function: 0xf684, // function
  numberCircle: 0xf729, // number_circle
  exclamationCircle: 0xf658, // exclamationmark_circle
  refund: 0xf546, // arrow_uturn_left_circle_fill
  tools: 0xf8a1, // wrench_fill
  personAdd: 0xf47f, // person_badge_plus
  shieldCheck: 0xf5ce, // checkmark_shield_fill
  documentText: 0xf639, // doc_text_fill
  checkSeal: 0xf5cc, // checkmark_seal_fill
  arrowLeft: 0xf3d2,
  apple: 0xf4de,
  phone: 0xf4b8,
  globe: 0xf68d,
  arrowRight: 0xf50a,
  chevronRight: 0xf3d3,
  chevronDown: 0xf5d5,
  menu: 0xf8b1,
  close: 0xf404,
  ellipsis: 0xf46a,
  share: 0xf4ca,
  star: 0xf81f,
};

const CUPERTINO_LIGATURES: Partial<Record<SymbolName, string>> = {
  creditCard: "creditcard",
  function: "function",
  numberCircle: "number_circle",
  exclamationCircle: "exclamationmark_circle",
  refund: "arrow_uturn_left_circle_fill",
  tools: "wrench_fill",
  personAdd: "person_badge_plus",
  shieldCheck: "checkmark_shield_fill",
  documentText: "doc_text_fill",
  checkSeal: "checkmark_seal_fill",
};

const CUPERTINO_FALLBACK = 0xf46a; // CupertinoIcons.ellipsis

const stroke = 1.6;

const icons: Record<SymbolName, IconDefinition> = {
  clock: { body: <><circle cx="12" cy="12" r="9"/><path d="M12 6.5V12l3.8 2.2"/></> },
  refresh: { body: <><path d="M20 10a8.2 8.2 0 1 0-1.5 7.1M20 4v6h-6"/></> },
  chartBar: { body: <><path d="M3.5 20.2h17M5.25 16V9.4M9.65 16V5.6M14.05 16v-4M18.45 16V3.8" /><path d="M3.6 20.2V3.5" /></> },
  building: { body: <><rect x="3.5" y="9" width="7.3" height="12" rx="1.2" /><rect x="10.8" y="3.3" width="9.7" height="17.7" rx="1.2" /><path d="M6.1 12h2M6.1 15h2M13.7 7h3.3M13.7 10.5h3.3M13.7 14h3.3M15.3 21v-3.4" /></> },
  magnify: { body: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5.1 5.1" /></> },
  sparkles: {
    body: (
      <>
        <path d="M12 2.65c.38 2.76 1.93 4.31 4.69 4.69C13.93 7.72 12.38 9.27 12 12.03c-.38-2.76-1.93-4.31-4.69-4.69C10.07 6.96 11.62 5.41 12 2.65Z" />
        <path d="M5.1 12.25c.27 1.95 1.36 3.04 3.31 3.31-1.95.27-3.04 1.36-3.31 3.31-.27-1.95-1.36-3.04-3.31-3.31 1.95-.27 3.04-1.36 3.31-3.31Z" />
        <path d="M18.65 13.45c.18 1.33.93 2.08 2.26 2.26-1.33.18-2.08.93-2.26 2.26-.18-1.33-.93-2.08-2.26-2.26 1.33-.18 2.08-.93 2.26-2.26Z" />
      </>
    ),
  },
  airplane: {
    body: (
      <path
        d="M21.05 12.28c0-.54-.31-1.03-.8-1.28l-6.46-3.29V4.66c0-1.23-.75-2.21-1.79-2.21s-1.79.98-1.79 2.21v3.05L3.75 11c-.49.25-.8.74-.8 1.28v1.12l7.26-1.82v4.11l-2.33 1.63v1.12L12 17.43l4.12 1.01v-1.12l-2.33-1.63v-4.11l7.26 1.82v-1.12Z"
        fill="currentColor"
        stroke="none"
      />
    ),
    filled: true,
  },
  bed: {
    body: (
      <>
        <path d="M3.25 19.25V8.1c0-1.11.9-2.01 2.01-2.01h3.42c1.11 0 2.01.9 2.01 2.01v3.35" />
        <path d="M10.69 11.45h6.35a3.71 3.71 0 0 1 3.71 3.71v4.09H3.25v-3.66a4.14 4.14 0 0 1 4.14-4.14h3.3Z" />
        <path d="M3.25 21.1v-1.85M20.75 21.1v-1.85M6.1 8.95h1.72" />
      </>
    ),
  },
  car: {
    body: (
      <>
        <path d="m5.35 10.35 1.32-3.08A2.8 2.8 0 0 1 9.25 5.56h5.5a2.8 2.8 0 0 1 2.58 1.71l1.32 3.08" />
        <path d="M5.1 10.35h13.8a2.35 2.35 0 0 1 2.35 2.35v3.32a2.35 2.35 0 0 1-2.35 2.35H5.1a2.35 2.35 0 0 1-2.35-2.35V12.7a2.35 2.35 0 0 1 2.35-2.35Z" />
        <path d="M5.2 18.37v1.58M18.8 18.37v1.58M7.25 14.25h.01M16.75 14.25h.01" strokeWidth="2.25" />
      </>
    ),
  },
  train: {
    body: (
      <>
        <rect x="5.2" y="3.05" width="13.6" height="15.1" rx="3.1" />
        <path d="M8 7h8M7.7 11.3h8.6M8.3 21l2-2.85M15.7 18.15l2 2.85" />
        <circle cx="8.35" cy="14.65" r=".75" fill="currentColor" stroke="none" />
        <circle cx="15.65" cy="14.65" r=".75" fill="currentColor" stroke="none" />
      </>
    ),
  },
  map: {
    body: (
      <>
        <path d="m3.15 5.55 5.7-2.3 6.3 2.3 5.7-2.3v15.2l-5.7 2.3-6.3-2.3-5.7 2.3V5.55Z" />
        <path d="M8.85 3.25v15.2M15.15 5.55v15.2" />
      </>
    ),
  },
  calendar: {
    body: (
      <>
        <rect x="3.15" y="5.25" width="17.7" height="15.2" rx="3.15" />
        <path d="M7.35 3.25v4.1M16.65 3.25v4.1M3.15 9.35h17.7" />
        <path d="M7.6 13h.01M12 13h.01M16.4 13h.01M7.6 17.05h.01M12 17.05h.01" strokeWidth="2.35" />
      </>
    ),
  },
  person: {
    body: (
      <>
        <circle cx="12" cy="7.3" r="3.05" />
        <path d="M5.15 20.05c.46-4.05 2.72-6.12 6.85-6.12s6.39 2.07 6.85 6.12" />
      </>
    ),
  },
  people: {
    body: (
      <>
        <circle cx="9.25" cy="7.75" r="2.72" />
        <circle cx="16.5" cy="9.05" r="2.18" />
        <path d="M3.7 19.6c.52-3.7 2.4-5.57 5.55-5.57 3.2 0 5.06 1.87 5.58 5.57" />
        <path d="M14.55 14.8c3.2-.45 5.15 1.18 5.75 4.8" />
      </>
    ),
  },
  heart: {
    body: <path d="M12 20.65 4.26 13.5C1.35 10.8 2.03 5.76 5.98 4.65c2.33-.66 4.47.25 6.02 2.14 1.55-1.89 3.69-2.8 6.02-2.14 3.95 1.11 4.63 6.15 1.72 8.85L12 20.65Z" />,
  },
  message: {
    body: <path d="M5.15 4.3h13.7a2.85 2.85 0 0 1 2.85 2.85v7.7a2.85 2.85 0 0 1-2.85 2.85h-7.17l-4.9 3.05.73-3.05H5.15a2.85 2.85 0 0 1-2.85-2.85v-7.7A2.85 2.85 0 0 1 5.15 4.3Z" />,
  },
  mic: {
    body: (
      <>
        <rect x="8.25" y="2.7" width="7.5" height="12.4" rx="3.75" />
        <path d="M5.3 11.7a6.7 6.7 0 0 0 13.4 0M12 18.4v2.85M8.65 21.25h6.7" />
      </>
    ),
  },
  waveform: {
    body: (
      <>
        <path d="M3.15 10.35v3.3M6.1 7.9v8.2M9.05 4.75v14.5M12 8.55v6.9M14.95 5.9v12.2M17.9 7.9v8.2M20.85 10.35v3.3" />
      </>
    ),
  },
  speaker: {
    body: (
      <>
        <path d="M3.45 9.15h4l5.2-4.12v13.94l-5.2-4.12h-4V9.15Z" />
        <path d="M16.05 9.22a4.05 4.05 0 0 1 0 5.56M18.5 6.55a7.78 7.78 0 0 1 0 10.9" />
      </>
    ),
  },
  speakerSlash: {
    body: (
      <>
        <path d="M3.45 9.15h4l5.2-4.12v6.18M12.65 15.45v3.52l-5.2-4.12h-4V9.15" />
        <path d="M4.05 4.05 19.95 19.95" />
      </>
    ),
  },
  location: {
    body: (
      <>
        <path d="M12 21.2s6.15-5.45 6.15-11.34A6.15 6.15 0 1 0 5.85 9.86C5.85 15.75 12 21.2 12 21.2Z" />
        <circle cx="12" cy="9.85" r="2.18" />
      </>
    ),
  },
  chevron: { body: <path d="m9.15 5.75 5.85 5.85-5.85 5.85" /> },
  plus: { body: <path d="M12 5.1v13.8M5.1 12h13.8" /> },
  minus: { body: <path d="M5.1 12h13.8" /> },
  check: { body: <path d="m4.7 12.35 4.15 4.15 10.45-10.4" /> },
  shield: {
    body: (
      <>
        <path d="M12 2.75 19.1 5.5v5.35c0 4.6-2.8 7.82-7.1 10.4-4.3-2.58-7.1-5.8-7.1-10.4V5.5L12 2.75Z" />
        <path d="m8.45 11.75 2.2 2.2 4.9-4.9" />
      </>
    ),
  },
  envelope: {
    body: (
      <>
        <rect x="3.1" y="5.25" width="17.8" height="13.5" rx="3" />
        <path d="m4.45 7.1 7.55 5.95 7.55-5.95" />
      </>
    ),
  },
  lock: {
    body: (
      <>
        <rect x="4.65" y="10.05" width="14.7" height="10.75" rx="3" />
        <path d="M8.05 10.05V7.5a3.95 3.95 0 0 1 7.9 0v2.55" />
        <circle cx="12" cy="15.35" r="1.05" fill="currentColor" stroke="none" />
      </>
    ),
  },
  archive: {
    body: (
      <>
        <rect x="4.1" y="7.4" width="15.8" height="12.7" rx="2.55" />
        <path d="M3.15 3.95h17.7v4.1H3.15zM8.7 12.05h6.6" />
      </>
    ),
  },
  branch: {
    body: (
      <>
        <circle cx="6" cy="5" r="2" />
        <circle cx="18" cy="7" r="2" />
        <circle cx="18" cy="19" r="2" />
        <path d="M8 5h3.1A4.9 4.9 0 0 1 16 9.9V17M8 5h4.1A5.9 5.9 0 0 1 18 10.9V17" />
      </>
    ),
  },
  arrowLeft: { body: <><path d="M20 12H4.6" /><path d="m10.05 6.45-5.55 5.55 5.55 5.55" /></> },
  apple: {
    body: <path d="M15.9 3.2c-.8.05-1.75.56-2.27 1.18-.48.56-.9 1.39-.74 2.2.87.07 1.76-.44 2.26-1.08.49-.62.86-1.44.75-2.3Zm2.86 11.53c-.48 1.1-.71 1.58-1.33 2.56-.86 1.35-2.08 3.04-3.58 3.06-1.33.01-1.68-.88-3.48-.87-1.79.01-2.18.89-3.51.88-1.5-.02-2.65-1.54-3.51-2.89-2.4-3.77-2.65-8.2-1.17-10.54 1.05-1.66 2.71-2.63 4.28-2.63 1.59 0 2.59.89 3.91.89 1.28 0 2.06-.89 3.91-.89 1.4 0 2.88.78 3.93 2.12-3.45 1.93-2.89 6.93.55 8.31Z" fill="currentColor" stroke="none" />,
    filled: true,
  },
  phone: {
    body: <path d="M7.25 3.35 10 7.05 8.35 8.8c1.15 2.52 2.33 3.7 4.85 4.85L14.95 12l3.7 2.75-.8 3.15a2.63 2.63 0 0 1-2.55 2C8.85 19.9 4.1 15.15 4.1 8.7c0-1.2.82-2.25 2-2.55l1.15-2.8Z" />,
  },
  globe: {
    body: (
      <>
        <circle cx="12" cy="12" r="9.1" />
        <path d="M2.9 12h18.2M12 2.9c2.28 2.46 3.42 5.49 3.42 9.1S14.28 18.64 12 21.1M12 2.9C9.72 5.36 8.58 8.39 8.58 12S9.72 18.64 12 21.1" />
      </>
    ),
  },
  arrowRight: { body: <><path d="M4 12h15.4" /><path d="m13.95 6.45 5.55 5.55-5.55 5.55" /></> },
  chevronRight: { body: <path d="m9.1 5.35 6.1 6.65-6.1 6.65" /> },
  chevronDown: { body: <path d="m5.35 9.1 6.65 6.1 6.65-6.1" /> },
  menu: { body: <><path d="M4.2 6.5h15.6M4.2 12h15.6M4.2 17.5h15.6" /></> },
  close: { body: <><path d="m5.35 5.35 13.3 13.3M18.65 5.35 5.35 18.65" /></> },
  ellipsis: {
    body: (
      <>
        <circle cx="5.15" cy="12" r="1.15" fill="currentColor" stroke="none" />
        <circle cx="12" cy="12" r="1.15" fill="currentColor" stroke="none" />
        <circle cx="18.85" cy="12" r="1.15" fill="currentColor" stroke="none" />
      </>
    ),
  },
  share: {
    body: (
      <>
        <path d="M12 14.25V3.15M8.25 6.9 12 3.15l3.75 3.75" />
        <path d="M7.2 9.55H5.65a2.6 2.6 0 0 0-2.6 2.6v5.55a2.6 2.6 0 0 0 2.6 2.6h12.7a2.6 2.6 0 0 0 2.6-2.6v-5.55a2.6 2.6 0 0 0-2.6-2.6H16.8" />
      </>
    ),
  },
  star: {
    body: <path d="m12 2.85 2.75 5.56 6.14.9-4.44 4.32 1.05 6.11L12 16.86l-5.5 2.88 1.05-6.11-4.44-4.32 6.14-.9L12 2.85Z" />,
  },
  antenna: {
    body: (
      <>
        <path d="M12 12.25v8.65M8.45 20.9h7.1" />
        <circle cx="12" cy="8.25" r="1.25" fill="currentColor" stroke="none" />
        <path d="M8.75 4.95a4.65 4.65 0 0 0 0 6.6M15.25 4.95a4.65 4.65 0 0 1 0 6.6M5.85 2.15a8.55 8.55 0 0 0 0 12.2M18.15 2.15a8.55 8.55 0 0 1 0 12.2" />
      </>
    ),
  },
  box: {
    body: (
      <>
        <path d="m4.05 7.1 7.95-4 7.95 4L12 11.1l-7.95-4Z" />
        <path d="M4.05 7.1v9.8l7.95 4 7.95-4V7.1M12 11.1v9.8" />
      </>
    ),
  },
  creditCard: {
    body: (
      <>
        <rect x="3.05" y="5.15" width="17.9" height="13.7" rx="2.8" />
        <path d="M3.05 9.25h17.9M6.85 14.8h3.4" />
      </>
    ),
  },
  function: {
    body: (
      <>
        <path d="M15.7 4.25c-2.2-.75-4.05.2-4.6 2.75L8.95 17c-.5 2.3-2.05 3.1-4.2 2.55M7.35 10h7" />
        <path d="m15.45 13.2 4 4M19.45 13.2l-4 4" />
      </>
    ),
  },
  numberCircle: {
    body: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M10.15 8.25h1.9v7.5M9.55 15.75h4.65" />
      </>
    ),
  },
  exclamationCircle: {
    body: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7.1v6.35" />
        <circle cx="12" cy="17.1" r="1" fill="currentColor" stroke="none" />
      </>
    ),
  },
  refund: {
    body: (
      <>
        <path d="M7.2 7.1H3.9v-3.3" />
        <path d="M4.2 7.05A8.5 8.5 0 1 1 3.7 15" />
      </>
    ),
  },
  tools: {
    body: (
      <>
        <path d="M14.25 4.3a4.25 4.25 0 0 0-5.5 5.5L3.7 14.85a2.55 2.55 0 1 0 3.6 3.6l5.05-5.05a4.25 4.25 0 0 0 5.5-5.5l-2.7 2.7-2.05-.55-.55-2.05 2.7-2.7Z" />
      </>
    ),
  },
  personAdd: {
    body: (
      <>
        <circle cx="9" cy="7.4" r="2.8" />
        <path d="M3.6 19.7c.45-3.7 2.25-5.6 5.4-5.6 2.15 0 3.7.88 4.6 2.62" />
        <path d="M18.2 12.8v6.4M15 16h6.4" />
      </>
    ),
  },
  shieldCheck: {
    body: (
      <>
        <path d="M12 2.75 19.1 5.5v5.35c0 4.6-2.8 7.82-7.1 10.4-4.3-2.58-7.1-5.8-7.1-10.4V5.5L12 2.75Z" />
        <path d="m8.45 11.75 2.2 2.2 4.9-4.9" />
      </>
    ),
  },
  documentText: {
    body: (
      <>
        <path d="M6 3.5h8.1L18 7.4v13.1H6z" />
        <path d="M14 3.5v4h4M8.7 11h6.6M8.7 14h6.6M8.7 17h4.6" />
      </>
    ),
  },
  checkSeal: {
    body: (
      <>
        <circle cx="12" cy="12" r="7.3" />
        <path d="m8.6 12.2 2.2 2.2 4.6-4.8" />
      </>
    ),
  },
};

export function Symbol({ name, size = 20, className }: { name: SymbolName; size?: number; className?: string }) {
  const cupertinoOnly = useCupertinoIconScope();
  const classNames = className ? `ui-symbol ${className}` : "ui-symbol";

  // Two source-specific navigation icon shapes use deterministic compatible
  // vectors. Every other icon has an explicit valid Flutter Cupertino codepoint.
  if (cupertinoOnly && (name === "chartBar" || name === "building" || name === "clock" || name === "refresh")) {
    return <svg aria-hidden="true" className={classNames} data-symbol={name} data-icon-system="cupertino-compatible-vector" style={{ width: size, height: size, flex: `0 0 ${size}px` }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">{icons[name].body}</svg>;
  }

  if (cupertinoOnly) {
    const codePoint = CUPERTINO_CODEPOINTS[name];
    const ligature = CUPERTINO_LIGATURES[name];
    const style: CSSProperties = {
      width: size,
      height: size,
      flex: `0 0 ${size}px`,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "IumrahCupertinoIcons",
      fontSize: size,
      lineHeight: 1,
      fontStyle: "normal",
      fontWeight: 400,
      WebkitFontSmoothing: "antialiased",
      fontFeatureSettings: '"liga"',
    };
    return (
      <span
        aria-hidden="true"
        className={classNames}
        data-symbol={name}
        data-icon-system="flutter-cupertino-icons"
        style={style}
      >
        {codePoint ? String.fromCodePoint(codePoint) : (ligature ?? String.fromCodePoint(CUPERTINO_FALLBACK))}
      </span>
    );
  }

  const icon = icons[name];
  const style: CSSProperties = { width: size, height: size, flex: `0 0 ${size}px` };
  return (
    <svg
      aria-hidden="true"
      className={classNames}
      data-symbol={name}
      data-icon-system="legacy-svg"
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
