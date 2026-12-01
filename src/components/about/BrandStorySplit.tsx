import Image from "next/image";
import { BRAND } from "@/config/brand";
import { ButtonLink } from "@/components/ui/ButtonLink";

export function BrandStorySplit() {
  return (
    <section className="bg-obsidian">
      {/* Editorial Split Section */}
      <div
        data-razor-line="dark"
        className="border-b border-hairline bg-architectural-grid py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Narrative (7 cols) */}
            <div
              data-anim-group="story-copy"
              className="lg:col-span-7 flex flex-col items-start"
            >
              <div
                data-anim="enter"
                className="about-hero-el inline-flex items-center gap-3 mb-5"
              >
                <span
                  className="h-[2px] w-6 bg-ember inline-block"
                  aria-hidden="true"
                />
                <span className="font-mono text-xs uppercase tracking-[0.22em] text-ember">
                  EST. {BRAND.established} {"//"} SOHO HERITAGE &amp; PHILOSOPHY
                </span>
              </div>

              <h1
                data-split-razor="true"
                className="about-hero-el font-display font-bold uppercase tracking-[-0.025em] leading-[0.92] text-[clamp(2.85rem,6.8vw,5.75rem)] text-ink mb-6"
              >
                <span className="razor-h1-real">
                  WHERE ARCHITECTURAL DISCIPLINE MEETS{" "}
                  <span className="text-ember">THE HOT-TOWEL RITUAL</span>
                </span>
              </h1>

              <div className="about-hero-el space-y-4 text-base sm:text-lg text-muted leading-relaxed max-w-2xl mb-8">
                <p data-split-lines="true">
                  {BRAND.name} was born in 2012 from a single frustration: New York men were forced to choose between rushed 15-minute corner clippers or pretentious salons fluent in trends but blind to masculine bone structure.
                </p>
                <p data-split-lines="true">
                  We built a third path on Mercer Street—an intimate six-chair studio outfitted with custom cast-iron hydraulic chairs, hand-forged Japanese Hitachi cobalt steel, and copper steam cabinets. Every cut is drafted around cranial geometry so it grows out with effortless authority.
                </p>
              </div>

              <div
                data-anim="enter"
                className="about-hero-el flex flex-wrap items-center gap-4"
              >
                <ButtonLink href="/contact" variant="primary" size="lg">
                  Reserve Your Chair
                </ButtonLink>
                <ButtonLink href="#master-barbers" variant="outline" size="lg">
                  Meet the Roster
                </ButtonLink>
              </div>
            </div>

            {/* Right Dual Monochrome Stack (5 cols): 1 Flash-Wipe + 2 Quiet Clip Uncovers */}
            <div data-anim-group="story-media" className="lg:col-span-5">
              <div
                data-crosshairs="true"
                className="about-hero-visual anim-card relative border border-hairline bg-surface p-3 sm:p-4 hover:border-ember"
              >
                <div
                  data-flash-wipe="true"
                  className="relative aspect-[4/3] w-full overflow-hidden mb-3"
                >
                  <div data-photo-surface="true" className="relative h-full w-full">
                    <div data-parallax-media="true">
                      <Image
                        src="/images/craft-interior.jpg"
                        alt="Blade & Ember architectural barbershop interior in SoHo"
                        fill
                        preload={true}
                        sizes="(max-width: 1024px) 92vw, 40vw"
                        className="anim-card-img object-cover grayscale contrast-125"
                      />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div
                    data-clip-reveal="true"
                    className="relative aspect-[4/3] overflow-hidden"
                  >
                    <div data-photo-surface="true" className="relative h-full w-full">
                      <div data-parallax-media="true">
                        <Image
                          src="/images/service-cut.jpg"
                          alt="Japanese cobalt-steel shears and fine tooth comb"
                          fill
                          sizes="(max-width: 1024px) 45vw, 20vw"
                          className="anim-card-img object-cover grayscale contrast-125"
                        />
                      </div>
                    </div>
                  </div>
                  <div
                    data-clip-reveal="true"
                    className="relative aspect-[4/3] overflow-hidden"
                  >
                    <div data-photo-surface="true" className="relative h-full w-full">
                      <div data-parallax-media="true">
                        <Image
                          src="/images/service-shave.jpg"
                          alt="Straight-razor shave with rising botanical hot-towel steam"
                          fill
                          sizes="(max-width: 1024px) 45vw, 20vw"
                          className="anim-card-img object-cover grayscale contrast-125"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  data-anim="enter"
                  className="mt-3 pt-3 border-t border-hairline flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-muted"
                >
                  <span>HITACHI ATS-314 COBALT STEEL</span>
                  <span className="text-ember">SOHO // NYC</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* High-Contrast Light Editorial Manifesto Strip (Scroll-Scrubbed Word Opacity 0.35 -> 1.0) */}
      <div
        data-anim-group="story-credo"
        className="bg-alabaster text-obsidian border-b border-neutral-300 py-14 sm:py-16"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
          <p
            data-anim="enter"
            className="font-mono text-xs uppercase tracking-[0.24em] text-ember font-semibold mb-4"
          >
            THE HOUSE CREDO
          </p>
          <blockquote
            data-credo-scrub="true"
            className="font-display text-2xl sm:text-4xl font-bold uppercase tracking-tight leading-tight text-obsidian"
          >
            &ldquo;WE NEVER BOOK UNDER FORTY-FIVE MINUTES. TRUE PRECISION REQUIRES LISTENING TO THE GRAIN, RESPECTING BONE STRUCTURE, AND NEVER RUSHING THE BLADE.&rdquo;
          </blockquote>
        </div>
      </div>
    </section>
  );
}
