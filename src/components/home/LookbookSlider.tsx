"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { LOOKBOOK_SLIDES } from "@/data/lookbook";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/ui/Icons";
import { gsap, useGSAP } from "@/lib/gsap";

export function LookbookSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const sliderScopeRef = useRef<HTMLElement>(null);
  const slideStageRef = useRef<HTMLDivElement>(null);

  const totalSlides = LOOKBOOK_SLIDES.length;
  const activeSlide = LOOKBOOK_SLIDES[activeIndex];

  const { contextSafe } = useGSAP({ scope: sliderScopeRef });

  const transitionToSlide = useCallback(
    (nextIdx: number, direction: 1 | -1) => {
      const normalized = (nextIdx + totalSlides) % totalSlides;
      if (normalized === activeIndex) return;

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (reduceMotion || !slideStageRef.current) {
        setActiveIndex(normalized);
        return;
      }

      const animate = contextSafe(() => {
        gsap.to(".lookbook-anim-target", {
          x: direction * -24,
          autoAlpha: 0,
          duration: 0.22,
          ease: "power2.in",
          onComplete: () => {
            setActiveIndex(normalized);
            gsap.fromTo(
              ".lookbook-anim-target",
              { x: direction * 28, autoAlpha: 0 },
              {
                x: 0,
                autoAlpha: 1,
                duration: 0.42,
                stagger: 0.05,
                ease: "power3.out",
              }
            );
          },
        });
      });

      animate();
    },
    [activeIndex, contextSafe, totalSlides]
  );

  useEffect(() => {
    if (isPaused) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      transitionToSlide(activeIndex + 1, 1);
    }, 7000);

    return () => window.clearInterval(timer);
  }, [activeIndex, isPaused, transitionToSlide]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      transitionToSlide(activeIndex + 1, 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      transitionToSlide(activeIndex - 1, -1);
    }
  };

  return (
    <section
      ref={sliderScopeRef}
      onKeyDown={handleKeyDown}
      aria-roledescription="carousel"
      aria-label="Client Style Lookbook and Verified Testimonials"
      className="py-20 sm:py-28 bg-obsidian border-b border-hairline"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Row: Heading + Carousel Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <SectionHeading
            eyebrow="03 // LOOKBOOK & CLIENT VERDICTS"
            title="PROVEN IN THE"
            titleAccent="GROW-OUT"
            description="A precision haircut isn't judged only when you leave the chair—it's judged three weeks later. Inspect recent SoHo client silhouettes and verified reviews."
          />

          {/* Accessible Controls (Prev / Next / Pause) */}
          <div className="flex items-center gap-3 self-start lg:self-end">
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-pressed={isPaused}
              className="min-h-11 px-4 border border-hairline bg-surface font-mono text-xs uppercase tracking-[0.18em] text-muted hover:border-ember hover:text-ink transition-colors cursor-pointer"
            >
              {isPaused ? "Resume Auto" : "Pause Auto"}
            </button>

            <button
              type="button"
              onClick={() => transitionToSlide(activeIndex - 1, -1)}
              aria-label="Previous lookbook slide"
              className="inline-flex h-11 w-11 items-center justify-center border border-hairline bg-surface text-ink hover:border-ember hover:text-ember transition-colors cursor-pointer"
            >
              <ArrowLeftIcon className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => transitionToSlide(activeIndex + 1, 1)}
              aria-label="Next lookbook slide"
              className="inline-flex h-11 w-11 items-center justify-center border border-hairline bg-surface text-ink hover:border-ember hover:text-ember transition-colors cursor-pointer"
            >
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Main Slide Frame */}
        <div
          ref={slideStageRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="border border-hairline bg-surface"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Portrait Column (5 cols) */}
            <div className="lg:col-span-5 relative border-b lg:border-b-0 lg:border-r border-hairline bg-obsidian p-4 sm:p-6">
              <div className="lookbook-anim-target relative aspect-[3/4] w-full overflow-hidden">
                <Image
                  src={activeSlide.image}
                  alt={`${activeSlide.styleName} crafted by ${activeSlide.barberName}`}
                  fill
                  sizes="(max-width: 1024px) 92vw, 38vw"
                  className="object-cover grayscale contrast-125"
                />
                <div className="absolute top-3 left-3 bg-obsidian/90 border border-ember/60 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-ember">
                  {activeSlide.category}
                </div>
              </div>
            </div>

            {/* Right Specs & Verified Testimonial Column (7 cols) */}
            <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
              <div className="lookbook-anim-target flex flex-col gap-6">
                {/* Slide Index & Rating */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-4">
                  <span className="font-mono text-xs uppercase tracking-[0.22em] text-muted tabular-nums">
                    LOOKBOOK PLATE {"//"} {activeSlide.index} OF 0{totalSlides}
                  </span>
                  <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-ember">
                    {activeSlide.rating}
                  </span>
                </div>

                {/* Style Title */}
                <div>
                  <h3 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-ink mb-2">
                    {activeSlide.styleName}
                  </h3>
                  <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
                    ARCHITECTED BY{" "}
                    <span className="text-ink font-semibold">
                      {activeSlide.barberName}
                    </span>
                  </p>
                </div>

                {/* Technical Cut Blueprint Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="border border-hairline bg-obsidian p-3.5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ember mb-1">
                      TAPER / SIDES
                    </p>
                    <p className="text-sm font-medium text-ink">
                      {activeSlide.specs.sides}
                    </p>
                  </div>
                  <div className="border border-hairline bg-obsidian p-3.5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ember mb-1">
                      CROWN / TOP
                    </p>
                    <p className="text-sm font-medium text-ink">
                      {activeSlide.specs.top}
                    </p>
                  </div>
                  <div className="border border-hairline bg-obsidian p-3.5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ember mb-1">
                      STYLING FINISH
                    </p>
                    <p className="text-sm font-medium text-ink">
                      {activeSlide.specs.finish}
                    </p>
                  </div>
                </div>

                {/* Verified Client Testimonial Quote */}
                <blockquote className="border-l-2 border-ember pl-5 py-1">
                  <p className="text-base sm:text-lg italic text-ink/95 leading-relaxed mb-3">
                    &ldquo;{activeSlide.clientQuote}&rdquo;
                  </p>
                  <footer className="font-mono text-xs uppercase tracking-[0.16em] text-muted">
                    — <span className="text-ink">{activeSlide.clientName}</span>,{" "}
                    {activeSlide.clientRole}
                  </footer>
                </blockquote>
              </div>

              {/* Slide Selector Tabs + Direct Barber Booking CTA */}
              <div className="pt-4 border-t border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div
                  role="tablist"
                  aria-label="Select lookbook transformation"
                  className="flex items-center gap-2"
                >
                  {LOOKBOOK_SLIDES.map((slide, idx) => {
                    const selected = idx === activeIndex;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        aria-label={`View slide ${slide.index}: ${slide.styleName}`}
                        onClick={() =>
                          transitionToSlide(idx, idx > activeIndex ? 1 : -1)
                        }
                        className={`min-h-11 min-w-11 px-3 font-mono text-xs font-semibold tabular-nums border transition-colors cursor-pointer ${
                          selected
                            ? "border-ember bg-ember text-obsidian"
                            : "border-hairline bg-obsidian text-muted hover:border-ember hover:text-ink"
                        }`}
                      >
                        {slide.index}
                      </button>
                    );
                  })}
                </div>

                <ButtonLink
                  href={`/contact?barber=${activeSlide.barberSlug}`}
                  variant="primary"
                  size="md"
                >
                  Book With {activeSlide.barberName.split(" ")[0]}
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
