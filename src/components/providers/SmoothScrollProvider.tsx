"use client";

import { Suspense, useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getInnerLenis, setInnerLenis } from "@/lib/lenis-store";

function RouteLenisController() {
  const pathname = usePathname();

  useEffect(() => {
    // On `/`, PinnedBottleExperience drives its own manual Lenis raf loop
    if (pathname === "/") {
      setInnerLenis(null);
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      setInnerLenis(null);
      return;
    }

    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.2,
    });

    setInnerLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      if (getInnerLenis() === lenis) {
        setInnerLenis(null);
      }
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
    };
  }, [pathname]);

  return null;
}

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Suspense fallback={null}>
        <RouteLenisController />
      </Suspense>
      {children}
    </>
  );
}
