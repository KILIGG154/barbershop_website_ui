import { BRAND } from "@/config/brand";
import { ButtonLink } from "@/components/ui/ButtonLink";

export function ConversionBanner() {
  return (
    <section
      data-anim-group="conversion-banner"
      className="relative bg-ember text-obsidian overflow-hidden"
    >
      {/* Subtle Architectural Grid Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-architectural-grid-light opacity-60"
      />

      <div
        data-anim="enter"
        className="cta-banner-inner relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 bg-obsidian text-ink px-3 py-1.5 mb-5">
              <span className="h-2 w-2 bg-ember inline-block" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.22em]">
                RESERVE YOUR APPOINTMENT {"//"} {BRAND.address.street}
              </span>
            </div>

            <h2 className="font-display font-bold uppercase tracking-[-0.02em] leading-[0.92] text-[clamp(2.6rem,6vw,5.25rem)] text-obsidian mb-4">
              READY FOR YOUR SHARPEST SILHOUETTE?
            </h2>

            <p className="text-base sm:text-lg text-obsidian/85 font-medium leading-relaxed max-w-xl">
              Lock in your 45-to-90-minute ritual online in under sixty seconds, or visit our SoHo flagship seven days a week.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 shrink-0">
            <ButtonLink href="/contact" variant="dark" size="lg">
              Book Your Chair Now
            </ButtonLink>
            <ButtonLink
              href="/services#memberships"
              variant="outlineOnLight"
              size="lg"
              className="border-obsidian text-obsidian hover:bg-obsidian hover:text-ink"
            >
              View Monthly Club
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
