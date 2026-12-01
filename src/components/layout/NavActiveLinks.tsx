"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS } from "@/config/brand";
import { getHomeLenis } from "@/lib/lenis-store";
import { ArrowUpRightIcon } from "@/components/ui/Icons";

const CAPSULE_BASE_W = 64;
const UNDERLINE_BASE_W = 48;

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

interface LinkMetric {
  x: number;
  w: number;
}

export function DesktopNavLinks() {
  const pathname = usePathname();
  const listRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const capsuleRef = useRef<HTMLSpanElement>(null);
  const underlineRef = useRef<HTMLSpanElement>(null);

  const wasInsideRef = useRef(false);
  const leaveTimerRef = useRef<number | null>(null);
  const capsuleWillChangeTimerRef = useRef<number | null>(null);
  const underlineWillChangeTimerRef = useRef<number | null>(null);

  const [linkRects, setLinkRects] = useState<LinkMetric[]>([]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [capsuleVisible, setCapsuleVisible] = useState(false);
  const [capsuleWarm, setCapsuleWarm] = useState(false);

  // Scroll-spy state for `#memberships` on `/services` and `#location` on `/contact`
  const [scrollSpy, setScrollSpy] = useState<{
    route: string;
    section: "prices" | "location" | null;
  }>({ route: "", section: null });

  const pricesInView =
    scrollSpy.route === pathname && scrollSpy.section === "prices";
  const locationInView =
    scrollSpy.route === pathname && scrollSpy.section === "location";

  // Measure link x/width once per layout/resize/font-load (never on mousemove)
  const measureAllLinks = useCallback(() => {
    const ul = listRef.current;
    if (!ul) return;
    const ulRect = ul.getBoundingClientRect();
    const metrics: LinkMetric[] = NAV_LINKS.map((_, idx) => {
      const el = itemRefs.current[idx];
      if (!el) return { x: 0, w: CAPSULE_BASE_W };
      const r = el.getBoundingClientRect();
      return {
        x: r.left - ulRect.left,
        w: Math.max(24, r.width),
      };
    });
    setLinkRects((prev) => {
      if (
        prev.length === metrics.length &&
        prev.every(
          (m, i) =>
            Math.abs(m.x - metrics[i].x) < 0.25 &&
            Math.abs(m.w - metrics[i].w) < 0.25
        )
      ) {
        return prev;
      }
      return metrics;
    });
  }, []);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      measureAllLinks();
    });
    return () => cancelAnimationFrame(rafId);
  }, [measureAllLinks, pathname]);

  useEffect(() => {
    const ul = listRef.current;
    if (!ul) return;

    const ro = new ResizeObserver(() => {
      measureAllLinks();
    });
    ro.observe(ul);
    itemRefs.current.forEach((el) => {
      if (el) ro.observe(el);
    });

    if (typeof document !== "undefined" && "fonts" in document) {
      void document.fonts.ready.then(() => {
        measureAllLinks();
      });
    }

    return () => {
      ro.disconnect();
    };
  }, [measureAllLinks]);

  // IntersectionObserver scroll-spy for `/services#memberships` ("Prices") & `/contact#location` ("Find Us")
  useEffect(() => {
    if (pathname === "/services") {
      const target = document.getElementById("memberships");
      if (!target) return;
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            setScrollSpy({
              route: "/services",
              section: entry.isIntersecting ? "prices" : null,
            });
          }
        },
        { rootMargin: "-28% 0px -42% 0px", threshold: 0 }
      );
      io.observe(target);
      return () => io.disconnect();
    }

    if (pathname === "/contact") {
      const target = document.getElementById("location");
      if (!target) return;
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            setScrollSpy({
              route: "/contact",
              section: entry.isIntersecting ? "location" : null,
            });
          }
        },
        { rootMargin: "-22% 0px -45% 0px", threshold: 0 }
      );
      io.observe(target);
      return () => io.disconnect();
    }
  }, [pathname]);

  // Resolve active index from current route + scroll-spy
  const activeIdx = (() => {
    if (pathname === "/") {
      return NAV_LINKS.findIndex((l) => l.href === "/");
    }
    if (pathname === "/services") {
      return pricesInView
        ? NAV_LINKS.findIndex((l) => l.href === "/services#memberships")
        : NAV_LINKS.findIndex((l) => l.href === "/services");
    }
    if (pathname === "/about") {
      return NAV_LINKS.findIndex((l) => l.href === "/about");
    }
    if (pathname === "/contact") {
      return locationInView
        ? NAV_LINKS.findIndex((l) => l.href === "/contact#location")
        : -1;
    }
    return -1;
  })();

  // Transient will-change on active underline during route / scroll-spy glides
  useEffect(() => {
    const el = underlineRef.current;
    if (!el) return;
    el.style.willChange = "transform, opacity";
    if (underlineWillChangeTimerRef.current !== null) {
      window.clearTimeout(underlineWillChangeTimerRef.current);
    }
    underlineWillChangeTimerRef.current = window.setTimeout(() => {
      if (underlineRef.current) {
        underlineRef.current.style.willChange = "";
      }
    }, 320);
  }, [activeIdx]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
      }
      if (capsuleWillChangeTimerRef.current !== null) {
        window.clearTimeout(capsuleWillChangeTimerRef.current);
      }
      if (underlineWillChangeTimerRef.current !== null) {
        window.clearTimeout(underlineWillChangeTimerRef.current);
      }
    };
  }, []);

  const activateCapsuleAt = useCallback((idx: number) => {
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }

    const capEl = capsuleRef.current;
    if (capEl) {
      capEl.style.willChange = "transform, opacity";
      if (capsuleWillChangeTimerRef.current !== null) {
        window.clearTimeout(capsuleWillChangeTimerRef.current);
      }
      capsuleWillChangeTimerRef.current = window.setTimeout(() => {
        if (capsuleRef.current) {
          capsuleRef.current.style.willChange = "";
        }
      }, 300);
    }

    if (!wasInsideRef.current) {
      // Cold entry from outside: snap position immediately (0ms transform), fade opacity 0 -> 1 (160ms)
      setCapsuleWarm(false);
      setHoveredIdx(idx);
      setCapsuleVisible(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          wasInsideRef.current = true;
          setCapsuleWarm(true);
        });
      });
    } else {
      // Already warm inside links bar: glide smoothly (240ms --ease-out)
      setCapsuleWarm(true);
      setHoveredIdx(idx);
      setCapsuleVisible(true);
    }
  }, []);

  const scheduleCapsuleHide = useCallback(() => {
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
    }
    // 80ms grace delay prevents flicker when crossing the 4px gap between links
    leaveTimerRef.current = window.setTimeout(() => {
      setCapsuleVisible(false);
      leaveTimerRef.current = window.setTimeout(() => {
        wasInsideRef.current = false;
        setCapsuleWarm(false);
        setHoveredIdx(null);
      }, 170);
    }, 80);
  }, []);

  const handlePointerEnterLink = useCallback(
    (idx: number, event: React.PointerEvent<HTMLAnchorElement>) => {
      if (event.pointerType !== "mouse") return;
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        return;
      }
      activateCapsuleAt(idx);
    },
    [activateCapsuleAt]
  );

  const handleFocusVisibleLink = useCallback(
    (idx: number, event: React.FocusEvent<HTMLAnchorElement>) => {
      if (event.currentTarget.matches(":focus-visible")) {
        activateCapsuleAt(idx);
      }
    },
    [activateCapsuleAt]
  );

  const handleLinkClick = useCallback(
    (href: string, event: React.MouseEvent<HTMLAnchorElement>) => {
      if (href === "/" && pathname === "/") {
        event.preventDefault();
        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        const homeLenis = getHomeLenis();
        if (homeLenis && !reduced) {
          homeLenis.scrollTo(0, { duration: 1.1, easing: easeOutExpo });
        } else {
          window.scrollTo({
            top: 0,
            behavior: reduced ? "auto" : "smooth",
          });
        }
      }
    },
    [pathname]
  );

  const capMetric =
    hoveredIdx !== null && linkRects[hoveredIdx]
      ? linkRects[hoveredIdx]
      : { x: 0, w: CAPSULE_BASE_W };

  const activeMetric =
    activeIdx >= 0 && linkRects[activeIdx] ? linkRects[activeIdx] : null;
  const underX = activeMetric ? activeMetric.x + 16 : 0;
  const underW = activeMetric ? Math.max(12, activeMetric.w - 32) : UNDERLINE_BASE_W;

  return (
    <ul
      ref={listRef}
      onPointerLeave={scheduleCapsuleHide}
      className="nav-links-list nav-desktop-only"
    >
      {/* Gliding Hover Capsule (behind text) */}
      <span
        ref={capsuleRef}
        aria-hidden="true"
        data-warm={capsuleWarm ? "true" : "false"}
        className="nav-hover-capsule"
        style={{
          opacity: capsuleVisible && hoveredIdx !== null ? 1 : 0,
          transform: `translate3d(${capMetric.x.toFixed(2)}px, 0, 0) scaleX(${(
            capMetric.w / CAPSULE_BASE_W
          ).toFixed(4)})`,
        }}
      />

      {NAV_LINKS.map((item, idx) => {
        const isActive = idx === activeIdx;
        const isHashActive = isActive && item.href.includes("#");

        return (
          <li key={item.label} data-nav-stagger="true">
            <Link
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              href={item.href}
              data-active={isActive ? "true" : "false"}
              aria-current={
                isActive ? (isHashActive ? "location" : "page") : undefined
              }
              onPointerEnter={(e) => handlePointerEnterLink(idx, e)}
              onFocus={(e) => handleFocusVisibleLink(idx, e)}
              onBlur={scheduleCapsuleHide}
              onClick={(e) => handleLinkClick(item.href, e)}
              className="nav-item-link"
            >
              {item.label}
            </Link>
          </li>
        );
      })}

      {/* Gliding 2px #FF5500 Active Underline (inset 16px from link padding) */}
      <span
        ref={underlineRef}
        aria-hidden="true"
        className="nav-active-underline"
        style={{
          opacity: activeMetric ? 1 : 0,
          transform: `translate3d(${underX.toFixed(2)}px, 0, 0) scaleX(${(
            underW / UNDERLINE_BASE_W
          ).toFixed(4)})`,
        }}
      />
    </ul>
  );
}

export function StaticDesktopNavFallback() {
  return (
    <ul className="nav-links-list nav-desktop-only">
      {NAV_LINKS.map((item) => (
        <li key={item.label} data-nav-stagger="true">
          <Link href={item.href} className="nav-item-link">
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function MobileDrawerNavLinks({
  onNavigate,
}: {
  onNavigate: () => void;
}) {
  const pathname = usePathname();

  const handleMobileLinkClick = (
    href: string,
    event: React.MouseEvent<HTMLAnchorElement>
  ) => {
    onNavigate();
    if (href === "/" && pathname === "/") {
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
  };

  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col divide-y divide-white/10">
        {NAV_LINKS.map((item, idx) => {
          const isHashLink = item.href.includes("#");
          const isActive =
            !isHashLink &&
            (item.href === "/" ? pathname === "/" : pathname === item.href);

          return (
            <li
              key={item.label}
              className="nav-mobile-item"
              style={{ "--item-idx": idx } as React.CSSProperties}
            >
              <Link
                href={item.href}
                onClick={(e) => handleMobileLinkClick(item.href, e)}
                aria-current={isActive ? "page" : undefined}
                className={`nav-mobile-mask flex items-center justify-between px-3 py-3 min-h-12 rounded-xl font-display text-xl uppercase tracking-wide transition-opacity duration-150 ${
                  isActive
                    ? "text-ink font-bold"
                    : "text-ink/80 hover:text-ink"
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-ember"
                    />
                  )}
                  <span>{item.label}</span>
                </span>
                <span className="font-mono text-[11px] tracking-[0.2em] text-muted">
                  0{idx + 1}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Mobile CTA as final staggered item inside the rounded card */}
      <div
        className="nav-mobile-item pt-2"
        style={{ "--item-idx": NAV_LINKS.length } as React.CSSProperties}
      >
        <div className="nav-mobile-mask">
          <Link
            href="/contact"
            onClick={onNavigate}
            className="nav-cta-pill w-full"
          >
            <span className="relative z-10">Book Now</span>
            <ArrowUpRightIcon className="nav-cta-arrow relative z-10" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function StaticMobileNavFallback({
  onNavigate,
}: {
  onNavigate: () => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col divide-y divide-white/10">
        {NAV_LINKS.map((item, idx) => (
          <li
            key={item.label}
            className="nav-mobile-item"
            style={{ "--item-idx": idx } as React.CSSProperties}
          >
            <Link
              href={item.href}
              onClick={onNavigate}
              className="nav-mobile-mask flex items-center justify-between px-3 py-3 min-h-12 rounded-xl font-display text-xl uppercase tracking-wide text-ink/85"
            >
              <span>{item.label}</span>
              <span className="font-mono text-[11px] tracking-[0.2em] text-muted">
                0{idx + 1}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div
        className="nav-mobile-item pt-2"
        style={{ "--item-idx": NAV_LINKS.length } as React.CSSProperties}
      >
        <div className="nav-mobile-mask">
          <Link
            href="/contact"
            onClick={onNavigate}
            className="nav-cta-pill w-full"
          >
            <span className="relative z-10">Book Now</span>
            <ArrowUpRightIcon className="nav-cta-arrow relative z-10" />
          </Link>
        </div>
      </div>
    </div>
  );
}
