"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  SERVICE_CATEGORIES,
  SERVICES,
  type ServiceCategoryId,
} from "@/data/services";
import { ArrowUpRightIcon, ClockIcon } from "@/components/ui/Icons";

type FilterValue = "all" | ServiceCategoryId;

export function ServiceMenuTabs() {
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");
  const menuRef = useRef<HTMLElement>(null);
  const didMountRef = useRef(false);

  const visibleCategories =
    activeFilter === "all"
      ? SERVICE_CATEGORIES
      : SERVICE_CATEGORIES.filter((cat) => cat.id === activeFilter);

  // Re-animate rows cleanly via WAAPI using V3 barber tokens ONLY when user switches category tabs
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }

    const root = menuRef.current;
    if (!root) return;

    const rows = Array.from(
      root.querySelectorAll<HTMLElement>(".service-menu-row")
    );

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      rows.forEach((row) => {
        if (row.hasAttribute("data-crosshairs")) {
          row.setAttribute("data-locked", "true");
        }
      });
      return;
    }

    const animations: Animation[] = [];

    rows.forEach((row, idx) => {
      const delay = Math.min(idx, 5) * 90;
      const anim = row.animate(
        [
          { opacity: 0, transform: "translate3d(0, 20px, 0)" },
          { opacity: 1, transform: "translate3d(0, 0, 0)" },
        ],
        {
          duration: 520,
          delay,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "both",
        }
      );
      if (row.hasAttribute("data-crosshairs")) {
        window.setTimeout(() => {
          row.setAttribute("data-locked", "true");
        }, delay + 260);
      }
      anim.onfinish = () => {
        anim.cancel();
      };
      animations.push(anim);
    });

    return () => {
      for (const a of animations) a.cancel();
    };
  }, [activeFilter]);

  return (
    <section
      ref={menuRef}
      className="relative overflow-x-clip py-16 sm:py-24 bg-obsidian border-b border-hairline"
    >
      {/* Opposing Architectural Ghost Watermarks (aria-hidden, contain: paint, zero overflow) */}
      <div aria-hidden="true" className="watermark-stage">
        <span
          data-watermark="true"
          data-watermark-dir="-1"
          className="watermark-word top-10 right-4"
        >
          CRAFT
        </span>
        <span
          data-watermark="true"
          data-watermark-dir="1"
          className="watermark-word bottom-12 left-4"
        >
          PRECISION
        </span>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Interactive Filter Tab Bar */}
        <div
          role="tablist"
          aria-label="Filter services by category"
          data-anim-group="service-tabs"
          data-razor-line="dark"
          className="flex flex-wrap items-center gap-2.5 pb-10 border-b border-hairline"
        >
          <button
            type="button"
            role="tab"
            data-anim="enter"
            aria-selected={activeFilter === "all"}
            onClick={() => setActiveFilter("all")}
            className={`anim-btn min-h-11 px-5 font-mono text-xs uppercase tracking-[0.18em] border cursor-pointer ${
              activeFilter === "all"
                ? "bg-ember border-ember text-obsidian font-bold"
                : "bg-surface border-hairline text-muted hover:border-ember hover:text-ink"
            }`}
          >
            All Rituals ({SERVICES.length})
          </button>

          {SERVICE_CATEGORIES.map((category) => {
            const count = SERVICES.filter(
              (s) => s.category === category.id
            ).length;
            const isSelected = activeFilter === category.id;

            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                data-anim="enter"
                aria-selected={isSelected}
                onClick={() => setActiveFilter(category.id)}
                className={`anim-btn min-h-11 px-5 font-mono text-xs uppercase tracking-[0.18em] border cursor-pointer ${
                  isSelected
                    ? "bg-ember border-ember text-obsidian font-bold"
                    : "bg-surface border-hairline text-muted hover:border-ember hover:text-ink"
                }`}
              >
                {category.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Categorized Service Sections */}
        <div className="flex flex-col gap-16 pt-12">
          {visibleCategories.map((category) => {
            const items = SERVICES.filter((s) => s.category === category.id);

            return (
              <div
                key={category.id}
                id={category.id}
                data-anim-group={`cat-${category.id}`}
                className="scroll-mt-28"
              >
                {/* Category Header */}
                <div
                  data-anim="enter"
                  data-razor-line="dark"
                  className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-6 border-b border-hairline"
                >
                  <div>
                    <span className="font-mono text-xs uppercase tracking-[0.22em] text-ember block mb-2">
                      SECTION {category.code} {"//"} {items.length} OPTIONS
                    </span>
                    <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-ink">
                      {category.label}
                    </h2>
                  </div>
                  <p className="text-sm text-muted max-w-md">
                    {category.summary}
                  </p>
                </div>

                {/* Service Rows */}
                <div className="grid grid-cols-1 gap-4">
                  {items.map((service) => (
                    <article
                      key={service.id}
                      data-anim="enter"
                      data-velocity-skew="true"
                      data-crosshairs={
                        service.id === "architectural-cut" ||
                        service.id === "hot-towel-straight-shave"
                          ? "true"
                          : undefined
                      }
                      className="service-menu-row anim-row-highlight group relative border border-hairline bg-surface p-6 sm:p-8 hover:border-ember focus-within:border-ember"
                    >
                      <div className="service-row-shift relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="max-w-2xl">
                          <div className="flex flex-wrap items-center gap-3 mb-2">
                            <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-ink">
                              <span className="mask-inline-clip">
                                <span
                                  data-anim="mask-up"
                                  className="mask-inline-inner"
                                >
                                  {service.name}
                                </span>
                              </span>
                            </h3>
                            <span
                              data-anim="card-media"
                              className="inline-flex items-center gap-1.5 border border-hairline bg-obsidian px-2.5 py-1 font-mono text-[11px] text-muted tabular-nums"
                            >
                              <ClockIcon className="h-3 w-3 text-ember" />
                              {service.duration}
                            </span>
                            {service.tag && (
                              <span className="border border-ember/50 bg-ember/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ember">
                                {service.tag}
                              </span>
                            )}
                          </div>
                          <p className="text-sm sm:text-base text-muted leading-relaxed">
                            {service.description}
                          </p>
                        </div>

                        {/* Right Price + Select CTA (Price masked 60ms after name; static numerals) */}
                        <div className="flex items-center justify-between lg:justify-end gap-6 pt-4 lg:pt-0 border-t lg:border-t-0 border-hairline shrink-0">
                          <div className="text-left lg:text-right">
                            <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                              CHAIR RATE
                            </span>
                            <span className="font-mono text-3xl font-bold text-ember tabular-nums">
                              <span className="mask-inline-clip">
                                <span
                                  data-anim="mask-up"
                                  data-anim-delay="60"
                                  className="mask-inline-inner"
                                >
                                  ${service.price}
                                </span>
                              </span>
                            </span>
                          </div>

                          <Link
                            href={`/contact?service=${service.id}`}
                            className="anim-btn anim-btn-primary inline-flex items-center gap-2 min-h-11 px-5 border border-hairline bg-obsidian font-display text-xs font-bold uppercase tracking-[0.16em] text-ink group-hover:border-ember group-hover:bg-ember group-hover:text-obsidian"
                          >
                            <span className="relative z-10">Book Ritual</span>
                            <ArrowUpRightIcon className="anim-btn-arrow relative z-10 h-4 w-4" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
