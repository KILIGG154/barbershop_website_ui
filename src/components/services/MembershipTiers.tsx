"use client";

import { useCallback, useRef } from "react";
import { MEMBERSHIP_TIERS } from "@/data/services";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { CheckIcon } from "@/components/ui/Icons";

export function MembershipTiers() {
  const featuredCardRef = useRef<HTMLElement | null>(null);

  const handleFeaturedPointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (event.pointerType !== "mouse") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const el = featuredCardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const nx = (event.clientX - (rect.left + rect.width * 0.5)) / (rect.width * 0.5);
      const ny = (event.clientY - (rect.top + rect.height * 0.5)) / (rect.height * 0.5);

      // Calibrated 2.2deg max 3D tilt so checklist text stays razor-sharp
      const ry = Math.max(-2.2, Math.min(2.2, nx * 2.2));
      const rx = Math.max(-2.2, Math.min(2.2, -ny * 2.2));
      el.style.setProperty("--tilt-rx", `${rx.toFixed(2)}deg`);
      el.style.setProperty("--tilt-ry", `${ry.toFixed(2)}deg`);
    },
    []
  );

  const handleFeaturedPointerLeave = useCallback(() => {
    const el = featuredCardRef.current;
    if (!el) return;
    el.style.setProperty("--tilt-rx", "0deg");
    el.style.setProperty("--tilt-ry", "0deg");
  }, []);

  return (
    <section
      id="memberships"
      data-anim-group="memberships"
      className="py-20 sm:py-28 bg-alabaster text-obsidian bg-architectural-grid-light border-b border-neutral-300 scroll-mt-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          theme="light"
          align="center"
          eyebrow="05 // GROOMING PASS & PRIVATE CLUB"
          title="DISCIPLINED CADENCE."
          titleAccent="MEMBER PRIVILEGE."
          description="Eliminate booking friction and keep your fade or contour immaculate year-round. Month-to-month flexibility with zero initiation fees."
          className="mb-14"
        />

        <div className="tier-grid grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto items-stretch">
          {MEMBERSHIP_TIERS.map((tier) => {
            const isHighlighted = tier.highlighted;

            return (
              <article
                key={tier.id}
                ref={isHighlighted ? featuredCardRef : undefined}
                data-anim="enter"
                data-crosshairs={isHighlighted ? "true" : undefined}
                data-featured-sheen={isHighlighted ? "true" : undefined}
                onPointerMove={
                  isHighlighted ? handleFeaturedPointerMove : undefined
                }
                onPointerLeave={
                  isHighlighted ? handleFeaturedPointerLeave : undefined
                }
                className={`tier-card anim-card relative flex flex-col justify-between p-8 sm:p-10 ${
                  isHighlighted
                    ? "tier-card-featured bg-obsidian text-ink border-2 border-ember shadow-[0_20px_50px_rgba(10,10,10,0.22)]"
                    : "bg-white text-obsidian border border-obsidian/20"
                }`}
              >
                {isHighlighted && (
                  <>
                    <span aria-hidden="true" className="tier-sheen-layer" />
                    <div className="absolute -top-3.5 left-8 z-10 bg-ember text-obsidian px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.2em]">
                      {tier.badge}
                    </div>
                  </>
                )}

                <div className="relative z-10">
                  {!isHighlighted && (
                    <span className="inline-block font-mono text-[11px] uppercase tracking-[0.2em] text-ember mb-3">
                      {tier.badge}
                    </span>
                  )}

                  <h3
                    className={`font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight mb-3 ${
                      isHighlighted ? "text-ink mt-2" : "text-obsidian"
                    }`}
                  >
                    <span className="mask-inline-clip">
                      <span data-anim="mask-up" className="mask-inline-inner">
                        {tier.name}
                      </span>
                    </span>
                  </h3>

                  <p
                    className={`text-sm sm:text-base leading-relaxed mb-8 ${
                      isHighlighted ? "text-muted" : "text-neutral-600"
                    }`}
                  >
                    {tier.summary}
                  </p>

                  {/* Price Display (single-unit mask 60ms after title; numerals never count up) */}
                  <div
                    data-razor-line={isHighlighted ? "dark" : "light"}
                    className={`flex items-baseline gap-2 pb-8 mb-8 border-b ${
                      isHighlighted ? "border-hairline" : "border-obsidian/15"
                    }`}
                  >
                    <span className="font-mono text-5xl sm:text-6xl font-bold text-ember tabular-nums">
                      <span className="mask-inline-clip">
                        <span
                          data-anim="mask-up"
                          data-anim-delay="60"
                          className="mask-inline-inner"
                        >
                          ${tier.price}
                        </span>
                      </span>
                    </span>
                    <span
                      className={`font-mono text-sm uppercase tracking-[0.16em] ${
                        isHighlighted ? "text-muted" : "text-neutral-600"
                      }`}
                    >
                      {tier.cadence}
                    </span>
                  </div>

                  {/* Perks Checklist */}
                  <ul className="flex flex-col gap-4 mb-10">
                    {tier.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border border-ember/50 bg-ember/15 text-ember">
                          <CheckIcon className="h-3.5 w-3.5" />
                        </span>
                        <span
                          className={`text-sm leading-relaxed ${
                            isHighlighted ? "text-ink/90" : "text-obsidian/90"
                          }`}
                        >
                          {perk}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <ButtonLink
                  href={`/contact?service=${tier.id}`}
                  variant={isHighlighted ? "primary" : "outlineOnLight"}
                  size="lg"
                  className="relative z-10 w-full"
                >
                  {tier.ctaLabel}
                </ButtonLink>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
