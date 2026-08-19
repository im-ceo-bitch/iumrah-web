import type { SVGProps } from "react";

type Props = SVGProps<SVGSVGElement>;

// Cupertino-style system icon set. The public component names stay unchanged so
// the UI can be visually upgraded without touching application behaviour.
const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.9,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function MenuIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M4.75 8.25h14.5M4.75 15.75h14.5" /></svg>;
}

export function XIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M6.25 6.25 17.75 17.75M17.75 6.25 6.25 17.75" /></svg>;
}

export function PinIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M12 21s6.55-6.25 6.55-11.55A6.55 6.55 0 1 0 5.45 9.45C5.45 14.75 12 21 12 21Z" /><circle cx="12" cy="9.45" r="2.15" /></svg>;
}

export function CalendarIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><rect x="3.5" y="5.25" width="17" height="15.25" rx="3.25" /><path d="M7.5 3.5v3.25M16.5 3.5v3.25M3.5 9.25h17" /></svg>;
}

export function PeopleIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><circle cx="9" cy="8.1" r="3.05" /><path d="M2.9 19.7c.5-3.9 2.55-5.85 6.1-5.85s5.6 1.95 6.1 5.85" /><circle cx="17.2" cy="9.15" r="2.25" /><path d="M16.05 14.7c3.05-.1 4.75 1.55 5.05 4.3" /></svg>;
}

export function ChevronIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><path d="m9.1 5.75 6.25 6.25-6.25 6.25" /></svg>;
}

export function PlaneIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M3.35 12.8 10 10.55l3.95-6.3c.65-1.05 1.9-1.55 2.75-1.05.85.5 1.05 1.65.45 2.65L14.2 10.7l5.75 1.95c1.05.35 1.55 1.3 1.25 2.15-.3.9-1.3 1.35-2.3 1.1l-5.7-1.45-2.1 6.2-2.05-.95.95-6.15-5.7 1.15-.95-1.9Z" /></svg>;
}

export function BedIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M3.35 19.25V8.8M20.65 19.25v-6.1a3.35 3.35 0 0 0-3.35-3.35H8.75a4.15 4.15 0 0 0-4.15 4.15v2.2h16.05M3.35 16.15h17.3" /><path d="M7.15 9.8V7.15h4.15a3.15 3.15 0 0 1 3.15 3.15" /></svg>;
}

export function MessageIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M20.25 11.25c0 4.55-3.8 8-8.65 8-1.4 0-2.75-.3-3.9-.85l-4.15 1.4 1.5-3.65a7.5 7.5 0 0 1-2-4.9c0-4.55 3.8-8 8.55-8s8.65 3.45 8.65 8Z" /></svg>;
}

export function SparkIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M10.7 2.9c.65 3.05 2.4 4.8 5.45 5.45-3.05.65-4.8 2.4-5.45 5.45-.65-3.05-2.4-4.8-5.45-5.45 3.05-.65 4.8-2.4 5.45-5.45Z" /><path d="M17.6 13.3c.4 1.85 1.45 2.9 3.3 3.3-1.85.4-2.9 1.45-3.3 3.3-.4-1.85-1.45-2.9-3.3-3.3 1.85-.4 2.9-1.45 3.3-3.3Z" /></svg>;
}

export function CheckIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><path d="m4.9 12.35 4.25 4.25L19.2 6.55" /></svg>;
}

export function SearchIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><circle cx="10.65" cy="10.65" r="6.35" /><path d="m15.35 15.35 4.45 4.45" /></svg>;
}

export function ShieldCheckIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M12 2.9 5.15 5.75v5.05c0 4.7 2.75 8.15 6.85 10.25 4.1-2.1 6.85-5.55 6.85-10.25V5.75L12 2.9Z" /><path d="m8.7 11.9 2.15 2.15 4.65-4.7" /></svg>;
}

export function ArrowUpRightIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M6.6 17.4 17.4 6.6M9.15 6.6h8.25v8.25" /></svg>;
}

export function RouteIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><circle cx="6.15" cy="17.85" r="2.45" /><circle cx="17.85" cy="6.15" r="2.45" /><path d="M8.6 17.85h2.1a3.1 3.1 0 0 0 3.1-3.1V9.2a3.05 3.05 0 0 1 3.05-3.05" /></svg>;
}

export function GlobeIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M3.25 12h17.5M12 3c2.25 2.45 3.55 5.55 3.55 9s-1.3 6.55-3.55 9M12 3C9.75 5.45 8.45 8.55 8.45 12s1.3 6.55 3.55 9" /></svg>;
}

export function ArrowRightIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M4.35 12h15.3M14.05 6.4 19.65 12l-5.6 5.6" /></svg>;
}

export function LayersIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><path d="m12 3.5 8.55 4.7L12 12.9 3.45 8.2 12 3.5Z" /><path d="m3.45 12.05 8.55 4.7 8.55-4.7M3.45 15.85 12 20.55l8.55-4.7" /></svg>;
}

export function HomeIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><path d="m3.25 10.7 8.75-7.4 8.75 7.4v8.65a1.35 1.35 0 0 1-1.35 1.35h-5.05v-6.35h-4.7v6.35H4.6a1.35 1.35 0 0 1-1.35-1.35V10.7Z" /></svg>;
}

export function PackageIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><rect x="4.1" y="3.75" width="15.8" height="16.5" rx="3.65" /><path d="M8 8.4h8M8 12.2h5.05M8 16h3.2" /><path d="M16.75 13.8c.3 1.3 1.05 2.05 2.35 2.35-1.3.3-2.05 1.05-2.35 2.35-.3-1.3-1.05-2.05-2.35-2.35 1.3-.3 2.05-1.05 2.35-2.35Z" /></svg>;
}

export function BookingIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><rect x="3.75" y="5.1" width="16.5" height="15.15" rx="3.35" /><path d="M7.6 3.4v3.4M16.4 3.4v3.4M3.75 9.25h16.5" /><path d="m8 14.45 2.15 2.15 5.3-5.25" /></svg>;
}

export function HeadsetIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M4.15 13.05a7.85 7.85 0 0 1 15.7 0v4.5a2.55 2.55 0 0 1-2.55 2.55h-2.2" /><path d="M4.15 13.25v3.85a2.1 2.1 0 0 0 2.1 2.1h.85v-7.9h-.85a2.1 2.1 0 0 0-2.1 1.95ZM19.85 13.25v3.85a2.1 2.1 0 0 1-2.1 2.1h-.85v-7.9h.85a2.1 2.1 0 0 1 2.1 1.95Z" /></svg>;
}

export function SlidersIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M4 7h8.25M16.25 7H20M4 17h3.75M11.75 17H20M12.25 4v6M7.75 14v6" /></svg>;
}

export function UserIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><circle cx="12" cy="7.8" r="3.8" /><path d="M4.15 20.85c.55-4.55 3.2-6.8 7.85-6.8s7.3 2.25 7.85 6.8" /></svg>;
}

export function MinusIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M5 12h14" /></svg>;
}

export function PlusIcon(p: Props) {
  return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M12 5v14M5 12h14" /></svg>;
}
