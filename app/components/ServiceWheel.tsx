"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  BrushCleaning,
  Cctv,
  Flame,
  Hammer,
  PaintRoller,
  Shirt,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import styles from "./ServiceCategories.module.css";

export type WheelService = { label: string; slug: string; href: string };

/** The API has no icons yet, so each service is matched to one by its slug. */
const LOOKS: { match: RegExp; icon: LucideIcon; color: string }[] = [
  { match: /paint/, icon: PaintRoller, color: "painting" },
  { match: /electric/, icon: Zap, color: "electrical" },
  { match: /plumb/, icon: Wrench, color: "plumbing" },
  { match: /clean/, icon: BrushCleaning, color: "cleaning" },
  { match: /carpent/, icon: Hammer, color: "carpentry" },
  { match: /weld/, icon: Flame, color: "electrical" },
  { match: /cctv/, icon: Cctv, color: "painting" },
  { match: /laundry|iron/, icon: Shirt, color: "plumbing" },
];
const COLORS = ["painting", "electrical", "plumbing", "cleaning", "carpentry"];

function look(slug: string, index: number) {
  return (
    LOOKS.find(({ match }) => match.test(slug)) ?? {
      icon: Wrench,
      color: COLORS[index % COLORS.length],
    }
  );
}

/** Rows are shown at once; the middle one is the focus. */
const VISIBLE = 5;
const CENTER = (VISIBLE - 1) / 2;
/** Time each service rests in the centre, plus the time to roll to the next. */
const HOLD_MS = 1900;
const MOVE_MS = 750;
const STEP_MS = HOLD_MS + MOVE_MS;
/** How far rows bow out to the right as they move away from the centre. */
const CURVE_PX = 7;

function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/** Arc offset and scale for a row `distance` rows away from the centre. */
function placement(distance: number) {
  const d = Math.abs(distance);
  return `translateX(${(CURVE_PX * d * d).toFixed(2)}px) scale(${(1 - 0.06 * Math.min(d, 2)).toFixed(3)})`;
}

export default function ServiceWheel({ services }: { services: WheelService[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const count = services.length;
  // Enough copies to fill the window past the last service, so the wheel
  // can wrap without a visible seam however few services there are.
  const copies = Math.ceil((VISIBLE + 1) / count) + 1;
  const rows = Array.from({ length: copies }, () => services.map((service, i) => ({
    ...service,
    ...look(service.slug, i),
  }))).flat();

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const items = Array.from(list.children) as HTMLElement[];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previous = 0;
    let elapsed = 0;
    let visible = false;
    // Hold still while someone is pointing at or tabbing through the wheel,
    // so they can click a service instead of chasing it.
    let hovered = false;
    let focused = false;
    const onEnter = () => { hovered = true; };
    const onLeave = () => { hovered = false; };
    const onFocusIn = () => { focused = true; };
    const onFocusOut = (event: FocusEvent) => {
      focused = list.contains(event.relatedTarget as Node | null);
    };
    list.addEventListener("pointerenter", onEnter);
    list.addEventListener("pointerleave", onLeave);
    list.addEventListener("focusin", onFocusIn);
    list.addEventListener("focusout", onFocusOut);
    let pitch = 0;
    let rendered = -1;
    const measure = () => {
      pitch = items[1].offsetTop - items[0].offsetTop;
      rendered = -1;
    };
    const resize = new ResizeObserver(measure);
    resize.observe(list);

    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer.observe(list);

    function render(rowOffset: number) {
      if (rowOffset === rendered) return;
      rendered = rowOffset;
      list!.style.transform = `translateY(${(-rowOffset * pitch).toFixed(2)}px)`;
      items.forEach((item, i) => {
        item.style.transform = placement(i - rowOffset - CENTER);
      });
    }

    function tick(now: number) {
      const delta = previous ? Math.min(now - previous, 50) : 0;
      previous = now;
      if (!motion.matches && visible && !hovered && !focused && !document.hidden) elapsed += delta;
      const step = Math.floor(elapsed / STEP_MS);
      const progress = Math.max(0, (elapsed % STEP_MS) - HOLD_MS) / MOVE_MS;
      render(((step + easeInOut(Math.min(progress, 1))) % count));
      frame = requestAnimationFrame(tick);
    }

    function reset() {
      if (motion.matches) { elapsed = 0; render(0); }
    }
    motion.addEventListener("change", reset);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      motion.removeEventListener("change", reset);
      list.removeEventListener("pointerenter", onEnter);
      list.removeEventListener("pointerleave", onLeave);
      list.removeEventListener("focusin", onFocusIn);
      list.removeEventListener("focusout", onFocusOut);
    };
  }, [count]);

  return (
    <div className={styles.wheel}>
      <ul ref={listRef} className={styles.services} aria-label="Services available on Zikorra">
        {rows.map(({ label, slug, href, icon: Icon, color }, i) => (
          <li
            key={`${slug}-${i}`}
            className={styles.service}
            aria-hidden={i >= count || undefined}
            style={{ transform: placement(i - CENTER) }}
          >
            {/* Repeat copies are hidden from screen readers and skipped by Tab. */}
            <Link href={href} className={styles.link} tabIndex={i >= count ? -1 : undefined}>
              <span className={`${styles.icon} ${styles[color]}`}>
                <Icon aria-hidden="true" strokeWidth={2.25} />
              </span>
              <span className={styles.label}>{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
