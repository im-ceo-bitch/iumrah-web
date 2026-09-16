"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import styles from "./ConfiguratorSystemPage.module.css";

type NetworkNode = { icon: SymbolName; title: string };

type Point = { x: number; y: number };

function cubicPoint(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const clamped = Math.min(1, Math.max(0, t));
  const mt = 1 - clamped;
  return {
    x: mt * mt * mt * p0.x + 3 * mt * mt * clamped * p1.x + 3 * mt * clamped * clamped * p2.x + clamped * clamped * clamped * p3.x,
    y: mt * mt * mt * p0.y + 3 * mt * mt * clamped * p1.y + 3 * mt * clamped * clamped * p2.y + clamped * clamped * clamped * p3.y,
  };
}

function smoothstep(value: number) {
  const x = Math.min(1, Math.max(0, value));
  return x * x * (3 - 2 * x);
}

function positiveRemainder(value: number, modulus: number) {
  const result = value % modulus;
  return result < 0 ? result + modulus : result;
}

function anchor(from: Point, toward: Point, radius: number): Point {
  const dx = toward.x - from.x;
  const dy = toward.y - from.y;
  const distance = Math.max(1, Math.hypot(dx, dy));
  return { x: from.x + (dx / distance) * radius, y: from.y + (dy / distance) * radius };
}

function controls(from: Point, to: Point, width: number): [Point, Point] {
  const isLeft = to.x < from.x;
  const horizontal = Math.abs(to.x - from.x);
  const bend = Math.min(horizontal * 0.52, width * 0.18);
  return [
    { x: from.x + (isLeft ? -bend : bend), y: from.y },
    { x: to.x + (isLeft ? bend * 0.38 : -bend * 0.38), y: to.y },
  ];
}

function networkPoints(width: number, height: number): Point[] {
  const left = width * 0.13;
  const right = width * 0.87;
  return [
    { x: left, y: height * 0.13 },
    { x: left, y: height * 0.37 },
    { x: left, y: height * 0.63 },
    { x: left, y: height * 0.87 },
    { x: right, y: height * 0.13 },
    { x: right, y: height * 0.37 },
    { x: right, y: height * 0.63 },
    { x: right, y: height * 0.87 },
  ];
}

export function ConfiguratorNetwork({ nodes }: { nodes: NetworkNode[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let frame = 0;
    let width = 0;
    let height = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (timestamp: number) => {
      context.clearRect(0, 0, width, height);
      const center = { x: width * 0.5, y: height * 0.5 };
      const points = networkPoints(width, height);
      const phase = reducedMotion.matches ? 0.34 : ((timestamp / 1000) % 4.2) / 4.2;

      points.forEach((point, index) => {
        const from = anchor(center, point, 50);
        const to = anchor(point, center, 27);
        const [control1, control2] = controls(from, to, width);
        const path = new Path2D();
        path.moveTo(from.x, from.y);
        path.bezierCurveTo(control1.x, control1.y, control2.x, control2.y, to.x, to.y);

        context.lineWidth = 1;
        context.strokeStyle = "rgba(255,255,255,.07)";
        context.stroke(path);
        context.lineWidth = 1.25;
        context.strokeStyle = "rgba(92,61,224,.19)";
        context.stroke(path);

        const local = positiveRemainder(phase + index * 0.117, 1);
        const eased = smoothstep(local);
        for (let trailIndex = 0; trailIndex < 7; trailIndex += 1) {
          const trailT = Math.max(0, eased - trailIndex * 0.021);
          const p = cubicPoint(from, control1, control2, to, trailT);
          const decay = 1 - trailIndex / 7;
          const radius = 1.7 + 2.3 * decay;
          const opacity = 0.13 + 0.76 * decay;
          const glow = context.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius * 2.4);
          glow.addColorStop(0, `rgba(92,61,224,${opacity * 0.18})`);
          glow.addColorStop(1, "rgba(92,61,224,0)");
          context.fillStyle = glow;
          context.beginPath();
          context.arc(p.x, p.y, radius * 2.4, 0, Math.PI * 2);
          context.fill();
          context.fillStyle = `rgba(168,135,255,${opacity})`;
          context.beginPath();
          context.arc(p.x, p.y, radius * 0.48, 0, Math.PI * 2);
          context.fill();
        }

        const returnPhase = positiveRemainder(phase * 0.78 + 0.52 + index * 0.083, 1);
        const back = cubicPoint(from, control1, control2, to, 1 - smoothstep(returnPhase));
        context.fillStyle = "rgba(158,120,252,.52)";
        context.beginPath();
        context.arc(back.x, back.y, 1.4, 0, Math.PI * 2);
        context.fill();
      });

      const corePulse = 0.5 + 0.5 * Math.sin(phase * Math.PI * 2);
      const radius = 48 + corePulse * 10;
      const gradient = context.createRadialGradient(center.x, center.y, 0, center.x, center.y, radius);
      gradient.addColorStop(0, "rgba(84,54,204,.12)");
      gradient.addColorStop(1, "rgba(84,54,204,0)");
      context.fillStyle = gradient;
      context.beginPath();
      context.arc(center.x, center.y, radius, 0, Math.PI * 2);
      context.fill();

      frame = window.requestAnimationFrame(draw);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    frame = window.requestAnimationFrame(draw);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className={styles.networkStage} ref={stageRef} aria-label="Iumrah Configurator">
      <canvas className={styles.networkCanvas} ref={canvasRef} aria-hidden="true" />
      {nodes.slice(0, 8).map((node, index) => (
        <div className={styles.networkNode} data-index={index} key={`${node.title}-${index}`}>
          <span className={styles.nodeIcon}><Symbol name={node.icon} size={17} /></span>
          <span className={styles.nodeLabel}>{node.title}</span>
        </div>
      ))}
      <div className={styles.networkHub}>
        <span className={styles.hubGlow} aria-hidden="true" />
        <Image src="/iumrah-logo-brand-white.png" alt="Iumrah Project" width={856} height={334} className={styles.hubLogo} />
      </div>
    </div>
  );
}
