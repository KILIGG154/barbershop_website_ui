"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { SIGNATURE_SERVICES } from "@/data/services";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ArrowUpRightIcon, ClockIcon } from "@/components/ui/Icons";
import { gsap, useGSAP } from "@/lib/gsap";

export function SignatureServices() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".sig-card",
          { y: 36, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.75,
            stagger: 0.14,
            ease: "power3.out",
            scrollTrigger: {
              trigger: ".sig-grid",
              start: "top 82%",
              once: true,
            },
          }
        );
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="py-20 sm:py-28 border-b border-hairline bg-obsidian"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <SectionHeading
            eyebrow="01 // SIGNATURE CHAIR MENU"
            title="ARCHITECTED FOR"
            titleAccent="SHARPNESS"
            description="Three foundational rituals engineered with zero shortcuts—combining millimeter-accurate shear geometry, straight-razor detailing, and botanical steam."
          />
          <div className="shrink-0">
            <ButtonLink href="/services" variant="outline" size="md">
              Full Service Menu
            </ButtonLink>
          </div>
        </div>

        {/* 3-Card Interactive Horizontal Showcase */}
        <div className="sig-grid grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {SIGNATURE_SERVICES.map((service, idx) => (
            <article
              key={service.id}
              className="sig-card group relative flex flex-col justify-between border border-hairline bg-surface transition-colors duration-300 hover:border-ember focus-within:border-ember will-change-transform"
            >
              {/* Top Image Viewport */}
              <div>
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-hairline bg-obsidian">
                  {service.image && (
                    <Image
                      src={service.image}
                      alt={service.name}
                      fill
                      sizes="(max-width: 768px) 95vw, 32vw"
                      className="object-cover grayscale contrast-125 transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-obsidian/30 opacity-80"
                  />

                  {/* Index + Tag Badge */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="bg-obsidian/90 border border-hairline px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-ink">
                      0{idx + 1}
                    </span>
                    {service.tag && (
                      <span className="bg-obsidian/90 border border-ember/50 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ember">
                        {service.tag}
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 sm:p-7">
                  <div className="flex items-baseline justify-between gap-4 mb-3">
                    <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-ink group-hover:text-ember transition-colors">
                      {service.name}
                    </h3>
                    <span className="font-mono text-2xl font-bold text-ember tabular-nums shrink-0">
                      ${service.price}
                    </span>
                  </div>

                  <p className="text-sm text-muted leading-relaxed">
                    {service.description}
                  </p>
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-6 sm:px-7 py-4 border-t border-hairline flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted tabular-nums">
                  <ClockIcon className="h-3.5 w-3.5 text-ember" />
                  {service.duration}
                </span>

                <Link
                  href={`/contact?service=${service.id}`}
                  className="inline-flex items-center gap-1.5 min-h-11 px-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ink group-hover:text-ember transition-colors"
                >
                  <span>Reserve Chair</span>
                  <ArrowUpRightIcon className="h-4 w-4 text-ember transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>

              {/* Kinetic Bottom Orange Accent Bar */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-ember scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100"
              />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
