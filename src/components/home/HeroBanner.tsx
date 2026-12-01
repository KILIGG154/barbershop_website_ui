"use client";

import { useRef } from "react";
import Image from "next/image";
import { BRAND } from "@/config/brand";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { gsap, useGSAP } from "@/lib/gsap";

export function HeroBanner() {
  const heroRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          motionOk: "(prefers-reduced-motion: no-preference)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { reduceMotion } = context.conditions ?? {};
          if (reduceMotion) {
            gsap.set(
              [".hero-eyebrow", ".hero-line", ".hero-copy", ".hero-cta", ".hero-frame", ".hero-stat"],
              { autoAlpha: 1, y: 0, scale: 1 }
            );
            return;
          }

          const tl = gsap.timeline({
            defaults: { ease: "power3.out" },
          });

          tl.fromTo(
            ".hero-eyebrow",
            { y: 18, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.55 }
          )
            .fromTo(
              ".hero-line",
              { yPercent: 105, autoAlpha: 0 },
              { yPercent: 0, autoAlpha: 1, duration: 0.78, stagger: 0.1 },
              "-=0.3"
            )
            .fromTo(
              ".hero-copy",
              { y: 20, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 0.6 },
              "-=0.4"
            )
            .fromTo(
              ".hero-cta",
              { y: 16, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.08 },
              "-=0.35"
            )
            .fromTo(
              ".hero-frame",
              { scale: 0.96, autoAlpha: 0 },
              { scale: 1, autoAlpha: 1, duration: 0.9, ease: "expo.out" },
              0.15
            )
            .fromTo(
              ".hero-stat",
              { y: 14, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 0.45, stagger: 0.07 },
              "-=0.45"
            );
        }
      );
    },
    { scope: heroRef }
  );

  return (
    <section
      ref={heroRef}
      className="relative min-h-[calc(100dvh-5rem)] flex items-center border-b border-hairline bg-obsidian bg-architectural-grid overflow-hidden"
    >
      {/* Subtle Top-Right Kinetic Accent Line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-1 w-1/3 bg-ember"
      />

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Typography Zone (7 cols) */}
          <div className="lg:col-span-7 flex flex-col items-start">
            {/* Zone 1: Live Status Eyebrow */}
            <div className="hero-eyebrow inline-flex items-center gap-3 border border-hairline bg-surface px-3.5 py-2 mb-6 sm:mb-8">
              <span
                aria-hidden="true"
                className="h-2 w-2 bg-ember inline-block"
              />
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink">
                SOHO FLAGSHIP // WALK-INS & APPOINTMENTS
              </span>
            </div>

            {/* Zone 2: Kinetic Condensed Display Headline */}
            <h1 className="font-display font-bold uppercase tracking-[-0.025em] leading-[0.9] text-[clamp(3.1rem,8vw,7.25rem)] text-ink mb-6">
              <span className="block overflow-hidden pb-1">
                <span className="hero-line block will-change-transform">
                  {BRAND.heroHeadlineTop}
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span className="hero-line block text-ember will-change-transform">
                  {BRAND.heroHeadlineAccent}
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span className="hero-line block will-change-transform">
                  {BRAND.heroHeadlineBottom}
                </span>
              </span>
            </h1>

            <p className="hero-copy text-base sm:text-lg text-muted leading-relaxed max-w-xl mb-8 sm:mb-10">
              {BRAND.description}
            </p>

            {/* Zone 3: Dual High-Contrast CTAs */}
            <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto mb-10 sm:mb-12">
              <div className="hero-cta w-full sm:w-auto">
                <ButtonLink
                  href="/contact"
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  Book Your Chair
                </ButtonLink>
              </div>
              <div className="hero-cta w-full sm:w-auto">
                <ButtonLink
                  href="/services"
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  Explore Services
                </ButtonLink>
              </div>
            </div>

            {/* Architectural Proof Strip */}
            <div className="grid grid-cols-3 gap-4 sm:gap-8 w-full max-w-lg border-t border-hairline pt-6">
              <div className="hero-stat">
                <p className="font-display text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                  14<span className="text-ember">+</span>
                </p>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted mt-0.5">
                  Years of Craft
                </p>
              </div>
              <div className="hero-stat border-l border-hairline pl-4 sm:pl-8">
                <p className="font-display text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                  4.98<span className="text-ember">★</span>
                </p>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted mt-0.5">
                  2.4K+ Reviews
                </p>
              </div>
              <div className="hero-stat border-l border-hairline pl-4 sm:pl-8">
                <p className="font-display text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                  45<span className="text-ember">M</span>
                </p>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted mt-0.5">
                  Min Chair Slot
                </p>
              </div>
            </div>
          </div>

          {/* Right Monochrome Editorial Frame (5 cols) */}
          <div className="lg:col-span-5">
            <div className="hero-frame relative mx-auto max-w-md lg:max-w-none border border-hairline bg-surface p-3 sm:p-4 will-change-transform">
              {/* Architectural Corner Ticks */}
              <span
                aria-hidden="true"
                className="absolute -top-px -left-px h-4 w-4 border-t-2 border-l-2 border-ember"
              />
              <span
                aria-hidden="true"
                className="absolute -top-px -right-px h-4 w-4 border-t-2 border-r-2 border-ember"
              />
              <span
                aria-hidden="true"
                className="absolute -bottom-px -left-px h-4 w-4 border-b-2 border-l-2 border-ember"
              />
              <span
                aria-hidden="true"
                className="absolute -bottom-px -right-px h-4 w-4 border-b-2 border-r-2 border-ember"
              />

              <div className="relative aspect-[3/4] w-full overflow-hidden bg-obsidian">
                <Image
                  src="/images/hero-barber.jpg"
                  alt="Master barber at Blade & Ember executing a razor skin fade under dramatic monochrome studio lighting"
                  fill
                  preload={true}
                  sizes="(max-width: 1024px) 92vw, 40vw"
                  className="object-cover grayscale contrast-125"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-transparent"
                />

                {/* Bottom Caption Overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 flex items-end justify-between gap-4 border-t border-white/10 bg-obsidian/70 backdrop-blur-xs">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ember">
                      CHAIR 01 // MERCER ST.
                    </p>
                    <p className="font-display text-lg uppercase tracking-wide text-ink">
                      Japanese Cobalt-Steel & Hot Steam
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-ember border border-ember/50 px-2.5 py-1 tabular-nums">
                    $68+
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
