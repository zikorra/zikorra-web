"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { label: "Home", href: "/", sectionId: null },
  { label: "Services", href: "/services", sectionId: null },
  { label: "FAQs", href: "/#faq", sectionId: "faq" },
  { label: "Contact Us", href: "/#contact", sectionId: "contact" },
];

export default function HeroNav() {
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState<string | null>(null);

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((link) => link.sectionId).filter(
      (id): id is string => Boolean(id),
    );
    const intersecting = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            intersecting.add(entry.target.id);
          } else {
            intersecting.delete(entry.target.id);
          }
        });
        const current = sectionIds.find((id) => intersecting.has(id));
        setActiveSection(current ?? null);
      },
      { rootMargin: "-40% 0px -50% 0px" },
    );

    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="flex items-center justify-between border-b border-[#EDEFF2] bg-white px-4 py-4 sm:px-10 sm:py-6 md:px-[max(96px,calc((100vw-1680px)/2+96px))]">
      <Link href="/" className="flex items-center gap-2">
        <Image
          src="/icon.png"
          alt=""
          width={36}
          height={36}
          className="h-7 w-7 shrink-0 object-contain sm:h-8 sm:w-8"
        />
        <Image
          src="/icons/zikorra-wordmark.png"
          alt="Zikorra"
          width={1440}
          height={287}
          className="h-4 w-auto object-contain sm:h-[18px]"
        />
      </Link>

      <nav aria-label="Main navigation" className="flex items-center gap-3 sm:gap-10">
        {NAV_LINKS.map((link) => {
          const isActive = link.sectionId
            ? activeSection === link.sectionId
            : link.href === "/"
              ? pathname === "/" && activeSection === null
              : pathname.startsWith(link.href);
          return (
            <Link
              key={link.label}
              href={link.href}
              className={`${link.href === "/" ? "max-sm:hidden " : ""}text-sm leading-5 font-medium transition-colors hover:text-[#0B1220] sm:text-[17px] sm:leading-6 ${
                isActive ? "text-[#0C6CF2]" : "text-[#6B6B6B]"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
