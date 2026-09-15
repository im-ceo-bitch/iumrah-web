import { execFileSync } from "node:child_process";
import type { NextConfig } from "next";

// HARD DESIGN GATE: every Next.js dev/build/OpenNext invocation validates the
// Iumrah public UI contract before Next loads the application configuration.
// Do not remove this call to make a page compile; fix the page instead.
execFileSync(process.execPath, ["scripts/design-guard.mjs"], {
  cwd: process.cwd(),
  stdio: "inherit",
});

const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;
