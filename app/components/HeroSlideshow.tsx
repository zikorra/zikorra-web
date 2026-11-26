"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Hero.module.css";

/**
 * Background video slideshow: plays each clip once, then crossfades to the next.
 * Only the active clip plays; the rest stay paused so just one video decodes at a time.
 */
export default function HeroSlideshow({ sources }: { sources: readonly string[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLVideoElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const visible = useRef(false);

  useEffect(() => {
    const videos = refs.current;
    const current = videos[active];
    if (!current) return;

    function play() {
      if (!current || !visible.current || document.hidden) return;
      current.muted = true;
      current.defaultMuted = true;
      current.playsInline = true;
      void current.play().catch(() => { /* Retry on visibility or a user gesture. */ });
    }
    function next() {
      setActive((i) => (i + 1) % sources.length);
    }

    videos.forEach((video, i) => {
      if (video && i !== active) video.pause();
    });
    current.currentTime = 0;
    // Warm up the following clip so the crossfade has a frame ready.
    const upcoming = videos[(active + 1) % sources.length];
    if (upcoming && upcoming !== current) upcoming.preload = "auto";

    const observer = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      if (visible.current) play(); else current.pause();
    }, { threshold: 0.1 });
    if (containerRef.current) observer.observe(containerRef.current);

    play();
    current.addEventListener("canplay", play);
    current.addEventListener("ended", next);
    document.addEventListener("visibilitychange", play);
    document.addEventListener("touchend", play, { passive: true });
    document.addEventListener("click", play);
    return () => {
      observer.disconnect();
      current.removeEventListener("canplay", play);
      current.removeEventListener("ended", next);
      document.removeEventListener("visibilitychange", play);
      document.removeEventListener("touchend", play);
      document.removeEventListener("click", play);
    };
  }, [active, sources.length]);

  return (
    <div ref={containerRef} className={styles.slideshow} aria-hidden="true">
      {sources.map((src, i) => (
        <video
          key={src}
          ref={(el) => { refs.current[i] = el; }}
          src={src}
          muted
          playsInline
          // A single clip has nothing to advance to, so it loops instead.
          loop={sources.length === 1}
          preload={i === 0 ? "auto" : "metadata"}
          className={`${styles.video} ${i === active ? styles.videoActive : ""}`}
          tabIndex={-1}
        />
      ))}
    </div>
  );
}
