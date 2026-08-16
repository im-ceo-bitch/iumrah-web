import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "iumrah — Personal Umrah packages",
    template: "%s · iumrah",
  },
  description: "Build a personal Umrah package around your dates, route and comfort preferences.",
  applicationName: "iumrah",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "iumrah",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f3" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0b" },
  ],
};

const themeBoot = `
(function(){
  try {
    var choice = localStorage.getItem('iumrah-theme') || 'system';
    var dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = choice === 'system' ? (dark ? 'dark' : 'light') : choice;
  } catch(e) {}
})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeBoot }} /></head>
      <body>{children}</body>
    </html>
  );
}
