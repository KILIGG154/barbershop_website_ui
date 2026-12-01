import type Lenis from "lenis";
import { getInnerLenis, subscribeInnerLenis } from "@/lib/lenis-store";

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function isActiveRouteElement(el: HTMLElement): boolean {
  return (
    el.closest('[style*="display: none"], [style*="display:none"], [hidden]') ===
    null
  );
}

interface ParallaxRead {
  el: HTMLElement;
  offsetY: number;
}

interface WatermarkRead {
  el: HTMLElement;
  xVw: number;
}

interface SweepRead {
  el: HTMLElement;
  sweep: number;
  edgeOpacity: number;
}

interface CredoRead {
  words: HTMLElement[];
  progress: number;
}

interface PillarsRead {
  railEl: HTMLElement | null;
  cards: HTMLElement[];
  progress: number;
}

/**
 * G1: Single Lenis / native scroll subscriber & single batched rAF loop for all
 * scroll-linked inner-page effects. Reads all DOM rects first, writes all CSS
 * custom properties second, and sleeps (0 rAFs) whenever scroll velocity settles.
 */
export function mountInnerScrollEngine(stageEl: HTMLElement): () => void {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const isCoarsePointer = window.matchMedia(
    "(hover: none), (pointer: coarse)"
  ).matches;

  const headerEl = document.querySelector<HTMLElement>("[data-pill-navbar]");

  const skewCandidates = Array.from(
    stageEl.querySelectorAll<HTMLElement>("[data-velocity-skew]")
  ).filter(isActiveRouteElement);
  const parallaxCandidates = Array.from(
    stageEl.querySelectorAll<HTMLElement>("[data-parallax-media]")
  ).filter(isActiveRouteElement);
  const watermarkCandidates = Array.from(
    stageEl.querySelectorAll<HTMLElement>("[data-watermark]")
  ).filter(isActiveRouteElement);
  const sweepCandidates = Array.from(
    stageEl.querySelectorAll<HTMLElement>("[data-color-sweep]")
  ).filter(isActiveRouteElement);
  const credoCandidates = Array.from(
    stageEl.querySelectorAll<HTMLElement>("[data-credo-scrub]")
  ).filter(isActiveRouteElement);
  const pillarsCandidates = Array.from(
    stageEl.querySelectorAll<HTMLElement>("[data-pillars-section]")
  ).filter(isActiveRouteElement);

  // Near-viewport gating sets (prevents layout reads on off-screen sections)
  const activeSkew = new Set<HTMLElement>();
  const activeParallax = new Set<HTMLElement>();
  const activeWatermarks = new Set<HTMLElement>();
  const activeSweeps = new Set<HTMLElement>();
  const activeCredos = new Set<HTMLElement>();
  const activePillars = new Set<HTMLElement>();

  let rawVelocity = 0;
  let smoothedVelocity = 0;
  let lastScrollY = window.scrollY;
  let lastTickTime = performance.now();
  let rafId: number | null = null;
  let destroyed = false;

  const scheduleTick = () => {
    if (destroyed || rafId !== null) return;
    rafId = requestAnimationFrame(runFrame);
  };

  const gateIo = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const target = entry.target as HTMLElement;
        const vis = entry.isIntersecting;

        if (target.hasAttribute("data-velocity-skew")) {
          if (vis) activeSkew.add(target);
          else {
            activeSkew.delete(target);
            target.style.setProperty("--skew-y", "0deg");
          }
        }
        if (target.hasAttribute("data-parallax-media")) {
          if (vis) activeParallax.add(target);
          else activeParallax.delete(target);
        }
        if (target.hasAttribute("data-watermark")) {
          if (vis) activeWatermarks.add(target);
          else activeWatermarks.delete(target);
        }
        if (target.hasAttribute("data-color-sweep")) {
          if (vis) activeSweeps.add(target);
          else activeSweeps.delete(target);
        }
        if (target.hasAttribute("data-credo-scrub")) {
          if (vis) activeCredos.add(target);
          else activeCredos.delete(target);
        }
        if (target.hasAttribute("data-pillars-section")) {
          if (vis) {
            activePillars.add(target);
          } else {
            activePillars.delete(target);
            if (entry.boundingClientRect.top < 0) {
              const railEl = target.querySelector<HTMLElement>(
                "[data-pillars-rail]"
              );
              if (railEl) railEl.style.setProperty("--rail-progress", "1");
              target
                .querySelectorAll<HTMLElement>(".pillar-card")
                .forEach((c) => c.setAttribute("data-milestone-lit", "true"));
            }
          }
        }
      }
      scheduleTick();
    },
    { rootMargin: "220px 0px 220px 0px", threshold: 0 }
  );

  const allObserved = [
    ...skewCandidates,
    ...parallaxCandidates,
    ...watermarkCandidates,
    ...sweepCandidates,
    ...credoCandidates,
    ...pillarsCandidates,
  ];
  for (const el of allObserved) {
    gateIo.observe(el);
  }

  function runFrame(now: number) {
    rafId = null;
    if (destroyed) return;

    // ========================================================================
    // PHASE 1: READ ALL GEOMETRY & SCROLL METRICS
    // ========================================================================
    const vh = Math.max(1, window.innerHeight);
    const scrollY = window.scrollY;
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - vh
    );
    const pageProgress = clamp(scrollY / maxScroll, 0, 1);

    // Fallback native velocity when Lenis isn't supplying velocity directly
    const dt = Math.max(8, now - lastTickTime);
    if (getInnerLenis() === null) {
      rawVelocity = ((scrollY - lastScrollY) / dt) * 16;
    }
    lastScrollY = scrollY;
    lastTickTime = now;

    // Velocity smoothing (lerp 0.12) & decay toward 0 when wheel stops
    smoothedVelocity += (rawVelocity - smoothedVelocity) * 0.12;
    rawVelocity *= 0.82;
    if (Math.abs(smoothedVelocity) < 0.008 && Math.abs(rawVelocity) < 0.008) {
      smoothedVelocity = 0;
      rawVelocity = 0;
    }

    // Clamp subtle editorial skew to ±0.9deg max (zero bounce, crisp glyphs)
    const skewDeg =
      reducedMotion || isCoarsePointer
        ? 0
        : clamp(smoothedVelocity * 0.042, -0.9, 0.9);

    const skewTargets: { el: HTMLElement; hovered: boolean }[] = [];
    if (!reducedMotion && !isCoarsePointer) {
      let count = 0;
      for (const el of activeSkew) {
        if (count >= 10) break;
        skewTargets.push({ el, hovered: el.matches(":hover") });
        count += 1;
      }
    }

    const parallaxReads: ParallaxRead[] = [];
    if (!reducedMotion) {
      const maxPx = isCoarsePointer ? 12 : 24;
      for (const el of activeParallax) {
        const frame = el.parentElement ?? el;
        const rect = frame.getBoundingClientRect();
        const centerOffset =
          (rect.top + rect.height * 0.5 - vh * 0.5) / (vh * 0.65);
        const offsetY = clamp(-centerOffset * maxPx, -maxPx, maxPx);
        parallaxReads.push({ el, offsetY });
      }
    }

    const watermarkReads: WatermarkRead[] = [];
    if (!reducedMotion) {
      for (const el of activeWatermarks) {
        const host = el.closest("section") ?? el.parentElement ?? el;
        const rect = host.getBoundingClientRect();
        const totalTravel = Math.max(1, vh + rect.height);
        const prog = clamp((vh - rect.top) / totalTravel, 0, 1); // 0 -> 1
        const dir = Number(el.getAttribute("data-watermark-dir") || "-1");
        const maxVw = isCoarsePointer ? 5 : 10;
        const xVw = (prog * 2 - 1) * maxVw * dir;
        watermarkReads.push({ el, xVw });
      }
    }

    const sweepReads: SweepRead[] = [];
    for (const el of activeSweeps) {
      if (reducedMotion) {
        sweepReads.push({ el, sweep: 1, edgeOpacity: 0 });
        continue;
      }
      const rect = el.getBoundingClientRect();
      const centerY = rect.top + rect.height * 0.5;
      // Enters middle third at 0.72 * vh (0) -> completes across middle third by 0.34 * vh (1)
      const startY = vh * 0.72;
      const endY = vh * 0.34;
      const sweep = clamp((startY - centerY) / Math.max(1, startY - endY), 0, 1);
      const edgeOpacity = sweep > 0.02 && sweep < 0.98 ? 1 : 0;
      sweepReads.push({ el, sweep, edgeOpacity });
    }

    const credoReads: CredoRead[] = [];
    for (const el of activeCredos) {
      const words = Array.from(el.querySelectorAll<HTMLElement>(".credo-word"));
      if (words.length === 0) continue;
      if (reducedMotion) {
        credoReads.push({ words, progress: 1 });
        continue;
      }
      const rect = el.getBoundingClientRect();
      const startY = vh * 0.84;
      const endY = vh * 0.36;
      const progress = clamp(
        (startY - rect.top) / Math.max(1, startY - endY),
        0,
        1
      );
      credoReads.push({ words, progress });
    }

    const pillarsReads: PillarsRead[] = [];
    for (const section of activePillars) {
      const railEl = section.querySelector<HTMLElement>("[data-pillars-rail]");
      const cards = Array.from(
        section.querySelectorAll<HTMLElement>(".pillar-card")
      );
      if (reducedMotion) {
        pillarsReads.push({ railEl, cards, progress: 1 });
        continue;
      }
      const rect = section.getBoundingClientRect();
      const startY = vh * 0.8;
      const endY = vh * 0.22;
      const progress = clamp(
        (startY - rect.top) / Math.max(1, startY - endY),
        0,
        1
      );
      pillarsReads.push({ railEl, cards, progress });
    }

    // ========================================================================
    // PHASE 2: WRITE ALL CSS CUSTOM PROPERTIES & ATTRIBUTES
    // ========================================================================
    if (headerEl) {
      headerEl.style.setProperty("--razor-gauge", pageProgress.toFixed(4));
    }

    for (const item of skewTargets) {
      const applied = item.hovered ? 0 : skewDeg;
      item.el.style.setProperty("--skew-y", `${applied.toFixed(3)}deg`);
    }

    for (const p of parallaxReads) {
      p.el.style.setProperty("--parallax-y", `${p.offsetY.toFixed(2)}px`);
    }

    for (const wm of watermarkReads) {
      wm.el.style.setProperty("--wm-x", `${wm.xVw.toFixed(2)}vw`);
    }

    for (const sw of sweepReads) {
      sw.el.style.setProperty("--sweep", sw.sweep.toFixed(4));
      sw.el.style.setProperty("--sweep-edge-opacity", String(sw.edgeOpacity));
    }

    for (const cr of credoReads) {
      const total = cr.words.length;
      cr.words.forEach((wordEl, idx) => {
        const wordThreshold = idx / Math.max(1, total - 1);
        const delta = clamp((cr.progress - wordThreshold * 0.82) / 0.18, 0, 1);
        const op = 0.35 + delta * 0.65;
        wordEl.style.setProperty("--word-op", op.toFixed(3));
      });
    }

    const milestones = [0.16, 0.5, 0.82];
    for (const pl of pillarsReads) {
      if (pl.railEl) {
        pl.railEl.style.setProperty(
          "--rail-progress",
          pl.progress.toFixed(4)
        );
      }
      pl.cards.forEach((card, idx) => {
        const threshold = milestones[idx] ?? 0.5;
        if (pl.progress >= threshold) {
          card.setAttribute("data-milestone-lit", "true");
        } else {
          card.removeAttribute("data-milestone-lit");
        }
      });
    }

    // Continue rAF while velocity is still decaying to rest
    if (Math.abs(smoothedVelocity) > 0.008 || Math.abs(rawVelocity) > 0.008) {
      scheduleTick();
    }
  }

  let detachLenisScroll: (() => void) | null = null;

  const bindLenis = (instance: Lenis | null) => {
    detachLenisScroll?.();
    detachLenisScroll = null;
    if (!instance) return;

    const onLenisScroll = (e: { velocity?: number }) => {
      if (typeof e.velocity === "number") {
        rawVelocity = e.velocity;
      }
      scheduleTick();
    };

    instance.on("scroll", onLenisScroll);
    detachLenisScroll = () => {
      instance.off("scroll", onLenisScroll);
    };
  };

  bindLenis(getInnerLenis());
  const unsubStore = subscribeInnerLenis(bindLenis);

  const onNativeScrollOrResize = () => {
    scheduleTick();
  };

  window.addEventListener("scroll", onNativeScrollOrResize, { passive: true });
  window.addEventListener("resize", onNativeScrollOrResize, { passive: true });

  // Run one initial measurement/paint pass
  scheduleTick();

  return () => {
    destroyed = true;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    detachLenisScroll?.();
    unsubStore();
    gateIo.disconnect();
    window.removeEventListener("scroll", onNativeScrollOrResize);
    window.removeEventListener("resize", onNativeScrollOrResize);
    for (const el of skewCandidates) {
      el.style.setProperty("--skew-y", "0deg");
    }
    if (headerEl) {
      headerEl.style.setProperty("--razor-gauge", "0");
    }
  };
}
