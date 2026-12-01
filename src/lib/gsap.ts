"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export const MOTION_DEFAULTS = {
  easeOut: "power3.out",
  easeInOut: "power3.inOut",
  easeExpo: "expo.out",
  durationFast: 0.35,
  durationBase: 0.7,
  durationSlow: 1.0,
} as const;

export { gsap, ScrollTrigger, useGSAP };
