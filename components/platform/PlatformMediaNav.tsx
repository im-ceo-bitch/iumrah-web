"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Symbol } from "@/components/design/Symbol";
import { useSiteDictionary } from "@/components/site/SiteLocaleProvider";
import styles from "./PlatformMediaNav.module.css";

export type PlatformSection = "platform" | "flights" | "hotels";


const CUPERTINO_TAB_GLYPHS = {
  platform: String.fromCodePoint(0xf7e8), // CupertinoIcons.sparkles
  flights: String.fromCodePoint(0xf4d4), // CupertinoIcons.airplane
  hotels: String.fromCodePoint(0xf588), // CupertinoIcons.bed_double
} as const;

const STORIES = [
  "/iumrah/home/story-01.mp4",
  "/iumrah/home/story-02.mp4",
  "/iumrah/home/story-03.mp4",
  "/iumrah/home/story-04.mp4",
  "/iumrah/home/story-05.mp4",
  "/iumrah/home/story-06.mp4",
] as const;

export function PlatformMediaNav({ active }: { active: PlatformSection }) {
  const t = useSiteDictionary();
  const railRef = useRef<HTMLDivElement | null>(null);
  const videosRef = useRef<Array<HTMLVideoElement | null>>([]);
  const scrollFrame = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    videosRef.current.forEach((video, index) => {
      if (!video) return;
      video.muted = isMuted;
      if (index === activeIndex) void video.play().catch(() => undefined);
      else video.pause();
    });
  }, [activeIndex, isMuted]);

  useEffect(() => () => {
    if (scrollFrame.current !== null) cancelAnimationFrame(scrollFrame.current);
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
    rail.scrollTo({ left: target.offsetLeft - (rail.clientWidth - target.offsetWidth) / 2, behavior: "smooth" });
    setActiveIndex(index);
  }

  function toggleSound() {
    const nextMuted = !isMuted;
    videosRef.current.forEach((video) => {
      if (video) video.muted = nextMuted;
    });
    setIsMuted(nextMuted);
    const activeVideo = videosRef.current[activeIndex];
    if (activeVideo && !nextMuted) void activeVideo.play().catch(() => undefined);
  }

  return (
    <section className={styles.root} aria-label="Iumrah platform">
      <div className={styles.videoStage} aria-label="Iumrah journey stories">
        <div ref={railRef} className={styles.videoRail} onScroll={onScroll}>
          {STORIES.map((src, index) => (
            <div className={styles.videoSlide} key={src} data-active={activeIndex === index ? "true" : "false"}>
              <video
                ref={(node) => { videosRef.current[index] = node; }}
                className={styles.storyVideo}
                src={src}
                autoPlay={index === 0}
                muted={isMuted}
                loop
                playsInline
                preload={index === 0 ? "auto" : "metadata"}
                aria-label={`Iumrah video ${index + 1} of ${STORIES.length}`}
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          className={styles.soundButton}
          onClick={toggleSound}
          aria-label={isMuted ? "Enable video sound" : "Mute video sound"}
          aria-pressed={!isMuted}
        >
          <Symbol name={isMuted ? "speakerSlash" : "speaker"} size={19} />
        </button>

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
      </div>

      <nav className={styles.tabs} aria-label="Iumrah platform sections">
        <Link href="/" className={styles.tab} data-active={active === "platform" ? "true" : "false"} aria-current={active === "platform" ? "page" : undefined}>
          <span className={styles.tabIcon}><span className={styles.cupertinoIcon} aria-hidden="true">{CUPERTINO_TAB_GLYPHS.platform}</span></span>
          <span>Iumrah Platform</span>
        </Link>
        <Link href="/flights" className={styles.tab} data-active={active === "flights" ? "true" : "false"} aria-current={active === "flights" ? "page" : undefined}>
          <span className={styles.tabIcon}><span className={styles.cupertinoIcon} aria-hidden="true">{CUPERTINO_TAB_GLYPHS.flights}</span></span>
          <span>{t.nav.flights}</span>
        </Link>
        <Link href="/hotels" className={styles.tab} data-active={active === "hotels" ? "true" : "false"} aria-current={active === "hotels" ? "page" : undefined}>
          <span className={styles.tabIcon}><span className={styles.cupertinoIcon} aria-hidden="true">{CUPERTINO_TAB_GLYPHS.hotels}</span></span>
          <span>{t.nav.hotels}</span>
        </Link>
      </nav>
    </section>
  );
}
