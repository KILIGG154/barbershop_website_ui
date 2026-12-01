import { ButtonLink } from "@/components/ui/ButtonLink";

export default function NotFound() {
  return (
    <section className="min-h-[70dvh] flex items-center justify-center px-4 py-24 bg-obsidian bg-architectural-grid">
      <div className="max-w-xl text-center flex flex-col items-center gap-6 border border-hairline bg-surface p-10 sm:p-14">
        <span className="font-mono text-xs uppercase tracking-[0.24em] text-ember">
          ERROR 404 // ROUTE UNMAPPED
        </span>
        <h1 className="font-display text-5xl sm:text-6xl font-bold uppercase tracking-tight text-ink">
          CHAIR NOT FOUND
        </h1>
        <p className="text-muted text-base leading-relaxed">
          The page you requested has moved or does not exist at our SoHo studio directory.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <ButtonLink href="/" variant="primary" size="lg">
            Return Home
          </ButtonLink>
          <ButtonLink href="/contact" variant="outline" size="lg">
            Book a Chair
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
