"use client";

import { useCallback, useRef } from "react";
import Link from "next/link";
import { ArrowUpRightIcon } from "@/components/ui/Icons";

interface ButtonLinkProps {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "outline" | "dark" | "outlineOnLight";
  size?: "md" | "lg";
  showArrow?: boolean;
  className?: string;
  onClick?: () => void;
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "md",
  showArrow = true,
  className = "",
  onClick,
}: ButtonLinkProps) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const isMagnetic = variant === "primary" || variant === "dark";

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLAnchorElement>) => {
      if (!isMagnetic || event.pointerType !== "mouse") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const el = linkRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const relX = (event.clientX - (rect.left + rect.width * 0.5)) / (rect.width * 0.5);
      const relY = (event.clientY - (rect.top + rect.height * 0.5)) / (rect.height * 0.5);
      const mx = Math.max(-6, Math.min(6, relX * 5.5));
      const my = Math.max(-6, Math.min(6, relY * 4.5));

      el.style.setProperty("--mag-x", `${mx.toFixed(2)}px`);
      el.style.setProperty("--mag-y", `${my.toFixed(2)}px`);
    },
    [isMagnetic]
  );

  const handlePointerLeave = useCallback(() => {
    const el = linkRef.current;
    if (!el) return;
    el.style.setProperty("--mag-x", "0px");
    el.style.setProperty("--mag-y", "0px");
  }, []);

  const sizeClasses =
    size === "lg"
      ? "min-h-13 px-7 py-3.5 text-sm tracking-[0.14em]"
      : "min-h-11 px-5 py-2.5 text-xs tracking-[0.14em]";

  const variantClasses = {
    primary:
      "anim-btn anim-btn-primary bg-ember text-obsidian border border-ember hover:bg-ember-hover hover:border-ember-hover font-bold",
    outline:
      "anim-btn bg-transparent text-ink border border-hairline hover:border-ember font-semibold",
    dark:
      "anim-btn anim-btn-primary bg-obsidian text-ink border border-obsidian hover:bg-surface hover:border-surface font-bold",
    outlineOnLight:
      "anim-btn bg-transparent text-obsidian border border-obsidian/25 hover:border-ember font-semibold",
  }[variant];

  return (
    <Link
      ref={linkRef}
      href={href}
      onClick={onClick}
      data-magnetic={isMagnetic ? "true" : undefined}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`group inline-flex items-center justify-center gap-2.5 uppercase font-display cursor-pointer ${sizeClasses} ${variantClasses} ${className}`}
    >
      <span className="relative z-10">{children}</span>
      {showArrow && (
        <ArrowUpRightIcon className="anim-btn-arrow relative z-10 w-4 h-4" />
      )}
    </Link>
  );
}
