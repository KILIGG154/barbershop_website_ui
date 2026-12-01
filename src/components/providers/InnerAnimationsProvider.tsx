"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getInnerLenis } from "@/lib/lenis-store";
import { mountInnerScrollEngine } from "@/lib/inner-scroll-engine";
import {
  isLineSplitElement,
  prepareCredoScrubWords,
  runSplitRazorH1,
  splitElementIntoLines,
  waitForFontsReady,
} from "@/lib/text-splitter";

const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
const EASE_EXPO = "cubic-bezier(0.16, 1, 0.3, 1)";
const EASE_IN_OUT = "cubic-bezier(0.76, 0, 0.24, 1)";

const DUR_ENTER = 520;
const DUR_LINE = 700;
const DUR_REVEAL_TEXT = 800;
const DUR_REVEAL_IMAGE = 850;
const DUR_CURTAIN_CLOSE = 380;
const DUR_STAMP_IN = 260;
const DUR_STAMP_HOLD = 480;
const DUR_STAMP_OUT = 220;
const DUR_CURTAIN_OPEN = 560;

const STAGGER_TEXT = 70;
const STAGGER_CARD = 90;
const MAX_STAGGER_ITEMS = 5; // 6 items max (indices 0..5); remainder enter together
const MAX_CONCURRENT_ANIMS = 12;

// Track animated nodes in WeakSets so we NEVER mutate SSR-hydrated attributes synchronously
const revealedElements = new WeakSet<HTMLElement>();
const countedElements = new WeakSet<HTMLElement>();
const revealedPhotos = new WeakSet<HTMLElement>();
const drawnRazorLines = new WeakSet<HTMLElement>();
const razorSplitHeaders = new WeakSet<HTMLElement>();

let activeWaapiCount = 0;

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function getPillAnchorOffset(): number {
  return typeof window !== "undefined" && window.innerWidth < 820 ? -80 : -88;
}

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function isActiveRouteElement(el: HTMLElement): boolean {
  return (
    el.closest('[style*="display: none"], [style*="display:none"], [hidden]') ===
    null
  );
}

/**
 * Static route -> stamp mapping (G3: never sourced from arbitrary URL params).
 */
function getDestinationStampLabel(pathname: string, hash: string): string {
  if (pathname === "/services") {
    return hash === "#memberships" ? "PRICES" : "SERVICES";
  }
  if (pathname === "/about") {
    return "OUR STORY";
  }
  if (pathname === "/contact") {
    return hash === "#location" ? "FIND US" : "BOOK CHAIR";
  }
  return "STUDIO";
}

function playCappedWAAPI(
  el: HTMLElement,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions,
  signal?: AbortSignal,
  bypassCap = false
): Promise<void> {
  return new Promise((resolve) => {
    if (signal?.aborted || (!bypassCap && activeWaapiCount >= MAX_CONCURRENT_ANIMS)) {
      resolve();
      return;
    }

    activeWaapiCount += 1;
    let settled = false;

    const anim = el.animate(keyframes, {
      fill: "both",
      ...options,
    });

    const finalize = () => {
      if (settled) return;
      settled = true;
      activeWaapiCount = Math.max(0, activeWaapiCount - 1);
      if (signal) signal.removeEventListener("abort", finalize);
      try {
        anim.cancel();
      } catch {
        // Ignore
      }
      resolve();
    };

    if (signal) {
      signal.addEventListener("abort", finalize, { once: true });
    }

    anim.onfinish = finalize;
    anim.oncancel = finalize;
  });
}

async function decodeImageSafe(
  container: HTMLElement,
  timeoutMs = 300
): Promise<void> {
  const img = container.querySelector<HTMLImageElement>("img");
  if (!img) return;
  if (typeof img.decode !== "function") return;
  await Promise.race([
    img.decode().catch(() => undefined),
    new Promise<void>((resolve) => window.setTimeout(resolve, timeoutMs)),
  ]);
}

function runExpoCountUp(
  el: HTMLElement,
  reducedMotion: boolean,
  delayMs: number
) {
  if (countedElements.has(el)) return;
  countedElements.add(el);

  const rawText = el.getAttribute("data-count-up") || el.textContent || "";
  const match = rawText.match(/^([^\d]*)(\d+(?:\.\d+)?)(.*)$/);
  if (!match) return;

  const [, prefix, numStr, suffix] = match;
  const target = parseFloat(numStr);
  const decimals = numStr.includes(".") ? numStr.split(".")[1].length : 0;
  const padLen =
    !numStr.includes(".") && numStr.startsWith("0") && numStr.length > 1
      ? numStr.length
      : 0;

  if (reducedMotion || target <= 0) {
    el.textContent = rawText;
    return;
  }

  const duration = 1200;
  let rafId = 0;

  const startTimer = window.setTimeout(() => {
    // Build prefix + number + fading suffix spans inside fixed-width tabular host
    el.textContent = "";
    const numSpan = document.createElement("span");
    const suffixSpan = document.createElement("span");
    suffixSpan.textContent = suffix;
    suffixSpan.style.opacity = "0.25";
    suffixSpan.style.transition = `opacity 380ms ${EASE_OUT}`;

    if (prefix) {
      el.appendChild(document.createTextNode(prefix));
    }
    el.appendChild(numSpan);
    if (suffix) {
      el.appendChild(suffixSpan);
      requestAnimationFrame(() => {
        suffixSpan.style.opacity = "1";
      });
    }

    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = easeOutExpo(progress);
      const current = target * eased;
      const formatted =
        decimals > 0
          ? current.toFixed(decimals)
          : padLen > 0
            ? String(Math.round(current)).padStart(padLen, "0")
            : String(Math.round(current));

      numSpan.textContent = formatted;
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        el.textContent = rawText;
      }
    };

    rafId = requestAnimationFrame(tick);
  }, delayMs);

  void startTimer;
  void rafId;
}

interface ShearTransitionState {
  active: boolean;
  readyForOpen: Promise<void> | null;
}

function InnerAnimationsController({
  stageRef,
  curtainRootRef,
  topBladeRef,
  bottomBladeRef,
  stampRef,
}: {
  stageRef: React.RefObject<HTMLDivElement | null>;
  curtainRootRef: React.RefObject<HTMLDivElement | null>;
  topBladeRef: React.RefObject<HTMLDivElement | null>;
  bottomBladeRef: React.RefObject<HTMLDivElement | null>;
  stampRef: React.RefObject<HTMLSpanElement | null>;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const prevPathnameRef = useRef<string | null>(null);
  const navAbortRef = useRef<AbortController | null>(null);
  const watchdogRef = useRef<number | null>(null);
  const shearStateRef = useRef<ShearTransitionState>({
    active: false,
    readyForOpen: null,
  });

  const forceResetCurtains = () => {
    if (watchdogRef.current !== null) {
      window.clearTimeout(watchdogRef.current);
      watchdogRef.current = null;
    }
    shearStateRef.current = { active: false, readyForOpen: null };
    const root = curtainRootRef.current;
    const topBlade = topBladeRef.current;
    const bottomBlade = bottomBladeRef.current;
    const stamp = stampRef.current;
    if (root) root.removeAttribute("data-active");
    if (topBlade) {
      topBlade.getAnimations().forEach((a) => a.cancel());
      topBlade.style.transform = "translate3d(0, -103%, 0)";
    }
    if (bottomBlade) {
      bottomBlade.getAnimations().forEach((a) => a.cancel());
      bottomBlade.style.transform = "translate3d(0, 103%, 0)";
    }
    if (stamp) {
      stamp.getAnimations().forEach((a) => a.cancel());
      stamp.style.opacity = "0";
      stamp.style.transform = "scale(0.96)";
    }
  };

  // 1. Intercept internal link clicks (including `/` -> inner pages) for Shear Curtains + Stamp, `/` return fade, & Lenis #hash scroll
  useEffect(() => {
    const handlePopState = () => {
      navAbortRef.current?.abort();
      forceResetCurtains();
    };

    const handleDocumentClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = (event.target as Element | null)?.closest("a[href]") as
        | HTMLAnchorElement
        | null;
      if (!anchor) return;
      if (
        anchor.target === "_blank" ||
        anchor.hasAttribute("download") ||
        anchor.getAttribute("rel")?.includes("external")
      ) {
        return;
      }

      const rawHref = anchor.getAttribute("href");
      if (
        !rawHref ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:")
      ) {
        return;
      }

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      // Same-page #anchor smooth scroll via Lenis (duration ~1.1s, sharp quart ease)
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search &&
        url.hash
      ) {
        const targetEl = document.getElementById(url.hash.slice(1));
        if (targetEl) {
          event.preventDefault();
          window.history.pushState(null, "", url.hash);
          const lenis = getInnerLenis();
          const anchorOffset = getPillAnchorOffset();
          if (lenis && !reducedMotion) {
            lenis.scrollTo(targetEl, {
              offset: anchorOffset,
              duration: 1.1,
              easing: easeOutQuart,
            });
          } else {
            targetEl.scrollIntoView({
              behavior: reducedMotion ? "auto" : "smooth",
              block: "start",
            });
          }
        }
        return;
      }

      // Same-pathname top link (e.g. clicking "Services" while at `/services#memberships`)
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search &&
        !url.hash &&
        url.pathname !== "/"
      ) {
        event.preventDefault();
        if (window.location.hash) {
          window.history.pushState(null, "", `${url.pathname}${url.search}`);
        }
        const lenis = getInnerLenis();
        if (lenis && !reducedMotion) {
          lenis.scrollTo(0, { duration: 1.0, easing: easeOutQuart });
        } else {
          window.scrollTo({
            top: 0,
            behavior: reducedMotion ? "auto" : "smooth",
          });
        }
        return;
      }

      // Same-pathname navigation (e.g. query update on /contact)
      if (url.pathname === window.location.pathname) {
        return;
      }

      event.preventDefault();
      navAbortRef.current?.abort();
      const abortCtrl = new AbortController();
      navAbortRef.current = abortCtrl;

      const destHref = `${url.pathname}${url.search}${url.hash}`;
      const stageEl = stageRef.current;

      if (!stageEl || reducedMotion) {
        forceResetCurtains();
        router.push(destHref);
        return;
      }

      // Going back to `/` keeps simple 140ms opacity fade (no shear curtains)
      if (url.pathname === "/") {
        forceResetCurtains();
        const holdOut = stageEl.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 140,
          easing: EASE_IN_OUT,
          fill: "forwards",
        });

        const onAbort = () => holdOut.cancel();
        abortCtrl.signal.addEventListener("abort", onAbort, { once: true });

        holdOut.onfinish = () => {
          abortCtrl.signal.removeEventListener("abort", onAbort);
          if (!abortCtrl.signal.aborted) {
            router.push(destHref);
            requestAnimationFrame(() => {
              requestAnimationFrame(() => holdOut.cancel());
            });
          }
        };
        return;
      }

      // 5.3: Opposing Shear Curtains + Destination Title Stamp between inner pages
      const curtainRoot = curtainRootRef.current;
      const topBlade = topBladeRef.current;
      const bottomBlade = bottomBladeRef.current;
      const stamp = stampRef.current;

      if (!curtainRoot || !topBlade || !bottomBlade || !stamp) {
        router.push(destHref);
        return;
      }

      if (watchdogRef.current !== null) {
        window.clearTimeout(watchdogRef.current);
      }
      // G3: 4.0s safety watchdog accommodates cold dev route compiles + stamp hold while preventing stuck curtains
      watchdogRef.current = window.setTimeout(() => {
        forceResetCurtains();
      }, 4000);

      const stampTitle = getDestinationStampLabel(url.pathname, url.hash);
      stamp.textContent = stampTitle;
      curtainRoot.setAttribute("data-active", "true");

      // Capture current transforms in case user clicked mid-shear (smooth interruption)
      const topStart =
        getComputedStyle(topBlade).transform !== "none"
          ? getComputedStyle(topBlade).transform
          : "translate3d(0, -103%, 0)";
      const bottomStart =
        getComputedStyle(bottomBlade).transform !== "none"
          ? getComputedStyle(bottomBlade).transform
          : "translate3d(0, 103%, 0)";

      topBlade.getAnimations().forEach((a) => a.cancel());
      bottomBlade.getAnimations().forEach((a) => a.cancel());
      stamp.getAnimations().forEach((a) => a.cancel());

      const closePromise = (async () => {
        // 0 -> 380ms: Blades close smoothly from top & bottom to meet at the #FF5500 midline
        const tClose = topBlade.animate(
          [{ transform: topStart }, { transform: "translate3d(0, 0%, 0)" }],
          { duration: DUR_CURTAIN_CLOSE, easing: EASE_IN_OUT, fill: "forwards" }
        );
        const bClose = bottomBlade.animate(
          [
            { transform: bottomStart },
            { transform: "translate3d(0, 0%, 0)" },
          ],
          { duration: DUR_CURTAIN_CLOSE, easing: EASE_IN_OUT, fill: "forwards" }
        );

        await Promise.all([
          tClose.finished.catch(() => undefined),
          bClose.finished.catch(() => undefined),
        ]);

        if (abortCtrl.signal.aborted) return;

        topBlade.style.transform = "translate3d(0, 0%, 0)";
        bottomBlade.style.transform = "translate3d(0, 0%, 0)";
        tClose.cancel();
        bClose.cancel();

        // Trigger Next.js route swap behind closed blades
        router.push(destHref);

        // 380 -> 640ms: Destination stamp ("SERVICES", "OUR STORY", etc.) enters smoothly
        const stampIn = stamp.animate(
          [
            { opacity: 0, transform: "scale(0.94)" },
            { opacity: 1, transform: "scale(1)" },
          ],
          { duration: DUR_STAMP_IN, easing: EASE_EXPO, fill: "forwards" }
        );
        await stampIn.finished.catch(() => undefined);
        if (!abortCtrl.signal.aborted) {
          stamp.style.opacity = "1";
          stamp.style.transform = "scale(1)";
        }
        stampIn.cancel();

        if (abortCtrl.signal.aborted) return;

        // 640 -> 1120ms: Deliberate readable hold (480ms) so the destination word registers clearly
        await new Promise<void>((resolve) => {
          const holdTimer = window.setTimeout(resolve, DUR_STAMP_HOLD);
          abortCtrl.signal.addEventListener(
            "abort",
            () => {
              window.clearTimeout(holdTimer);
              resolve();
            },
            { once: true }
          );
        });
      })();

      shearStateRef.current = {
        active: true,
        readyForOpen: closePromise,
      };
    };

    window.addEventListener("popstate", handlePopState);
    document.addEventListener("click", handleDocumentClick, true);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      document.removeEventListener("click", handleDocumentClick, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, router, stageRef]);

  // 2. Inner-page arrival choreography, Shear Open, Viewport Observers, Scroll Engine & 1.5s Failsafe
  useEffect(() => {
    const prevPath = prevPathnameRef.current;
    prevPathnameRef.current = pathname;

    if (pathname === "/") {
      forceResetCurtains();
      return;
    }

    const enterAbort = new AbortController();
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let io: IntersectionObserver | null = null;
    let countIo: IntersectionObserver | null = null;
    let photoIo: IntersectionObserver | null = null;
    let razorIo: IntersectionObserver | null = null;
    let teardownScrollEngine: (() => void) | null = null;
    let resizeDebounceTimer: number | null = null;
    let failsafeTimer: number | null = null;
    let lastViewportWidth = window.innerWidth;
    let flashWipeBusyUntil = 0;

    const pausedHolds = new Map<HTMLElement, Animation>();

    // Defer setup by 1 rAF so React hydration completes cleanly with zero attribute mismatch
    const rafHandle = requestAnimationFrame(() => {
      if (enterAbort.signal.aborted) return;

      const hash = window.location.hash;
      const lenis = getInnerLenis();

      // Scroll reset or #hash target jump behind curtains / on arrival
      if (hash) {
        const hashEl = document.getElementById(hash.slice(1));
        if (hashEl) {
          const anchorOffset = getPillAnchorOffset();
          if (shearStateRef.current.active || reducedMotion) {
            if (lenis) {
              lenis.scrollTo(hashEl, { offset: anchorOffset, immediate: true });
            }
            const targetTop =
              hashEl.getBoundingClientRect().top +
              window.scrollY +
              anchorOffset;
            window.scrollTo({
              top: Math.max(0, targetTop),
              left: 0,
              behavior: "instant",
            });
          } else if (lenis) {
            lenis.scrollTo(hashEl, {
              offset: anchorOffset,
              duration: 1.1,
              easing: easeOutQuart,
            });
          } else {
            hashEl.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }
      } else if (prevPath !== null && prevPath !== pathname) {
        if (lenis) {
          lenis.scrollTo(0, { immediate: true });
        }
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }

      if (prevPath !== null && prevPath !== pathname) {
        const mainH1 = Array.from(
          stageEl.querySelectorAll<HTMLElement>("h1")
        ).find(isActiveRouteElement);
        if (mainH1) {
          if (!mainH1.hasAttribute("tabindex")) {
            mainH1.setAttribute("tabindex", "-1");
          }
          mainH1.focus({ preventScroll: true });
        }
      }

      // Prepare House Credo words if present on `/about`
      const credoEls = Array.from(
        stageEl.querySelectorAll<HTMLElement>("[data-credo-scrub]")
      ).filter(isActiveRouteElement);
      for (const credoEl of credoEls) {
        if (!reducedMotion) {
          prepareCredoScrubWords(credoEl);
        }
      }

      // Mount G1 single batched scroll engine
      teardownScrollEngine = mountInnerScrollEngine(stageEl);

      // Collect animation candidates (ignoring Next.js 16 hidden <Activity> cached routes)
      const splitH1s = Array.from(
        stageEl.querySelectorAll<HTMLElement>("[data-split-razor]")
      ).filter((el) => isActiveRouteElement(el) && !razorSplitHeaders.has(el));

      const razorLines = Array.from(
        stageEl.querySelectorAll<HTMLElement>("[data-razor-line]")
      ).filter((el) => isActiveRouteElement(el) && !drawnRazorLines.has(el));

      const lineSplitTargets = Array.from(
        stageEl.querySelectorAll<HTMLElement>("[data-split-lines]")
      ).filter((el) => isActiveRouteElement(el) && !revealedElements.has(el));

      const photoTargets = Array.from(
        stageEl.querySelectorAll<HTMLElement>(
          "[data-flash-wipe], [data-clip-reveal]"
        )
      ).filter((el) => isActiveRouteElement(el) && !revealedPhotos.has(el));

      const animTargets = Array.from(
        stageEl.querySelectorAll<HTMLElement>("[data-anim]")
      ).filter(
        (el) =>
          isActiveRouteElement(el) &&
          !revealedElements.has(el) &&
          !el.hasAttribute("data-split-razor") &&
          !el.hasAttribute("data-split-lines")
      );

      const countTargets = Array.from(
        stageEl.querySelectorAll<HTMLElement>("[data-count-up]")
      ).filter((el) => isActiveRouteElement(el) && !countedElements.has(el));

      // Stage initial hidden holds ONLY via WAAPI / custom properties post-hydration
      if (!reducedMotion) {
        for (const h1 of splitH1s) {
          const realSpan = h1.querySelector<HTMLElement>(".razor-h1-real");
          if (realSpan) realSpan.style.opacity = "0";
        }

        for (const line of razorLines) {
          line.style.setProperty("--razor-scale", "0");
        }

        for (const pEl of lineSplitTargets) {
          const hold = pEl.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: DUR_ENTER,
            easing: EASE_OUT,
            fill: "both",
          });
          hold.pause();
          pausedHolds.set(pEl, hold);
        }

        for (const photo of photoTargets) {
          const media =
            photo.querySelector<HTMLElement>("[data-photo-surface]") ??
            photo.querySelector<HTMLElement>("img");
          if (media) {
            const hold = media.animate([{ opacity: 0 }, { opacity: 1 }], {
              duration: DUR_ENTER,
              easing: EASE_OUT,
              fill: "both",
            });
            hold.pause();
            pausedHolds.set(media, hold);
          }
        }

        for (const el of animTargets) {
          const kind = el.getAttribute("data-anim");
          const kf: Keyframe[] =
            kind === "mask-up"
              ? [
                  { transform: "translate3d(0, 112%, 0)" },
                  { transform: "translate3d(0, 0, 0)" },
                ]
              : kind === "card-media"
                ? [
                    { opacity: 0, transform: "scale(0.95)" },
                    { opacity: 1, transform: "scale(1)" },
                  ]
                : [
                    { opacity: 0, transform: "translate3d(0, 22px, 0)" },
                    { opacity: 1, transform: "translate3d(0, 0, 0)" },
                  ];

          const hold = el.animate(kf, {
            duration: DUR_ENTER,
            easing: EASE_OUT,
            fill: "both",
          });
          hold.pause();
          pausedHolds.set(el, hold);
        }
      }

      // G5: 2.6s Failsafe — reveals anything missed by an observer after shear + stamp hold completes
      failsafeTimer = window.setTimeout(() => {
        for (const [, hold] of pausedHolds) {
          hold.cancel();
        }
        pausedHolds.clear();
        for (const h1 of splitH1s) {
          const realSpan = h1.querySelector<HTMLElement>(".razor-h1-real");
          if (realSpan) realSpan.style.opacity = "1";
        }
        for (const line of razorLines) {
          line.style.setProperty("--razor-scale", "1");
        }
        stageEl
          .querySelectorAll<HTMLElement>("[data-crosshairs]")
          .forEach((c) => c.setAttribute("data-locked", "true"));
      }, 2600);

      // Helper: Reveal a batch of standard [data-anim] elements
      const revealStandardBatch = (elements: HTMLElement[]) => {
        const groups = new Map<Element, HTMLElement[]>();
        for (const el of elements) {
          if (revealedElements.has(el)) continue;
          revealedElements.add(el);
          const grp =
            el.closest("[data-anim-group]") ?? el.parentElement ?? stageEl;
          const bucket = groups.get(grp) ?? [];
          bucket.push(el);
          groups.set(grp, bucket);
        }

        for (const [, items] of groups) {
          items.forEach((el, idx) => {
            const hold = pausedHolds.get(el);
            if (hold) {
              pausedHolds.delete(el);
              hold.cancel();
            }

            const hasCrosshairs = el.hasAttribute("data-crosshairs");
            const hasFeaturedSheen = el.hasAttribute("data-featured-sheen");

            if (reducedMotion) {
              if (hasCrosshairs) el.setAttribute("data-locked", "true");
              if (hasFeaturedSheen) el.setAttribute("data-sheen-fired", "true");
              return;
            }

            const customDelayAttr = Number(
              el.getAttribute("data-anim-delay") || "0"
            );
            const staggerStep = Number(
              el.closest("[data-stagger-ms]")?.getAttribute("data-stagger-ms") ||
                String(STAGGER_CARD)
            );
            const cappedIdx = Math.min(idx, MAX_STAGGER_ITEMS);
            const delay = customDelayAttr + cappedIdx * staggerStep;
            const kind = el.getAttribute("data-anim");

            const keyframes: Keyframe[] =
              kind === "mask-up"
                ? [
                    { transform: "translate3d(0, 112%, 0)" },
                    { transform: "translate3d(0, 0, 0)" },
                  ]
                : kind === "card-media"
                  ? [
                      { opacity: 0, transform: "scale(0.95)" },
                      { opacity: 1, transform: "scale(1)" },
                    ]
                  : [
                      { opacity: 0, transform: "translate3d(0, 22px, 0)" },
                      { opacity: 1, transform: "translate3d(0, 0, 0)" },
                    ];

            const dur = kind === "mask-up" ? 640 : DUR_ENTER;
            const easing = kind === "mask-up" ? EASE_EXPO : EASE_OUT;

            if (hasCrosshairs) {
              window.setTimeout(() => {
                if (!enterAbort.signal.aborted) {
                  el.setAttribute("data-locked", "true");
                }
              }, delay + 280);
            }
            if (hasFeaturedSheen) {
              window.setTimeout(() => {
                if (!enterAbort.signal.aborted) {
                  el.setAttribute("data-sheen-fired", "true");
                }
              }, delay + 220);
            }

            void playCappedWAAPI(
              el,
              keyframes,
              { duration: dur, delay, easing },
              enterAbort.signal
            );
          });
        }
      };

      // Helper: Reveal a [data-split-lines] paragraph
      const revealSplitLines = async (el: HTMLElement) => {
        if (revealedElements.has(el)) return;
        revealedElements.add(el);

        if (reducedMotion) {
          const hold = pausedHolds.get(el);
          if (hold) {
            pausedHolds.delete(el);
            hold.cancel();
          }
          return;
        }

        await waitForFontsReady(320);
        if (enterAbort.signal.aborted) return;

        const hold = pausedHolds.get(el);
        if (hold) {
          pausedHolds.delete(el);
          hold.cancel();
        }

        const lineInners = splitElementIntoLines(el);
        lineInners.forEach((inner, idx) => {
          const delay = Math.min(idx, 5) * STAGGER_TEXT;
          void playCappedWAAPI(
            inner,
            [
              { transform: "translate3d(0, 112%, 0)" },
              { transform: "translate3d(0, 0, 0)" },
            ],
            {
              duration: DUR_REVEAL_TEXT,
              delay,
              easing: EASE_EXPO,
            },
            enterAbort.signal
          );
        });
      };

      // Helper: Reveal a photo via Two-Stage #FF5500 Flash-Wipe (max 1 active in viewport) or Quiet Clip Uncover
      const revealPhotoBatch = (photos: HTMLElement[]) => {
        photos.forEach((photo, batchIdx) => {
          if (revealedPhotos.has(photo)) return;
          revealedPhotos.add(photo);

          const media =
            photo.querySelector<HTMLElement>("[data-photo-surface]") ??
            photo.querySelector<HTMLElement>("img");

          if (reducedMotion || !media) {
            if (media) {
              const hold = pausedHolds.get(media);
              if (hold) {
                pausedHolds.delete(media);
                hold.cancel();
              }
            }
            return;
          }

          const now = performance.now();
          const wantsFlash = photo.hasAttribute("data-flash-wipe");
          const canRunFlash =
            wantsFlash && batchIdx === 0 && now >= flashWipeBusyUntil;

          if (canRunFlash) {
            flashWipeBusyUntil = now + DUR_REVEAL_IMAGE;
          }

          void (async () => {
            await decodeImageSafe(photo, 300);
            if (enterAbort.signal.aborted) return;

            const hold = pausedHolds.get(media);
            if (hold) {
              pausedHolds.delete(media);
              hold.cancel();
            }

            if (canRunFlash) {
              // 5.1a: Two-stage #FF5500 flash-wipe (0..320ms cover -> 320..850ms exit + scale 1.10 -> 1.0)
              let block = photo.querySelector<HTMLElement>(".flash-wipe-block");
              if (!block) {
                block = document.createElement("span");
                block.className = "flash-wipe-block";
                block.setAttribute("aria-hidden", "true");
                photo.appendChild(block);
              }

              void playCappedWAAPI(
                media,
                [
                  { opacity: 0, transform: "scale(1.1)" },
                  { opacity: 0, transform: "scale(1.1)", offset: 0.37 },
                  { opacity: 1, transform: "scale(1.1)", offset: 0.39 },
                  { opacity: 1, transform: "scale(1)" },
                ],
                { duration: DUR_REVEAL_IMAGE, easing: EASE_EXPO },
                enterAbort.signal,
                true
              );

              await playCappedWAAPI(
                block,
                [
                  { transform: "translate3d(-103%, 0, 0)" },
                  { transform: "translate3d(0%, 0, 0)", offset: 0.38 },
                  { transform: "translate3d(103%, 0, 0)" },
                ],
                { duration: DUR_REVEAL_IMAGE, easing: EASE_EXPO },
                enterAbort.signal,
                true
              );

              block.remove();
            } else {
              // Quiet clip-path uncover staggered by 90ms for extra images in the same view
              const delay = Math.min(batchIdx, 4) * STAGGER_CARD;
              void playCappedWAAPI(
                media,
                [
                  {
                    opacity: 1,
                    clipPath: "inset(0 100% 0 0)",
                    transform: "scale(1.07)",
                  },
                  {
                    opacity: 1,
                    clipPath: "inset(0 0% 0 0)",
                    transform: "scale(1)",
                  },
                ],
                { duration: 760, delay, easing: EASE_EXPO },
                enterAbort.signal
              );
            }
          })();
        });
      };

      const startPageChoreography = () => {
        if (enterAbort.signal.aborted) return;

        // 1. Hero Split-Razor H1s
        for (const h1 of splitH1s) {
          razorSplitHeaders.add(h1);
          const realSpan = h1.querySelector<HTMLElement>(".razor-h1-real");
          if (reducedMotion) {
            if (realSpan) realSpan.style.opacity = "1";
          } else {
            void waitForFontsReady(300).then(() => {
              if (!enterAbort.signal.aborted) {
                void runSplitRazorH1(h1, enterAbort.signal);
              }
            });
          }
        }

        // 2. Razor Lines Observer
        razorIo = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const target = entry.target as HTMLElement;
              razorIo?.unobserve(target);
              if (drawnRazorLines.has(target)) continue;
              drawnRazorLines.add(target);

              if (reducedMotion) {
                target.style.setProperty("--razor-scale", "1");
                continue;
              }

              const start = performance.now();
              const step = (now: number) => {
                if (enterAbort.signal.aborted) return;
                const p = Math.min(1, (now - start) / DUR_LINE);
                const eased = easeOutExpo(p);
                target.style.setProperty("--razor-scale", eased.toFixed(4));
                if (p < 1) {
                  requestAnimationFrame(step);
                } else {
                  target.style.setProperty("--razor-scale", "1");
                }
              };
              requestAnimationFrame(step);
            }
          },
          { threshold: 0.1, rootMargin: "0px 0px -10% 0px" }
        );
        for (const rLine of razorLines) {
          razorIo.observe(rLine);
        }

        // 3. Photos Observer
        photoIo = new IntersectionObserver(
          (entries) => {
            const entering: HTMLElement[] = [];
            for (const entry of entries) {
              if (entry.isIntersecting) {
                const target = entry.target as HTMLElement;
                photoIo?.unobserve(target);
                entering.push(target);
              }
            }
            if (entering.length > 0) {
              revealPhotoBatch(entering);
            }
          },
          { threshold: 0.1, rootMargin: "0px 0px -10% 0px" }
        );
        for (const p of photoTargets) {
          photoIo.observe(p);
        }

        // 4. Standard & Split-Line Observer (rootMargin: "0px 0px -12% 0px", threshold: 0.1)
        io = new IntersectionObserver(
          (entries) => {
            const standardEntering: HTMLElement[] = [];
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const target = entry.target as HTMLElement;
              io?.unobserve(target);
              if (target.hasAttribute("data-split-lines")) {
                void revealSplitLines(target);
              } else {
                standardEntering.push(target);
              }
            }
            if (standardEntering.length > 0) {
              revealStandardBatch(standardEntering);
            }
          },
          { threshold: 0.1, rootMargin: "0px 0px -12% 0px" }
        );

        for (const el of lineSplitTargets) {
          io.observe(el);
        }
        for (const el of animTargets) {
          io.observe(el);
        }

        // 5. Count-Up Observer (40% visible, staggered 100ms across section)
        countIo = new IntersectionObserver(
          (entries) => {
            let batchIndex = 0;
            for (const entry of entries) {
              if (entry.isIntersecting) {
                const target = entry.target as HTMLElement;
                countIo?.unobserve(target);
                runExpoCountUp(target, reducedMotion, batchIndex * 100);
                batchIndex += 1;
              }
            }
          },
          { threshold: 0.4 }
        );
        for (const cEl of countTargets) {
          countIo.observe(cEl);
        }
      };

      // Coordinate arrival with active Shear Curtains (380 -> 800ms open, overlapping intro at 400ms)
      const shear = shearStateRef.current;
      if (shear.active && shear.readyForOpen && !reducedMotion) {
        const readyPromise = shear.readyForOpen;
        void readyPromise.then(() => {
          if (enterAbort.signal.aborted) return;

          const curtainRoot = curtainRootRef.current;
          const topBlade = topBladeRef.current;
          const bottomBlade = bottomBladeRef.current;
          const stamp = stampRef.current;

          if (!curtainRoot || !topBlade || !bottomBlade || !stamp) {
            forceResetCurtains();
            startPageChoreography();
            return;
          }

          // Start new page intro 140ms into the 560ms curtain open so headlines settle smoothly as blades clear
          window.setTimeout(() => {
            startPageChoreography();
          }, 140);

          const sOut = stamp.animate(
            [
              { opacity: 1, transform: "scale(1)" },
              { opacity: 0, transform: "scale(1.03)" },
            ],
            { duration: DUR_STAMP_OUT, easing: EASE_OUT, fill: "forwards" }
          );

          const tOpen = topBlade.animate(
            [
              { transform: "translate3d(0, 0%, 0)" },
              { transform: "translate3d(0, -103%, 0)" },
            ],
            { duration: DUR_CURTAIN_OPEN, easing: EASE_EXPO, fill: "forwards" }
          );

          const bOpen = bottomBlade.animate(
            [
              { transform: "translate3d(0, 0%, 0)" },
              { transform: "translate3d(0, 103%, 0)" },
            ],
            { duration: DUR_CURTAIN_OPEN, easing: EASE_EXPO, fill: "forwards" }
          );

          void Promise.all([
            sOut.finished.catch(() => undefined),
            tOpen.finished.catch(() => undefined),
            bOpen.finished.catch(() => undefined),
          ]).then(() => {
            forceResetCurtains();
          });
        });
      } else if (prevPath === "/" && !reducedMotion) {
        void playCappedWAAPI(
          stageEl,
          [{ opacity: 0 }, { opacity: 1 }],
          { duration: 220, easing: EASE_OUT },
          enterAbort.signal,
          true
        );
        startPageChoreography();
      } else {
        startPageChoreography();
      }

      // G2: Re-split revealed [data-split-lines] on 150ms debounced horizontal resize without replaying
      const onResize = () => {
        if (window.innerWidth === lastViewportWidth) return;
        lastViewportWidth = window.innerWidth;
        if (resizeDebounceTimer !== null) {
          window.clearTimeout(resizeDebounceTimer);
        }
        resizeDebounceTimer = window.setTimeout(() => {
          const allSplit = Array.from(
            stageEl.querySelectorAll<HTMLElement>("[data-split-lines]")
          );
          for (const el of allSplit) {
            if (isLineSplitElement(el)) {
              splitElementIntoLines(el);
            }
          }
        }, 150);
      };

      window.addEventListener("resize", onResize, { passive: true });
      enterAbort.signal.addEventListener(
        "abort",
        () => window.removeEventListener("resize", onResize),
        { once: true }
      );
    });

    return () => {
      cancelAnimationFrame(rafHandle);
      enterAbort.abort();
      if (failsafeTimer !== null) window.clearTimeout(failsafeTimer);
      if (resizeDebounceTimer !== null) window.clearTimeout(resizeDebounceTimer);
      io?.disconnect();
      countIo?.disconnect();
      photoIo?.disconnect();
      razorIo?.disconnect();
      teardownScrollEngine?.();
      for (const [, hold] of pausedHolds) {
        hold.cancel();
      }
      pausedHolds.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, stageRef]);

  return null;
}

export function InnerAnimationsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const curtainRootRef = useRef<HTMLDivElement>(null);
  const topBladeRef = useRef<HTMLDivElement>(null);
  const bottomBladeRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLSpanElement>(null);

  return (
    <div ref={stageRef} data-inner-page-stage="true">
      {children}

      {/* Opposing Obsidian Shear Curtains + Destination Title Stamp (hidden & inert until route shear) */}
      <div
        ref={curtainRootRef}
        aria-hidden="true"
        className="shear-curtain-root"
      >
        <div ref={topBladeRef} className="shear-blade-top" />
        <div ref={bottomBladeRef} className="shear-blade-bottom" />
        <div className="shear-stamp-wrap">
          <span ref={stampRef} className="shear-stamp-label" />
        </div>
      </div>

      <Suspense fallback={null}>
        <InnerAnimationsController
          stageRef={stageRef}
          curtainRootRef={curtainRootRef}
          topBladeRef={topBladeRef}
          bottomBladeRef={bottomBladeRef}
          stampRef={stampRef}
        />
      </Suspense>
    </div>
  );
}
