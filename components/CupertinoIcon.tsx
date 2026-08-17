import type { ReactNode, SVGProps } from "react";

export type CupertinoIconName =
  | "menu"
  | "close"
  | "location"
  | "calendar"
  | "people"
  | "hotel"
  | "chevronRight"
  | "chevronLeft"
  | "arrowUpRight"
  | "plane"
  | "building"
  | "check"
  | "sun"
  | "moon"
  | "display"
  | "plus"
  | "minus"
  | "search"
  | "arrowRight"
  | "checkCircle"
  | "kaaba"
  | "mosque"
  | "route"
  | "message"
  | "document"
  | "car";

type Props = SVGProps<SVGSVGElement> & {
  name: CupertinoIconName;
  size?: number;
};

const common = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.72,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function CupertinoIcon({ name, size = 22, ...props }: Props) {
  const paths: Record<CupertinoIconName, ReactNode> = {
    menu: (
      <>
        <path d="M5 7.25h14" />
        <path d="M5 12h14" />
        <path d="M5 16.75h14" />
      </>
    ),
    close: (
      <>
        <path d="M6.5 6.5 17.5 17.5" />
        <path d="M17.5 6.5 6.5 17.5" />
      </>
    ),
    location: (
      <>
        <path d="M12 21s6-5.55 6-11a6 6 0 1 0-12 0c0 5.45 6 11 6 11Z" />
        <circle cx="12" cy="10" r="2.15" />
      </>
    ),
    calendar: (
      <>
        <rect x="4" y="5.5" width="16" height="14" rx="3" />
        <path d="M8 3.5v4M16 3.5v4M4 9.5h16" />
      </>
    ),
    people: (
      <>
        <circle cx="9" cy="8.5" r="3" />
        <path d="M3.75 19c.5-3.15 2.4-5 5.25-5s4.75 1.85 5.25 5" />
        <circle cx="17.25" cy="9.4" r="2.1" />
        <path d="M15.6 14.4c2.85-.3 4.6 1.15 4.9 3.85" />
      </>
    ),
    hotel: (
      <>
        <path d="M5 20V5.5A1.5 1.5 0 0 1 6.5 4h7A1.5 1.5 0 0 1 15 5.5V20" />
        <path d="M15 9h2.5A1.5 1.5 0 0 1 19 10.5V20M3 20h18" />
        <path d="M8 8h1M11 8h1M8 11h1M11 11h1M8 14h1M11 14h1" />
      </>
    ),
    chevronRight: <path d="m9 5 7 7-7 7" />,
    chevronLeft: <path d="m15 5-7 7 7 7" />,
    arrowUpRight: (
      <>
        <path d="M7 17 17 7" />
        <path d="M9 7h8v8" />
      </>
    ),
    plane: (
      <>
        <path d="M21 16.2 13.2 13v5.4l2.1 1.4v1.3L12 20l-3.3 1.1v-1.3l2.1-1.4V13L3 16.2v-1.8l7.8-5.1V5.6C10.8 4 11.35 3 12 3s1.2 1 1.2 2.6v3.7l7.8 5.1v1.8Z" />
      </>
    ),
    building: (
      <>
        <path d="M5 20V7l7-3 7 3v13" />
        <path d="M9 9h1M14 9h1M9 12h1M14 12h1M9 15h1M14 15h1M3 20h18" />
      </>
    ),
    check: <path d="m5.5 12.5 4.1 4.1L18.5 7.7" />,
    sun: (
      <>
        <circle cx="12" cy="12" r="3.6" />
        <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />
      </>
    ),
    moon: <path d="M20 15.2A8.1 8.1 0 0 1 8.8 4a8.2 8.2 0 1 0 11.2 11.2Z" />,
    display: (
      <>
        <rect x="3.5" y="4.5" width="17" height="12" rx="2.5" />
        <path d="M9 20h6M12 16.5V20" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
    search: (
      <>
        <circle cx="10.7" cy="10.7" r="6.2" />
        <path d="m15.4 15.4 4.1 4.1" />
      </>
    ),
    arrowRight: (
      <>
        <path d="M5 12h14" />
        <path d="m14 7 5 5-5 5" />
      </>
    ),
    checkCircle: (
      <>
        <circle cx="12" cy="12" r="8.25" />
        <path d="m8.3 12.1 2.35 2.35 5.05-5.05" />
      </>
    ),
    kaaba: (
      <>
        <path d="M5.3 7.5 12 4l6.7 3.5v9L12 20l-6.7-3.5v-9Z" />
        <path d="m5.3 7.5 6.7 3.6 6.7-3.6M12 11.1V20M8.1 6.1l7.2 3.8" />
      </>
    ),
    mosque: (
      <>
        <path d="M5 20v-8.2M19 20v-8.2M8.5 20v-6.4h7V20M3 20h18" />
        <path d="M6.7 11.8c.4-2.65 2.55-4.4 5.3-4.4s4.9 1.75 5.3 4.4" />
        <path d="M12 7.4V4.2M10.8 4.2h2.4" />
      </>
    ),
    route: (
      <>
        <circle cx="6" cy="17.5" r="2.2" />
        <circle cx="18" cy="6.5" r="2.2" />
        <path d="M8.2 17.5h2.7c2 0 2.1-2.3 2.1-3.5s.2-3.6 2.8-3.6H18" />
      </>
    ),
    message: (
      <>
        <path d="M4.3 5.7A3 3 0 0 1 7.3 3h9.4a3 3 0 0 1 3 3v6.3a3 3 0 0 1-3 3H11l-4.7 3v-3H7.3a3 3 0 0 1-3-3V5.7Z" />
      </>
    ),
    document: (
      <>
        <path d="M7 3.5h6.4L18 8v12.5H7V3.5Z" />
        <path d="M13.4 3.5V8H18M9.5 12h6M9.5 15h6" />
      </>
    ),
    car: (
      <>
        <path d="M5 15.5h14l-1.4-5.1a2 2 0 0 0-1.9-1.4H8.3a2 2 0 0 0-1.9 1.4L5 15.5Z" />
        <path d="M4 15.5v3h2.2v-1.2h11.6v1.2H20v-3M7.5 14h.01M16.5 14h.01" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      {...common}
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
