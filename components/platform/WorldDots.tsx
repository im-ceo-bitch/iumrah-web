"use client";

import { useEffect, useRef } from "react";
import styles from "./WorldDots.module.css";

/** Densified iOS atlas (20,104 dots); port of IumrahWorldDotsShaders.metal.
 * The low-resolution luminance field is multiplied into the full-resolution
 * atlas. The geographic dot positions never move. No network animation/video.
 */
export function WorldDots({ opacity = 0.33, speed = 0.56, intensity = 0.78, variant = "hero" }: { opacity?: number; speed?: number; intensity?: number; variant?: "hero" | "capsule" | "footer" }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const target = canvas.current;
    const ctx = target?.getContext("2d");
    if (!target || !ctx) return;
    const atlas = new window.Image();
    const field = document.createElement("canvas");
    field.width = 128; field.height = 64;
    const fc = field.getContext("2d");
    if (!fc) return;
    const pixels = fc.createImageData(field.width, field.height);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let loaded = false, visible = true, frame = 0, last = -Infinity, stopped = false;
    const start = performance.now();
    const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
    function paint(now: number) {
      if (!loaded || stopped) return;
      const time = motion.matches ? 0 : ((now - start) / 1000) % 3600;
      const m = time * speed;
      const amount = motion.matches ? 0 : clamp(intensity, 0, 1);
      for (let y = 0; y < field.height; y++) {
        const uy = y / (field.height - 1);
        const bend = .17 * Math.sin(uy * 8.5 + m * .23) + .053 * Math.cos(uy * 17 - m * .13);
        for (let x = 0; x < field.width; x++) {
          const ux = x / (field.width - 1);
          const wave = Math.sin((ux * 1.72 - m * .14 + bend) * Math.PI * 2);
          const breathing = .5 + .5 * Math.sin((ux * .8 + uy * .4) * 9.1 - m * .44);
          const light = clamp(.46 + .51 * Math.max(wave, 0) ** 3 - .30 * Math.max(-wave, 0) ** 2 + .048 * breathing, .18, 1);
          const i = (y * field.width + x) * 4;
          pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = 255;
          pixels.data[i + 3] = Math.round(255 * (.67 * (1 - amount) + light * amount) * clamp(opacity, 0, 1));
        }
      }
      fc!.putImageData(pixels, 0, 0);
      ctx!.clearRect(0, 0, target!.width, target!.height);
      ctx!.globalCompositeOperation = "source-over";
      ctx!.drawImage(atlas, 0, 0, target!.width, target!.height);
      ctx!.globalCompositeOperation = "destination-in";
      ctx!.drawImage(field, 0, 0, target!.width, target!.height);
      ctx!.globalCompositeOperation = "source-over";
      target!.dataset.ready = "true";
    }
    function tick(now: number) {
      frame = 0;
      if (stopped || !visible || document.hidden || motion.matches) return;
      if (now - last >= 1000 / 30) { paint(now); last = now; }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      if (!loaded || stopped || !visible || document.hidden) return;
      paint(performance.now());
      if (!motion.matches) frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(target);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    atlas.onload = () => { loaded = true; sync(); };
    atlas.src = "/iumrah/brand/world-dots-dense.png";
    return () => { stopped = true; cancelAnimationFrame(frame); observer.disconnect(); document.removeEventListener("visibilitychange", sync); motion.removeEventListener("change", sync); atlas.onload = null; };
  }, [opacity, speed, intensity]);
  return <div className={styles.world} data-variant={variant} aria-hidden="true"><canvas ref={canvas} className={styles.canvas} width={1600} height={800} /></div>;
}
