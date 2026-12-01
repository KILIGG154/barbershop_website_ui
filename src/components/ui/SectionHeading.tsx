interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  titleAccent?: string;
  description?: string;
  theme?: "dark" | "light";
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  titleAccent,
  description,
  theme = "dark",
  align = "left",
  className = "",
}: SectionHeadingProps) {
  const isLight = theme === "light";
  const alignClasses =
    align === "center" ? "items-center text-center mx-auto" : "items-start text-left";

  return (
    <div
      data-anim-group="section-heading"
      className={`flex flex-col gap-4 max-w-3xl ${alignClasses} ${className}`}
    >
      <div data-anim="enter" className="inline-flex items-center gap-3">
        <span className="h-[2px] w-6 bg-ember inline-block" aria-hidden="true" />
        <span className="font-mono text-xs uppercase tracking-[0.22em] text-ember font-medium">
          {eyebrow}
        </span>
      </div>
      <h2
        className={`font-display font-bold uppercase tracking-[-0.02em] leading-[0.95] text-[clamp(2.25rem,5vw,4.5rem)] ${
          isLight ? "text-obsidian" : "text-ink"
        }`}
      >
        <span className="mask-inline-clip">
          <span data-anim="mask-up" className="mask-inline-inner">
            {title}{" "}
            {titleAccent && <span className="text-ember">{titleAccent}</span>}
          </span>
        </span>
      </h2>
      {description && (
        <p
          data-split-lines="true"
          className={`text-base sm:text-lg leading-relaxed max-w-2xl ${
            isLight ? "text-neutral-700" : "text-muted"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
