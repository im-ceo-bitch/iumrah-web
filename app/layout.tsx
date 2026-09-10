import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "iumrah — Design Preview",
  description: "A clean Apple-like visual direction for iumrah.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
