import Image from "next/image";
import Link from "next/link";
import { MASTER_BARBERS } from "@/data/barbers";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ArrowUpRightIcon } from "@/components/ui/Icons";

export function MasterBarbersGrid() {
  return (
    <section
      id="master-barbers"
      data-anim-group="master-barbers"
      className="relative overflow-x-clip py-20 sm:py-28 bg-obsidian border-b border-hairline scroll-mt-20"
    >
      {/* Architectural Ghost Watermark (aria-hidden, contain: paint, zero overflow) */}
      <div aria-hidden="true" className="watermark-stage">
        <span
          data-watermark="true"
          data-watermark-dir="-1"
          className="watermark-word top-10 right-4"
        >
          GROOMING
        </span>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="01 // MASTER ROSTER"
          title="MEET THE"
          titleAccent="ARCHITECTS"
          description="Every chair at Blade & Ember is held by a senior craftsperson with at least eight years behind the blade. Hover or focus any portrait to inspect specialties."
          className="mb-14"
        />

        <div className="barbers-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
          {MASTER_BARBERS.map((barber, index) => {
            const isLeadBarber = index === 0;

            return (
              <article
                key={barber.id}
                data-anim="enter"
                data-crosshairs={isLeadBarber ? "true" : undefined}
                className="barber-profile-card anim-card group relative flex flex-col justify-between border border-hairline bg-surface hover:border-ember focus-within:border-ember"
              >
                {/* Top Portrait with Micro-Parallax, Flash/Clip Reveal & Lead Barber Razor Colour Sweep */}
                <div>
                  <div
                    data-flash-wipe={isLeadBarber ? "true" : undefined}
                    data-clip-reveal={!isLeadBarber ? "true" : undefined}
                    data-color-sweep={isLeadBarber ? "true" : undefined}
                    className="relative aspect-[3/4] w-full overflow-hidden border-b border-hairline bg-obsidian"
                  >
                    <div data-photo-surface="true" className="relative h-full w-full">
                      <div data-parallax-media="true">
                        <Image
                          src={barber.portrait}
                          alt={`${barber.name} — ${barber.role}`}
                          fill
                          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 23vw"
                          className="anim-card-img object-cover grayscale contrast-125"
                        />

                        {/* 5.2d: Viewport-Centre Warm Bronze Razor Colour Sweep on Lead Barber */}
                        {isLeadBarber && (
                          <div aria-hidden="true" className="color-sweep-clip">
                            <div className="color-sweep-inner">
                              <Image
                                src={barber.portrait}
                                alt=""
                                fill
                                sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 23vw"
                                className="anim-card-img object-cover"
                              />
                            </div>
                            <span className="color-sweep-blade" />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Inset Hover Frame */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-2.5 z-10 border-2 border-ember opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100"
                    />

                    {/* Top Badges (1200ms --ease-expo count-up at 40% visible) */}
                    <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between">
                      <span className="bg-obsidian/90 border border-hairline px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-ink">
                        {barber.chairNumber}
                      </span>
                      <span
                        data-count-up={barber.experience}
                        style={{ minWidth: `${barber.experience.length}ch` }}
                        className="inline-block text-center bg-obsidian/90 border border-ember/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ember tabular-nums"
                      >
                        {barber.experience}
                      </span>
                    </div>

                    {/* Specialty Tags Overlay */}
                    <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-obsidian via-obsidian/90 to-transparent p-4 pt-12 translate-y-2 opacity-95 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-within:translate-y-0 sm:group-focus-within:opacity-100 transition-[transform,opacity] duration-200">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ember mb-2">
                        SPECIALTIES
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {barber.specialties.map((spec) => (
                          <span
                            key={spec}
                            className="border border-ember/50 bg-obsidian/95 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ink"
                          >
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Bio & Tool Info */}
                  <div className="p-6">
                    <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-ink">
                      {barber.name}
                    </h3>
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember mt-0.5 mb-3">
                      {barber.role}
                    </p>
                    <p className="text-sm text-muted leading-relaxed mb-4">
                      {barber.bio}
                    </p>
                    <p className="font-mono text-[11px] text-muted border-t border-hairline pt-3">
                      <span className="text-ink uppercase">STEEL:</span>{" "}
                      {barber.signatureTool}
                    </p>
                  </div>
                </div>

                {/* Direct Booking Link */}
                <Link
                  href={`/contact?barber=${barber.slug}`}
                  className="anim-btn anim-btn-primary flex items-center justify-between min-h-12 px-6 py-3 border-t border-hairline bg-obsidian font-display text-xs font-bold uppercase tracking-[0.18em] text-ink group-hover:bg-ember group-hover:text-obsidian"
                >
                  <span className="relative z-10">Book with {barber.firstName}</span>
                  <ArrowUpRightIcon className="anim-btn-arrow relative z-10 h-4 w-4" />
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
