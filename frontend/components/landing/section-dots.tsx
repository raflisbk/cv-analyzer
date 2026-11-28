"use client";

import { useEffect, useState } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import { goTo } from "@/components/landing/scroll-lock/go-to";

/* Fixed dot navigation on the right edge (scroll-spy section pagination,
   the cloudstudio.es-style pager): one dot per landing section, the dot
   whose section crosses the viewport's vertical center is active, clicking
   a dot scrolls to its section.
   Deliberately slim: dots only (~10px rail at the extreme edge) so it never
   fights section content for space — labels are absolutely positioned and
   appear on hover, taking no layout width. The rail uses
   mix-blend-difference with cream dots so it stays legible over both the
   cream and the dark sections without tracking section themes manually. */

const SECTIONS = [
  { id: "hero" },
  { id: "products" },
  { id: "report" },
  { id: "features" },
  { id: "how" },
  { id: "inside" },
  { id: "faq" },
  { id: "start" },
];

export default function SectionDots() {
  const { t } = useT();
  const [activeId, setActiveId] = useState<string>(SECTIONS[0].id);
  const [footerVisible, setFooterVisible] = useState(false);

  const scrollToSection = (id: string) => {
    if (goTo(id)) {
      return;
    }
    const section = document.getElementById(id);
    if (!section) {
      return;
    }
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    section.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      // A section is "active" while it overlaps the viewport's center line
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 },
    );
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) {
        observer.observe(el);
      }
    });
    const footer = document.getElementById("footer");
    const footerObserver = new IntersectionObserver(
      ([entry]) => setFooterVisible(entry.isIntersecting),
      { rootMargin: "-30% 0px -30% 0px" },
    );
    if (footer) {
      footerObserver.observe(footer);
    }
    return () => {
      observer.disconnect();
      footerObserver.disconnect();
    };
  }, []);

  return (
    <nav
      aria-label={t("landing.dots.label")}
      className={`fixed right-2.5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-1 lg:flex ${
        footerVisible ? "invisible" : ""
      }`}
      style={{ mixBlendMode: "difference" }}
    >
      {SECTIONS.map(({ id }) => {
        const active = activeId === id;
        return (
          <button
            key={id}
            type="button"
            aria-label={t(`landing.dots.${id}`)}
            aria-current={active ? "true" : undefined}
            onClick={() => scrollToSection(id)}
            className="group relative flex min-h-11 min-w-11 items-center justify-center p-1"
          >
            {/* Hover label — absolutely positioned so the rail itself stays
                ~10px wide and never claims layout space from the sections */}
            <span
              className="pointer-events-none absolute right-full top-1/2 mr-2 -translate-y-1/2 whitespace-nowrap text-[9px] font-bold uppercase tracking-[0.25em] text-[#F5F2D8] opacity-0 transition-opacity duration-200 group-hover:opacity-60"
              aria-hidden="true"
            >
              {t(`landing.dots.${id}`)}
            </span>
            <span
              className={`block w-2 rounded-full border border-[#F5F2D8] transition-all duration-300 ${
                active
                  ? "h-5 bg-[#F5F2D8]"
                  : "h-2 bg-transparent group-hover:bg-[#F5F2D8]/40"
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
}
