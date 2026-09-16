"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./HomePage.module.css";

const STORIES = [
  "/iumrah/home/story-01.mp4",
  "/iumrah/home/story-02.mp4",
  "/iumrah/home/story-03.mp4",
] as const;

export function HomeVideoCarousel() {
  const railRef = useRef<HTMLDivElement | null>(null);
  const videosRef = useRef<Array<HTMLVideoElement | null>>([]);
  const scrollFrame = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    videosRef.current.forEach((video, index) => {
      if (!video) return;
      video.muted = true;
      if (index === activeIndex) {
        void video.play().catch(() => undefined);
      } else {
        video.pause();
      }
    });
  }, [activeIndex]);

  useEffect(() => {
    return () => {
      if (scrollFrame.current !== null) cancelAnimationFrame(scrollFrame.current);
    };
  }, []);

  function syncActiveSlide() {
    const rail = railRef.current;
    if (!rail) return;
    const railCenter = rail.scrollLeft + rail.clientWidth / 2;
    let next = 0;
    let distance = Number.POSITIVE_INFINITY;

    Array.from(rail.children).forEach((child, index) => {
      const element = child as HTMLElement;
      const center = element.offsetLeft + element.offsetWidth / 2;
      const candidate = Math.abs(center - railCenter);
      if (candidate < distance) {
        distance = candidate;
        next = index;
      }
    });

    setActiveIndex((current) => (current === next ? current : next));
  }

  function onScroll() {
    if (scrollFrame.current !== null) cancelAnimationFrame(scrollFrame.current);
    scrollFrame.current = requestAnimationFrame(syncActiveSlide);
  }

  function goTo(index: number) {
    const rail = railRef.current;
    const target = rail?.children.item(index) as HTMLElement | null;
    if (!rail || !target) return;
    target.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    setActiveIndex(index);
  }

  return (
    <section className={styles.videoStage} aria-label="Iumrah journey stories">
      <div ref={railRef} className={styles.videoRail} onScroll={onScroll}>
        {STORIES.map((src, index) => (
          <div className={styles.videoSlide} key={src} data-active={activeIndex === index ? "true" : "false"}>
            <video
              ref={(node) => { videosRef.current[index] = node; }}
              className={styles.storyVideo}
              src={src}
              autoPlay={index === 0}
              muted
              loop
              playsInline
              preload={index === 0 ? "auto" : "metadata"}
              aria-label={`Iumrah video ${index + 1} of ${STORIES.length}`}
            />
          </div>
        ))}
      </div>

      <div className={styles.videoIndicator} aria-label="Video pages">
        {STORIES.map((src, index) => (
          <button
            key={src}
            type="button"
            className={styles.videoDot}
            data-active={activeIndex === index ? "true" : "false"}
            onClick={() => goTo(index)}
            aria-label={`Open video ${index + 1}`}
            aria-current={activeIndex === index ? "true" : undefined}
          />
        ))}
      </div>
    </section>
  );
}
