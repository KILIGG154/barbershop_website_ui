"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type Lenis from "lenis";
import { BRAND } from "@/config/brand";
import {
  getHomeLenis,
  getInnerLenis,
  subscribeHomeLenis,
  subscribeInnerLenis,
} from "@/lib/lenis-store";
import { ArrowUpRightIcon, RazorBladeIcon } from "@/components/ui/Icons";
import {
  DesktopNavLinks,
  MobileDrawerNavLinks,
  StaticDesktopNavFallback,
  StaticMobileNavFallback,
} from "@/components/layout/NavActiveLinks";

const EASE_EXPO_CSS = "cubic-bezier(0.16, 1, 0.3, 1)";
const EASE_OUT_CSS = "cubic-bezier(0.23, 1, 0.32, 1)";

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

// Runs once per full document load (never re-runs on client-side SPA route transitions)
let hasPlayedFirstNavLoad = false;

function NavbarRouteSync({
  onRouteUpdate,
}: {
  onRouteUpdate: (pathname: string) => void;
}) {
  const pathname = usePathname();
  useEffect(() => {
    onRouteUpdate(pathname);
  }, [pathname, onRouteUpdate]);
  return null;
}

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHomeRoute, setIsHomeRoute] = useState(false);

  const pillRef = useRef<HTMLElement>(null);
  const triggerBtnRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const sentinel8Ref = useRef<HTMLDivElement>(null);
  const sentinel24Ref = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  const closeMenu = useCallback(() => {
    setIsOpen(false);
  }, []);

  const toggleMenu = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const applyScrollHysteresis = useCallback((scrollY: number) => {
    setIsScrolled((prev) => {
      if (!prev && scrollY > 24) return true;
      if (prev && scrollY < 8) return false;
      return prev;
    });
  }, []);

  const handleRouteUpdate = useCallback(
    (nextPathname: string) => {
      setIsOpen(false);
      setIsHomeRoute(nextPathname === "/");
      // Re-evaluate hysteresis cleanly on route switch
      requestAnimationFrame(() => {
        applyScrollHysteresis(window.scrollY);
      });
    },
    [applyScrollHysteresis]
  );

  // A) One-shot First Load animation (520ms --ease-expo, 150ms delay + 40ms item stagger; skipped on bfcache & reduced motion)
  useEffect(() => {
    if (hasPlayedFirstNavLoad) return;
    hasPlayedFirstNavLoad = true;

    const pillEl = pillRef.current;
    if (!pillEl) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const navEntry = performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (navEntry?.type === "back_forward") return;

    let aborted = false;
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) aborted = true;
    };
    window.addEventListener("pageshow", onPageShow, { once: true });

    if (aborted) return;

    pillEl.style.willChange = "transform, opacity";
    const pillAnim = pillEl.animate(
      [
        { opacity: 0, transform: "translate3d(0, -14px, 0)" },
        { opacity: 1, transform: "translate3d(0, 0, 0)" },
      ],
      {
        duration: 520,
        delay: 150,
        easing: EASE_EXPO_CSS,
        fill: "both",
      }
    );
    pillAnim.onfinish = () => {
      pillAnim.cancel();
      pillEl.style.willChange = "";
    };
    pillAnim.oncancel = () => {
      pillEl.style.willChange = "";
    };

    const items = Array.from(
      pillEl.querySelectorAll<HTMLElement>("[data-nav-stagger]")
    ).filter((el) => getComputedStyle(el).display !== "none");

    const itemAnims: Animation[] = [];
    items.forEach((item, idx) => {
      item.style.willChange = "transform, opacity";
      const anim = item.animate(
        [
          { opacity: 0, transform: "translate3d(0, -6px, 0)" },
          { opacity: 1, transform: "translate3d(0, 0, 0)" },
        ],
        {
          duration: 360,
          delay: 210 + idx * 40,
          easing: EASE_OUT_CSS,
          fill: "both",
        }
      );
      anim.onfinish = () => {
        anim.cancel();
        item.style.willChange = "";
      };
      anim.oncancel = () => {
        item.style.willChange = "";
      };
      itemAnims.push(anim);
    });

    return () => {
      window.removeEventListener("pageshow", onPageShow);
      pillAnim.cancel();
      itemAnims.forEach((a) => a.cancel());
    };
  }, []);

  // B) Scroll State ("Page Start" <-> "While Scrolling") via shared Lenis callbacks + IO top sentinels (zero window scroll listener)
  useEffect(() => {
    let detachInner: (() => void) | null = null;
    let detachHome: (() => void) | null = null;

    const bindInstance = (
      instance: Lenis | null,
      assignDetach: (fn: (() => void) | null) => void
    ) => {
      if (!instance) {
        assignDetach(null);
        return;
      }
      const onLenis = (e: { scroll?: number; animatedScroll?: number }) => {
        const y =
          typeof e.animatedScroll === "number"
            ? e.animatedScroll
            : typeof e.scroll === "number"
              ? e.scroll
              : window.scrollY;
        applyScrollHysteresis(y);
      };
      instance.on("scroll", onLenis);
      assignDetach(() => instance.off("scroll", onLenis));
    };

    bindInstance(getInnerLenis(), (fn) => {
      detachInner?.();
      detachInner = fn;
    });
    bindInstance(getHomeLenis(), (fn) => {
      detachHome?.();
      detachHome = fn;
    });

    const unsubInner = subscribeInnerLenis((inst) => {
      detachInner?.();
      bindInstance(inst, (fn) => {
        detachInner = fn;
      });
    });
    const unsubHome = subscribeHomeLenis((inst) => {
      detachHome?.();
      bindInstance(inst, (fn) => {
        detachHome = fn;
      });
    });

    // Dual IntersectionObserver sentinels at 8px and 24px for touch / reduced-motion / non-Lenis scrolling
    const s8 = sentinel8Ref.current;
    const s24 = sentinel24Ref.current;
    let io: IntersectionObserver | null = null;

    if (s8 && s24) {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.target === s24 && !entry.isIntersecting) {
              setIsScrolled(true);
            } else if (entry.target === s8 && entry.isIntersecting) {
              setIsScrolled(false);
            }
          }
        },
        { threshold: 0 }
      );
      io.observe(s8);
      io.observe(s24);
    }

    const initRaf = requestAnimationFrame(() => {
      applyScrollHysteresis(window.scrollY);
    });

    return () => {
      cancelAnimationFrame(initRaf);
      detachInner?.();
      detachHome?.();
      unsubInner();
      unsubHome();
      io?.disconnect();
    };
  }, [applyScrollHysteresis]);

  // Escape key & outside-click close for mobile menu
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        triggerBtnRef.current?.focus();
      }
    };

    const handlePointerDownOutside = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (
        pillRef.current?.contains(target) ||
        cardRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDownOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDownOutside);
    };
  }, [isOpen]);

  // Zero-shift body scroll lock + accessible focus transfer into/out of mobile card
  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const scrollbarW =
        window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = "hidden";
      if (scrollbarW > 0) {
        document.body.style.paddingRight = `${scrollbarW}px`;
      }
      requestAnimationFrame(() => {
        const firstLink = cardRef.current?.querySelector<HTMLElement>(
          "a[href], button"
        );
        firstLink?.focus();
      });
    } else {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
      }
    }

    return () => {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
    };
  }, [isOpen]);

  const handleLogoClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>) => {
      setIsOpen(false);
      if (typeof window !== "undefined" && window.location.pathname === "/") {
        event.preventDefault();
        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        const homeLenis = getHomeLenis();
        if (homeLenis && !reduced) {
          homeLenis.scrollTo(0, { duration: 1.1, easing: easeOutExpo });
        } else {
          window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
        }
      }
    },
    []
  );

  return (
    <>
      <Suspense fallback={null}>
        <NavbarRouteSync onRouteUpdate={handleRouteUpdate} />
      </Suspense>

      {/* Top-of-document Hysteresis Sentinels (8px & 24px — zero layout impact) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 w-px overflow-hidden"
      >
        <div ref={sentinel8Ref} className="h-2 w-px" />
        <div ref={sentinel24Ref} className="h-4 w-px" />
      </div>

      {/* Mobile Dark Backdrop (opacity 0 -> 0.4 in 200ms) */}
      <div
        aria-hidden="true"
        data-open={isOpen ? "true" : "false"}
        onClick={closeMenu}
        className="nav-mobile-backdrop nav-mobile-only"
      />

      {/* Persistent Floating Pill Host */}
      <div data-global-navbar="true" className="nav-pill-host">
        <header
          ref={pillRef}
          data-pill-navbar="true"
          data-scrolled={isScrolled ? "true" : "false"}
          className="nav-pill-bar"
        >
          {/* Opacity-only Shadow Layers */}
          <span aria-hidden="true" className="nav-shadow-top" />
          <span aria-hidden="true" className="nav-shadow-scrolled" />

          {/* Clipped Frosted Glass + Scrolled Solid Layer + Inner-Page Depth Hairline */}
          <span aria-hidden="true" className="nav-surface-clip">
            <span className="nav-layer-top" />
            <span className="nav-layer-scrolled" />
            {!isHomeRoute && <span className="nav-pill-depth-line" />}
          </span>

          {/* Crisp 1px Translucent Hairline Border */}
          <span aria-hidden="true" className="nav-layer-border" />

          <nav
            aria-label="Primary"
            className="relative z-10 flex h-full w-full items-center justify-between gap-3"
          >
            {/* Left: Existing Brand Wordmark */}
            <Link
              href="/"
              data-nav-stagger="true"
              onClick={handleLogoClick}
              className="nav-logo-link shrink-0"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-surface/90 text-ember">
                <RazorBladeIcon className="h-4 w-4" />
              </span>
              <span className="font-display text-lg sm:text-xl font-bold uppercase tracking-[0.06em] leading-none text-ink">
                {BRAND.wordmarkPrimary}{" "}
                <span className="text-ember">{BRAND.wordmarkConnector}</span>{" "}
                {BRAND.wordmarkSecondary}
              </span>
            </Link>

            {/* Centre: Existing Links + Gliding Hover Capsule + Active Underline */}
            <Suspense fallback={<StaticDesktopNavFallback />}>
              <DesktopNavLinks />
            </Suspense>

            {/* Right (Desktop >= 820px): Pill CTA Button ("BOOK NOW" + 16px arrow) */}
            <div className="nav-desktop-only shrink-0" data-nav-stagger="true">
              <Link href="/contact" className="nav-cta-pill">
                <span className="relative z-10">Book Now</span>
                <ArrowUpRightIcon className="nav-cta-arrow relative z-10" />
              </Link>
            </div>

            {/* Right (Mobile < 820px): Interruptible Two-Line -> X Hamburger */}
            <div className="nav-mobile-only shrink-0" data-nav-stagger="true">
              <button
                ref={triggerBtnRef}
                type="button"
                onClick={toggleMenu}
                aria-expanded={isOpen}
                aria-controls="mobile-pill-navigation-card"
                aria-label={
                  isOpen ? "Close navigation menu" : "Open navigation menu"
                }
                className="nav-burger-btn"
              >
                <span
                  aria-hidden="true"
                  className="anim-burger-bar anim-burger-bar-top"
                />
                <span
                  aria-hidden="true"
                  className="anim-burger-bar anim-burger-bar-bottom"
                />
              </button>
            </div>
          </nav>
        </header>

        {/* Mobile Floating Rounded Card Panel (8px below pill, 24px radius) */}
        <div
          id="mobile-pill-navigation-card"
          ref={cardRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          data-open={isOpen ? "true" : "false"}
          className="nav-mobile-card nav-mobile-only"
        >
          <Suspense fallback={<StaticMobileNavFallback onNavigate={closeMenu} />}>
            <MobileDrawerNavLinks onNavigate={closeMenu} />
          </Suspense>
        </div>
      </div>
    </>
  );
}
