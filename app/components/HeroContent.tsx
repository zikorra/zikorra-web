"use client";

import { useState } from "react";
import Image from "next/image";
import { CATEGORIES } from "./categoriesData";
import HeroVideo from "./HeroVideo";
import styles from "./Hero.module.css";

const QUICK_CATEGORIES = ["Plumber", "Electrician", "Cleaner", "Carpenter"].map(
  (label) => CATEGORIES.find((category) => category.label === label)!,
);

const AUDIENCES = {
  customer: {
    label: "Customer",
    description: "Find plumbers, electricians, cleaners and more",
    video: "/videos/hero/hero-service-02.mp4",
  },
  artisan: {
    label: "Artisan",
    description: "Get matched with customers who need your skills",
    video: "/videos/hero/hero-service-01.mp4",
  },
} as const;

type Audience = keyof typeof AUDIENCES;

export default function HeroContent() {
  const [audience, setAudience] = useState<Audience>("customer");

  const keys = Object.keys(AUDIENCES) as Audience[];

  return (
    <>
      {keys.map((key) => (
        <HeroVideo
          key={key}
          src={AUDIENCES[key].video}
          className={audience === key ? styles.videoActive : undefined}
        />
      ))}
      <div className={styles.overlay} aria-hidden="true" />
      <div className={styles.content}>
        <div className={styles.toggle} role="group" aria-label="I am a">
          {keys.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={audience === key}
              className={audience === key ? styles.toggleActive : undefined}
              onClick={() => setAudience(key)}
            >
              {AUDIENCES[key].label}
            </button>
          ))}
        </div>
        <h1 className={styles.heading}>
          Nigeria’s Managed Home &amp; Property Service Platform
        </h1>
        <p className={styles.description} aria-live="polite">
          {AUDIENCES[audience].description}
        </p>
        <a href="#waitlist" className={styles.cta}>
          Get Started
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="m9 6 6 6-6 6"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>
        <ul className={styles.categories} aria-label="Home services">
          {QUICK_CATEGORIES.map(({ icon, label }) => (
            <li key={label}>
              <Image
                src={`/icons/categories/${icon}.svg`}
                alt=""
                width={20}
                height={20}
              />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
