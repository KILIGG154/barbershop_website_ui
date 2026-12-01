import { HYGIENE_PILLARS } from "@/data/barbers";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FlameIcon, ShearsIcon, ShieldIcon } from "@/components/ui/Icons";

const PILLAR_ICONS = [ShieldIcon, FlameIcon, ShearsIcon];

export function StandardsPillars() {
  return (
    <section
      data-anim-group="standards-pillars"
      data-pillars-section="true"
      className="py-20 sm:py-28 bg-obsidian border-b border-hairline"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="02 // STUDIO STANDARDS & HYGIENE"
          title="NON-NEGOTIABLE"
          titleAccent="PROTOCOLS"
          description="Luxury means nothing without clinical discipline. Three pillars govern every station from opening espresso to the final cold towel."
          className="mb-14"
        />

        <div className="relative">
          {/* Scroll-linked razor timeline rail (absolutely positioned in existing gap: zero layout shift) */}
          <div aria-hidden="true" className="pillars-razor-track">
            <div data-pillars-rail="true" className="pillars-razor-fill" />
          </div>

          <div className="pillars-grid grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {HYGIENE_PILLARS.map((pillar, index) => {
              const IconComponent = PILLAR_ICONS[index] ?? ShieldIcon;

              return (
                <article
                  key={pillar.code}
                  data-anim="enter"
                  data-crosshairs={index === 0 ? "true" : undefined}
                  className="pillar-card anim-card flex flex-col justify-between border border-hairline bg-surface p-7 sm:p-8 hover:border-ember"
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <span
                        data-anim="card-media"
                        className="pillar-icon-box flex h-12 w-12 items-center justify-center border border-ember/50 bg-obsidian text-ember transition-[border-color,box-shadow] duration-200"
                      >
                        <IconComponent className="h-6 w-6" />
                      </span>
                      <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
                        {pillar.code}
                      </span>
                    </div>

                    <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-ink mb-3">
                      {pillar.title}
                    </h3>

                    <p className="text-sm sm:text-base text-muted leading-relaxed mb-8">
                      {pillar.description}
                    </p>
                  </div>

                  <div
                    data-razor-line="dark"
                    className="pt-4 border-t border-hairline flex items-center justify-between"
                  >
                    <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                      BENCHMARK
                    </span>
                    <span
                      data-count-up={pillar.metrics}
                      style={{ minWidth: `${pillar.metrics.length}ch` }}
                      className="inline-block text-right font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ember tabular-nums"
                    >
                      {pillar.metrics}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
