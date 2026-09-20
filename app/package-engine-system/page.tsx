import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Package Engine System — iumrah",
  description: "Interactive system presentation of the iumrah AI Package Engine orchestration flow.",
};

export default function PackageEngineSystemPage() {
  return (
    <main
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100dvh",
        overflow: "hidden",
        background: "#020403",
        zIndex: 9999,
      }}
    >
      <iframe
        src="/package-engine-system-demo.html"
        title="iUmrah AI Package Engine — System Demo"
        style={{
          display: "block",
          width: "100%",
          height: "100%",
          border: 0,
          background: "#020403",
        }}
      />
    </main>
  );
}
