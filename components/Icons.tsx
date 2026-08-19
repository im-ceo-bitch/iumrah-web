import type { SVGProps } from "react";

type Props = SVGProps<SVGSVGElement>;
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export function MenuIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M5 8h14M5 16h14" /></svg>; }
export function XIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><path d="m6 6 12 12M18 6 6 18" /></svg>; }
export function PinIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>; }
export function CalendarIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>; }
export function PeopleIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><circle cx="9" cy="8" r="3"/><path d="M3 20c.4-4 2.4-6 6-6s5.6 2 6 6"/><circle cx="17" cy="9" r="2.2"/><path d="M16 15c3.2 0 4.7 1.5 5 4"/></svg>; }
export function ChevronIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><path d="m9 6 6 6-6 6"/></svg>; }
export function PlaneIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><path d="m3 13 7-2 4-7c.5-.9 1.8-1.3 2.7-.8.9.5 1.3 1.7.8 2.6L14 11l6 2c1 .3 1.5 1.3 1.2 2.3-.3 1-1.3 1.5-2.3 1.2L13 15l-2 6-2-1 1-6-6 1-1-2Z"/></svg>; }
export function BedIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M3 19v-8M21 19v-6a3 3 0 0 0-3-3H9a4 4 0 0 0-4 4v2h16M3 16h18"/><path d="M7 10V7h4a3 3 0 0 1 3 3"/></svg>; }
export function MessageIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M5 18.5 3.5 21l.7-4A8 8 0 1 1 19 17c-2 2-5 2.7-8 2.4"/></svg>; }
export function SparkIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><path d="m12 3 1.3 4.2L17 9l-3.7 1.8L12 15l-1.3-4.2L7 9l3.7-1.8L12 3Z"/><path d="m19 14 .7 2.3L22 17l-2.3.7L19 20l-.7-2.3L16 17l2.3-.7L19 14Z"/></svg>; }
export function CheckIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><path d="m5 12 4 4 10-10"/></svg>; }
export function SearchIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.2 4.2"/></svg>; }
export function ShieldCheckIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M12 3 5 6v5c0 4.7 2.8 8.2 7 10 4.2-1.8 7-5.3 7-10V6l-7-3Z"/><path d="m8.7 12 2.1 2.1 4.5-4.6"/></svg>; }
export function ArrowUpRightIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M7 17 17 7M8 7h9v9"/></svg>; }
export function RouteIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18h2.2a3 3 0 0 0 3-3V9a3 3 0 0 1 3-3"/></svg>; }
export function GlobeIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.4 2.5 3.7 5.5 3.7 9S14.4 18.5 12 21M12 3C9.6 5.5 8.3 8.5 8.3 12s1.3 6.5 3.7 9"/></svg>; }
export function ArrowRightIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M5 12h14M14 7l5 5-5 5"/></svg>; }
export function LayersIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></svg>; }
export function HomeIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><path d="m3 11 9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1v-9Z"/></svg>; }
export function PackageIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 9h8M8 13h5M8 17h3"/><path d="m16.5 14 .7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z"/></svg>; }
export function BookingIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/><path d="m8 15 2 2 5-5"/></svg>; }
export function HeadsetIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M4 13a8 8 0 0 1 16 0v5a2 2 0 0 1-2 2h-3"/><path d="M4 13v4a2 2 0 0 0 2 2h1v-7H6a2 2 0 0 0-2 1ZM20 13v4a2 2 0 0 1-2 2h-1v-7h1a2 2 0 0 1 2 1Z"/></svg>; }
export function SlidersIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M8 14v6"/></svg>; }
export function UserIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><circle cx="12" cy="8" r="4"/><path d="M4 21c.7-5 3.3-7 8-7s7.3 2 8 7"/></svg>; }
export function MinusIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M5 12h14"/></svg>; }
export function PlusIcon(p: Props) { return <svg viewBox="0 0 24 24" {...base} {...p}><path d="M12 5v14M5 12h14"/></svg>; }
