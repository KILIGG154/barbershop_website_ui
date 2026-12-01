"use client";

import { useRef } from "react";
import Image from "next/image";
import { BRAND } from "@/config/brand";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { gsap, useGSAP } from "@/lib/gsap";

export function CraftPinnedStats() {
  const pinWrapperRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Desktop pinned scroll-scrub choreography
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const cards = gsap.utils.toArray<HTMLElement>(".craft-stat-card");
          gsap.set(cards, { y: 32, autoAlpha: 0.22 });
          gsap.set(".craft-progress-bar", { scaleY: 0.15 });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: pinWrapperRef.current,
              start: "top top",
              end: "+=115%",
              pin: true,
              scrub: 0.75,
              anticipatePin: 1,
            },
          });

          tl.to(
            ".craft-progress-bar",
            { scaleY: 1, ease: "none", duration: 1 },
            0
          );

          cards.forEach((card, index) => {
            tl.to(
              card,
              {
                y: 0,
                autoAlpha: 1,
                duration: 0.25,
                ease: "power2.out",
              },
              index * 0.22
            );
          });
        }
      );

      // Tablet & Mobile clean staggered scroll reveal
      mm.add(
        "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.fromTo(
            ".craft-stat-card",
            { y: 24, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.6,
              stagger: 0.1,
              ease: "power2.out",
              scrollTrigger: {
                trigger: ".craft-stats-grid",
                start: "top 85%",
                once: true,
              },
            }
          );
        }
      );
    },
    { scope: pinWrapperRef }
  );

  return (
    <section
      ref={pinWrapperRef}
      className="relative bg-alabaster text-obsidian bg-architectural-grid-light border-b border-neutral-300"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-24 min-h-dvh flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center w-full">
          {/* Left Column: High-Contrast Light Editorial Story + Studio Photograph */}
          <div className="lg:col-span-6 flex flex-col gap-8">
            <SectionHeading
              theme="light"
              eyebrow="02 // CRAFT & ATMOSPHERE"
              title="UNHURRIED RITUAL."
              titleAccent="SURGICAL STEEL."
              description="Step off Mercer Street into an acoustic sanctuary of matte obsidian, hand-honed Japanese cobalt shears, and 160°F eucalyptus steam. We reject assembly-line grooming in favor of deliberate, architectural mastery."
            />

            <div className="relative aspect-[16/10] w-full overflow-hidden border border-obsidian/20 bg-obsidian p-2">
              <div className="relative h-full w-full overflow-hidden">
                <Image
                  src="/images/craft-interior.jpg"
                  alt="Blade & Ember flagship barbershop interior featuring matte obsidian walls, backlit mirrors, and bespoke leather barber chairs"
                  fill
                  sizes="(max-width: 1024px) 95vw, 46vw"
                  className="object-cover grayscale contrast-125"
                />
              </div>
              <div className="absolute bottom-4 left-4 bg-obsidian/90 px-3 py-1.5 border border-ember/60">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink">
                  418 MERCER ST // ACOUSTIC LOUNGE & 6 CUSTOM STATIONS
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <ButtonLink href="/about" variant="outlineOnLight" size="md">
                Meet Master Barbers
              </ButtonLink>
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-neutral-600">
                SCROLL TO INSPECT STUDIO BENCHMARKS ↓
              </span>
            </div>
          </div>

          {/* Right Column: Pinned Scroll-Reveal Metrics with Kinetic Orange Rail */}
          <div className="lg:col-span-6 relative lg:pl-8">
            {/* Vertical Progress Track (Desktop) */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute left-0 top-2 bottom-2 w-[3px] bg-obsidian/15"
            >
              <div className="craft-progress-bar h-full w-full bg-ember origin-top will-change-transform" />
            </div>

            <div className="craft-stats-grid grid grid-cols-1 sm:grid-cols-2 gap-5">
              {BRAND.stats.map((stat) => (
                <div
                  key={stat.index}
                  className="craft-stat-card flex flex-col justify-between border border-obsidian/15 bg-white p-6 sm:p-7 shadow-[0_1px_0_rgba(10,10,10,0.06)] will-change-transform"
                >
                  <div className="flex items-center justify-between border-b border-obsidian/10 pb-3 mb-5">
                    <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-ember">
                      BENCHMARK {"//"} {stat.index}
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 bg-obsidian inline-block"
                    />
                  </div>

                  <div>
                    <p className="font-display text-5xl sm:text-6xl font-bold uppercase tracking-tight text-obsidian tabular-nums mb-2">
                      {stat.value}
                    </p>
                    <h3 className="font-display text-xl font-bold uppercase tracking-wide text-obsidian mb-2">
                      {stat.label}
                    </h3>
                    <p className="text-sm text-neutral-600 leading-relaxed">
                      {stat.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
