import { SERVICE_CATEGORIES } from "@/data/services";

export function ServicesHeader() {
  return (
    <section
      data-anim-group="services-header"
      data-razor-line="dark"
      className="relative border-b border-hairline bg-obsidian bg-architectural-grid pt-14 pb-12 sm:pt-20 sm:pb-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div
            data-anim="enter"
            className="srv-hero-item inline-flex items-center gap-3 mb-5"
          >
            <span className="h-[2px] w-6 bg-ember inline-block" aria-hidden="true" />
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-ember">
              TRANSPARENT CHAIR MENU // 2026 EDITION
            </span>
          </div>

          <h1
            data-split-razor="true"
            className="srv-hero-item font-display font-bold uppercase tracking-[-0.025em] leading-[0.92] text-[clamp(2.85rem,7vw,6rem)] text-ink mb-6"
          >
            <span className="razor-h1-real">
              PRECISION CUTS &amp;{" "}
              <span className="text-ember">RESTORATIVE RITUALS</span>
            </span>
          </h1>

          <p
            data-split-lines="true"
            className="srv-hero-item text-base sm:text-lg text-muted leading-relaxed max-w-2xl"
          >
            Every primary appointment includes an anatomical consultation, invigorating charcoal wash, hot aromatic neck towel, and styling calibration—with gratuity-transparent pricing.
          </p>
        </div>

        {/* Category Jump Links */}
        <nav
          aria-label="Service category jump links"
          data-anim-group="services-jumps"
          className="mt-10 pt-8 border-t border-hairline flex flex-wrap items-center gap-3"
        >
          <span
            data-anim="enter"
            className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted mr-2"
          >
            JUMP TO:
          </span>
          {SERVICE_CATEGORIES.map((cat) => (
            <a
              key={cat.id}
              href={`#${cat.id}`}
              data-anim="enter"
              className="srv-jump-pill anim-btn inline-flex items-center gap-2 min-h-11 px-4 border border-hairline bg-surface font-mono text-xs uppercase tracking-[0.16em] text-ink hover:border-ember"
            >
              <span className="text-ember">{cat.code}</span>
              <span>{cat.shortLabel}</span>
            </a>
          ))}
          <a
            href="#memberships"
            data-anim="enter"
            className="srv-jump-pill anim-btn anim-btn-primary inline-flex items-center gap-2 min-h-11 px-4 border border-ember/50 bg-ember/10 font-mono text-xs uppercase tracking-[0.16em] text-ember hover:bg-ember hover:text-obsidian font-semibold"
          >
            <span className="relative z-10">05 // Monthly Club</span>
          </a>
        </nav>
      </div>
    </section>
  );
}
