"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import Lenis from "lenis";
import { BRAND } from "@/config/brand";
import { ScrollTrigger } from "@/lib/gsap";
import {
  buildStateBLabelAlphaCanvas,
  createProceduralLabelCanvas,
  createProceduralObjectSheet,
} from "@/components/home/bottleProceduralAssets";
import { HeroBanner } from "@/components/home/HeroBanner";
import { SignatureServices } from "@/components/home/SignatureServices";
import { CraftPinnedStats } from "@/components/home/CraftPinnedStats";
import { LookbookSlider } from "@/components/home/LookbookSlider";
import { ConversionBanner } from "@/components/home/ConversionBanner";
import { Footer } from "@/components/layout/Footer";
import { setHomeLenis } from "@/lib/lenis-store";

/* ==========================================================================
   BRAND PALETTE & DUAL HERO STATE TABLE (Mapped to BLADE & EMBER)
   ========================================================================== */
const PALETTE = {
  stage: "#0A0A0A",
  accent: "#FF5500",
  slate: "#A3A3A3",
  ink: "#F5F5F5",
  label: "#A3A3A3",
  divider: "#262626",
  badge: "#222226",
} as const;

interface HeroStateSpec {
  id: "A" | "B";
  word: string;
  labelWord: string;
  heroBg: string;
  wordColor: string;
  copyColor: string;
  badgeFill: string;
  badgeText: string;
  navColor: string;
  logoColor: string;
  pillBg: string;
  pillText: string;
  copyLine1: string;
  copyLine2: string;
  liquidColor: string;
  attenuationColor: string;
  emissiveColor: string;
  attenuationDistFactor: number;
  labelInk: string;
}

const HERO_STATES: [HeroStateSpec, HeroStateSpec] = [
  {
    id: "A",
    word: "BA",
    labelWord: "MIST",
    heroBg: "#0A0A0A",
    wordColor: "#FF5500",
    copyColor: "#F5F5F5",
    badgeFill: "#232329",
    badgeText: "#FF5500",
    navColor: "#A3A3A3",
    logoColor: "#FF5500",
    pillBg: "#FF5500",
    pillText: "#0A0A0A",
    copyLine1: `Sharp cuts. Clean lines. ${BRAND.name} is your SoHo barber,`,
    copyLine2: "built for men who care how they walk out the door.",
    liquidColor: "#bfe6f0",
    attenuationColor: "#6fb7cc",
    emissiveColor: "#3aa7c9",
    attenuationDistFactor: 3.2,
    labelInk: "#FF5500",
  },
  {
    id: "B",
    word: "ĐÌNH",
    labelWord: "COOL",
    heroBg: "#FF5500",
    wordColor: "#0A0A0A",
    copyColor: "#0A0A0A",
    badgeFill: "#0A0A0A",
    badgeText: "#FF5500",
    navColor: "#1F120A",
    logoColor: "#0A0A0A",
    pillBg: "#0A0A0A",
    pillText: "#FF5500",
    copyLine1: "Hot towel. Straight razor. Slow, careful, classic shaves",
    copyLine2: "for men who like their mornings a little calmer.",
    liquidColor: "#d8f0e6",
    attenuationColor: "#8ccbb0",
    emissiveColor: "#5fd1a0",
    attenuationDistFactor: 3.8,
    labelInk: "#0A0A0A",
  },
];

/* ==========================================================================
   FLOATING OBJECT SPECIFICATION (Section 8)
   ========================================================================== */
interface FloatingObjectSpec {
  section: number;
  cell: number;
  x: number;
  y: number;
  width: number;
  rot: number;
  parallax: number;
  idleFloat?: boolean;
}

const FLOATING_OBJECTS: FloatingObjectSpec[] = [
  { section: 0, cell: 0, x: 880, y: 220, width: 260, rot: -0.6, parallax: 1.0, idleFloat: true },
  { section: 1, cell: 1, x: 697, y: 177, width: 250, rot: 0.05, parallax: 1.5 },
  { section: 1, cell: 3, x: 805, y: 166, width: 60, rot: 0, parallax: 1.5 },
  { section: 1, cell: 4, x: 888, y: 244, width: 64, rot: 1.2, parallax: 1.5 },
  { section: 1, cell: 3, x: 1248, y: 588, width: 64, rot: 2.0, parallax: 1.5 },
  { section: 1, cell: 4, x: 1025, y: 669, width: 64, rot: 0.6, parallax: 1.5 },
  { section: 1, cell: 5, x: 1265, y: 726, width: 66, rot: 2.6, parallax: 1.5 },
  { section: 1, cell: 2, x: 1084, y: 738, width: 220, rot: 0.1, parallax: 1.5 },
  { section: 2, cell: 0, x: 812, y: 732, width: 230, rot: 0.1, parallax: 1.5 },
  { section: 2, cell: 1, x: 1360, y: 664, width: 190, rot: 0.5, parallax: 1.5 },
  { section: 2, cell: 4, x: 1208, y: 727, width: 56, rot: 0.3, parallax: 1.5 },
  { section: 3, cell: 2, x: 825, y: 173, width: 240, rot: 0.2, parallax: 1.5 },
  { section: 3, cell: 0, x: 404, y: 762, width: 360, rot: 0.3, parallax: 1.5 },
  { section: 3, cell: 5, x: 187, y: 786, width: 44, rot: 0, parallax: 1.5 },
];

/* ==========================================================================
   BOTTLE PROFILE & MATH HELPERS (Sections 10, 11, 12)
   ========================================================================== */
const BOTTLE_RADIUS_R = 90;
const BOTTLE_TOTAL_LEN = 686;

// Outer glass profile for Barber Water Spray Bottle (u = 0..506, open at u = 506)
const RAW_BOTTLE_PROFILE: [number, number][] = [
  [0, 0.1],
  [2, 30],
  [3, 58],
  [5, 74],
  [9, 84],
  [16, 89],
  [30, 90],
  [360, 90],
  [380, 88],
  [400, 83],
  [420, 76],
  [440, 64],
  [460, 48],
  [478, 34],
  [490, 30],
  [506, 30],
];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeInCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * c;
}

function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function sampleLinearProfile(u: number): number {
  if (u <= RAW_BOTTLE_PROFILE[0][0]) return RAW_BOTTLE_PROFILE[0][1];
  const last = RAW_BOTTLE_PROFILE[RAW_BOTTLE_PROFILE.length - 1];
  if (u >= last[0]) return last[1];
  for (let i = 0; i < RAW_BOTTLE_PROFILE.length - 1; i++) {
    const [u0, r0] = RAW_BOTTLE_PROFILE[i];
    const [u1, r1] = RAW_BOTTLE_PROFILE[i + 1];
    if (u >= u0 && u <= u1) {
      const f = (u - u0) / (u1 - u0);
      return r0 + (r1 - r0) * f;
    }
  }
  return last[1];
}

function buildSmoothedBottleRadii(): { u: number; r: number }[] {
  const samples: { u: number; r: number }[] = [];
  for (let u = 0; u <= 506; u += 2) {
    samples.push({ u, r: sampleLinearProfile(u) });
  }

  // Gaussian-smooth radius (sigma = 9, window +-30 units = +-15 samples), leave u < 20 alone
  const sigma = 9;
  const twoSigmaSq = 2 * sigma * sigma;
  const smoothed = samples.map((pt, idx) => {
    if (pt.u < 20) return { u: pt.u, r: pt.r };
    let wSum = 0;
    let rSum = 0;
    for (let di = -15; di <= 15; di++) {
      const j = clamp(idx + di, 0, samples.length - 1);
      const du = di * 2;
      const w = Math.exp(-(du * du) / twoSigmaSq);
      wSum += w;
      rSum += samples[j].r * w;
    }
    return { u: pt.u, r: rSum / wSum };
  });

  return smoothed;
}

function buildSprayBottleGeometries() {
  const profile = buildSmoothedBottleRadii();

  // 1. GLASS SHELL: outer glass profile + punt (14 units inward over 58-unit radius), open at u = 506
  const glassPts: THREE.Vector2[] = [];
  const puntSteps = 16;
  for (let k = 0; k <= puntSteps; k++) {
    const frac = k / puntSteps;
    const r = Math.max(0.05, 58 * frac);
    const u = 3 + 14 * Math.cos(frac * Math.PI * 0.5);
    glassPts.push(new THREE.Vector2(r, u));
  }
  for (const pt of profile) {
    if (pt.u >= 4) {
      glassPts.push(new THREE.Vector2(pt.r, pt.u));
    }
  }
  const glassGeo = new THREE.LatheGeometry(glassPts, 128);

  // 2. WATER: glass profile inset by 2.2 units, from u = 12 up to fill level u = 400 (~55% full), closed flat at bottom & top
  const rAt12 = Math.max(0.1, (profile.find((p) => p.u === 12)?.r ?? 86) - 2.2);
  const waterPts: THREE.Vector2[] = [
    new THREE.Vector2(0.05, 12),
    new THREE.Vector2(rAt12 * 0.5, 12),
    new THREE.Vector2(rAt12, 12),
  ];
  for (const pt of profile) {
    if (pt.u >= 12 && pt.u <= 400) {
      waterPts.push(new THREE.Vector2(Math.max(0.1, pt.r - 2.2), pt.u));
    }
  }
  const rAt400 = Math.max(0.1, (profile.find((p) => p.u === 400)?.r ?? 83) - 2.2);
  waterPts.push(new THREE.Vector2(rAt400, 400));
  waterPts.push(new THREE.Vector2(rAt400 * 0.5, 400));
  waterPts.push(new THREE.Vector2(0.05, 400));
  const waterGeo = new THREE.LatheGeometry(waterPts, 128);

  // 3. DIP TUBE: radius 3.2 from u = 544 down to u = 24 along the axis
  // Split at u = 400 waterline so upper part uses transmissive glass in air, and lower part
  // renders into the opaque transmission pass so the water refracts the submerged dip tube cleanly!
  const dipUpperGeo = new THREE.CylinderGeometry(3.2, 3.2, 544 - 400, 32);
  dipUpperGeo.translate(0, (544 + 400) * 0.5, 0);

  const dipSubmergedGeo = new THREE.CylinderGeometry(3.2, 3.2, 400 - 24, 32);
  dipSubmergedGeo.translate(0, (400 + 24) * 0.5, 0);

  // 4. BRASS COLLAR: lathe u = 500 to 552 (r=33 at 500, 36 at 504..548 with 3 ring grooves 0.8 deep near 515, 525, 535, 31 at 552)
  const collarPts: THREE.Vector2[] = [
    new THREE.Vector2(29.5, 500),
    new THREE.Vector2(33, 500),
    new THREE.Vector2(36, 504),
  ];
  for (let u = 505; u <= 548; u += 0.5) {
    let groove = 0;
    for (const gCenter of [515, 525, 535]) {
      const dist = Math.abs(u - gCenter);
      if (dist < 1.6) {
        groove = Math.max(groove, 0.8 * Math.cos((dist / 1.6) * Math.PI * 0.5));
      }
    }
    collarPts.push(new THREE.Vector2(36 - groove, u));
  }
  collarPts.push(new THREE.Vector2(31, 552));
  collarPts.push(new THREE.Vector2(11, 552));
  const collarGeo = new THREE.LatheGeometry(collarPts, 128);

  // 5. STEM: u = 552 to 590, r = 11
  const stemGeo = new THREE.CylinderGeometry(11, 11, 590 - 552, 64);
  stemGeo.translate(0, (590 + 552) * 0.5, 0);

  // 6. PUMP HEAD: u = 590 to 686 (r=24 at 590, 28 at 600..650, rounded dome closing to 686)
  const pumpHeadPts: THREE.Vector2[] = [
    new THREE.Vector2(11, 590),
    new THREE.Vector2(24, 590),
  ];
  for (let u = 592; u <= 600; u += 2) {
    const f = (u - 590) / 10;
    pumpHeadPts.push(new THREE.Vector2(24 + 4 * f, u));
  }
  for (let u = 602; u <= 650; u += 4) {
    pumpHeadPts.push(new THREE.Vector2(28, u));
  }
  const domeSteps = 18;
  for (let k = 1; k <= domeSteps; k++) {
    const u = 650 + (36 * k) / domeSteps;
    const ratio = (u - 650) / 36;
    const r =
      k === domeSteps
        ? 0.05
        : Math.max(0.05, 28 * Math.sqrt(Math.max(0, 1 - ratio * ratio)));
    pumpHeadPts.push(new THREE.Vector2(r, u));
  }
  const pumpHeadGeo = new THREE.LatheGeometry(pumpHeadPts, 128);

  // 7. SPOUT (radius 9, length 74) leaving pump head sideways at u = 636 along local -X + NOZZLE RING (r=11, len=8) + SPRAY HOLE
  // Pump head outer wall is at r=28; anchoring spout from x=-14 to x=-88 gives full 74 length protruding cleanly along -X
  const spoutGeo = new THREE.CylinderGeometry(9, 9, 74, 64);
  spoutGeo.rotateZ(Math.PI / 2);
  spoutGeo.translate(-51, 636, 0);

  const nozzleRingGeo = new THREE.CylinderGeometry(11, 11, 8, 64);
  nozzleRingGeo.rotateZ(Math.PI / 2);
  nozzleRingGeo.translate(-90, 636, 0);

  const sprayHoleGeo = new THREE.CircleGeometry(3.4, 32);
  sprayHoleGeo.rotateY(-Math.PI / 2);
  sprayHoleGeo.translate(-94.1, 636, 0);

  // 9. CURVED LABEL: open CylinderGeometry R+0.8, height 230, centred at u=165, 250 deg arc
  const labelGeo = new THREE.CylinderGeometry(
    BOTTLE_RADIUS_R + 0.8,
    BOTTLE_RADIUS_R + 0.8,
    230,
    128,
    1,
    true,
    (-125 * Math.PI) / 180,
    (250 * Math.PI) / 180
  );
  labelGeo.translate(0, 165, 0);

  return {
    glassGeo,
    waterGeo,
    dipUpperGeo,
    dipSubmergedGeo,
    collarGeo,
    stemGeo,
    pumpHeadGeo,
    spoutGeo,
    nozzleRingGeo,
    sprayHoleGeo,
    labelGeo,
  };
}

function createShadowTexture(): THREE.CanvasTexture {
  const W = 512;
  const H = 128; // squashed vertically to a quarter
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.save();
    ctx.scale(1, H / W);
    const grad = ctx.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2);
    grad.addColorStop(0, "rgba(0, 0, 0, 0.85)");
    grad.addColorStop(0.55, "rgba(0, 0, 0, 0.35)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, W);
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/* ==========================================================================
   HERO LIQUID WIPE GLSL SHADERS (Section 12)
   ========================================================================== */
const HERO_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const HERO_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D tA;
  uniform sampler2D tB;
  uniform sampler2D wA;
  uniform sampler2D wB;
  uniform sampler2D oA;
  uniform sampler2D oB;
  uniform vec3 cwA;
  uniform vec3 cwB;
  uniform float pw;
  uniform float wordBaselineUv;
  uniform float wordCapHeightUv;

  varying vec2 vUv;

  void main() {
    float wave = 0.045 * sin(vUv.y * 7.0 + pw * 6.28318530718) +
                 0.025 * sin(vUv.y * 15.0 - pw * 9.0);
    float edgeMask = smoothstep(0.0, 0.15, pw) * smoothstep(1.0, 0.85, pw);
    float edge = mix(1.12, -0.12, pw) + wave * edgeMask;
    float onNew = step(edge, vUv.x);

    float distEdge = (vUv.x - edge) / 0.16;
    float near = exp(-(distEdge * distEdge));
    float s = sin(((vUv.y - wordBaselineUv) / max(wordCapHeightUv, 0.001)) * 6.28318530718 + 1.2);
    float bend = 0.07 * near * s * smoothstep(0.0, 0.12, pw) * smoothstep(1.0, 0.88, pw);

    vec2 uvOld = vUv + vec2(pw * 0.30 + bend, 0.0);
    vec2 uvNew = vUv + vec2(-(1.0 - pw) * 0.22 + bend, 0.0);

    float mOld = (uvOld.x >= 0.0 && uvOld.x <= 1.0) ? texture2D(wA, uvOld).a : 0.0;
    float mNew = (uvNew.x >= 0.0 && uvNew.x <= 1.0) ? texture2D(wB, uvNew).a : 0.0;

    vec4 baseA = texture2D(tA, vUv);
    vec4 baseB = texture2D(tB, vUv);
    vec3 col = mix(baseA.rgb, baseB.rgb, onNew);

    col = mix(col, cwA, mOld * (1.0 - onNew));
    col = mix(col, cwB, mNew * onNew);

    vec4 ovA = texture2D(oA, vUv);
    vec4 ovB = texture2D(oB, vUv);
    vec4 ov = mix(ovA, ovB, onNew);
    col = mix(col, ov.rgb, ov.a);

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

/* ==========================================================================
   SCALED LAYOUT METRICS FOR DOM FRONT LAYER
   ========================================================================== */
interface LayoutMetrics {
  vw: number;
  vh: number;
  isMobile: boolean;
  S: number;
  OX: number;
  OY: number;
  capRatio: number;
  cssBaselineOffsetRatio: number;
}

const DEFAULT_METRICS: LayoutMetrics = {
  vw: 1440,
  vh: 900,
  isMobile: false,
  S: 1,
  OX: 0,
  OY: 0,
  capRatio: 0.74,
  cssBaselineOffsetRatio: 0.81,
};

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */
export function PinnedBottleExperience() {
  const [webglFailed, setWebglFailed] = useState(false);
  const [veilHidden, setVeilHidden] = useState(false);
  const [metrics, setMetrics] = useState<LayoutMetrics>(DEFAULT_METRICS);
  const [activeWordA11y, setActiveWordA11y] = useState<string>(
    HERO_STATES[0].word
  );

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const triggerSwitchRef = useRef<(() => void) | null>(null);

  // Ref for Hero bottom BOOK NOW pill whose colour updates as the wipe edge crosses its horizontal centre
  const heroBookNowRef = useRef<HTMLAnchorElement>(null);

  const handleWordClick = useCallback(() => {
    triggerSwitchRef.current?.();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    let rafId = 0;

    // Detect WebGL2/WebGL support cleanly; fall back to static layout if unavailable
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        powerPreference: "high-performance",
        alpha: false,
      });
    } catch {
      queueMicrotask(() => setWebglFailed(true));
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setClearColor(new THREE.Color(PALETTE.stage), 1);

    const isLowEnd =
      typeof navigator !== "undefined" &&
      navigator.hardwareConcurrency > 0 &&
      navigator.hardwareConcurrency <= 4;

    const getDpr = () => {
      const raw = window.devicePixelRatio || 1;
      const mobile = window.innerWidth < 820;
      return Math.min(raw, mobile && isLowEnd ? 1.5 : 2);
    };

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(18, 1, 10, 8000);

    // Lighting: RoomEnvironment PMREM (sigma 0.04) + Directional 2.2 + Ambient 0.35
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const dirLight = new THREE.DirectionalLight(0xffffff, 2.2);
    dirLight.position.set(-0.6, 1.0, 0.9).normalize().multiplyScalar(2000);
    scene.add(dirLight);

    const ambLight = new THREE.AmbientLight(0xffffff, 0.35);
    scene.add(ambLight);

    // Build Barber Water Spray Bottle Meshes & Pivot Hierarchy
    const {
      glassGeo,
      waterGeo,
      dipUpperGeo,
      dipSubmergedGeo,
      collarGeo,
      stemGeo,
      pumpHeadGeo,
      spoutGeo,
      nozzleRingGeo,
      sprayHoleGeo,
      labelGeo,
    } = buildSprayBottleGeometries();

    const state0 = HERO_STATES[0];
    const liquidMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(state0.liquidColor),
      attenuationColor: new THREE.Color(state0.attenuationColor),
      attenuationDistance: state0.attenuationDistFactor * BOTTLE_RADIUS_R,
      emissive: new THREE.Color(state0.emissiveColor),
      emissiveIntensity: 0.25,
      transmission: 0.96,
      roughness: 0.06,
      metalness: 0,
      ior: 1.33,
      thickness: 2 * BOTTLE_RADIUS_R,
      specularIntensity: 1.0,
      envMapIntensity: 0.35,
    });

    liquidMat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        totalEmissiveRadiance *= pow( clamp( dot( normal, normalize( vViewPosition ) ), 0.0, 1.0 ), 2.6 );`
      );
    };

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x000000),
      roughness: 0.02,
      metalness: 0,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      envMapIntensity: 0.55,
      depthWrite: false,
    });

    // Dip tube materials: transmissive glass above waterline (u=400..544) + refractive-visible glass stem in water (u=24..400)
    const dipUpperMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#e8f6fa"),
      transmission: 0.9,
      roughness: 0.05,
      metalness: 0,
      ior: 1.45,
      thickness: 6.4,
      envMapIntensity: 0.9,
    });

    const dipSubmergedMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#d9eff6"),
      roughness: 0.05,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.2,
      emissive: new THREE.Color("#7fc4d9"),
      emissiveIntensity: 0.16,
    });

    // Brushed brass for collar, stem, pump head, spout & nozzle ring
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#b08d3c"),
      metalness: 1.0,
      roughness: 0.28,
      clearcoat: 0.6,
      envMapIntensity: 1.4,
    });

    const sprayHoleMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#09090b"),
    });

    const labelMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(state0.labelInk),
      transparent: true,
      roughness: 0.45,
      metalness: 0.05,
      depthWrite: false,
    });

    const waterMesh = new THREE.Mesh(waterGeo, liquidMat);
    waterMesh.renderOrder = 1;

    const dipUpperMesh = new THREE.Mesh(dipUpperGeo, dipUpperMat);
    dipUpperMesh.renderOrder = 1;

    const dipSubmergedMesh = new THREE.Mesh(dipSubmergedGeo, dipSubmergedMat);
    dipSubmergedMesh.renderOrder = 0;

    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.renderOrder = 2;

    const collarMesh = new THREE.Mesh(collarGeo, brassMat);
    const stemMesh = new THREE.Mesh(stemGeo, brassMat);
    const pumpHeadMesh = new THREE.Mesh(pumpHeadGeo, brassMat);
    const spoutMesh = new THREE.Mesh(spoutGeo, brassMat);
    const nozzleRingMesh = new THREE.Mesh(nozzleRingGeo, brassMat);
    const sprayHoleMesh = new THREE.Mesh(sprayHoleGeo, sprayHoleMat);

    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.renderOrder = 3;

    // Base pivot hierarchy: bottleRoot (at base) -> yawGroup -> tiltGroup -> orientGroup (-90 deg Z) -> rollGroup
    const bottleRoot = new THREE.Group();
    const yawGroup = new THREE.Group();
    const tiltGroup = new THREE.Group();
    const orientGroup = new THREE.Group();
    orientGroup.rotation.z = -Math.PI / 2; // sprayer (+Y) points screen-right (+X)
    const rollGroup = new THREE.Group();

    rollGroup.add(
      dipSubmergedMesh,
      dipUpperMesh,
      waterMesh,
      collarMesh,
      stemMesh,
      pumpHeadMesh,
      spoutMesh,
      nozzleRingMesh,
      sprayHoleMesh,
      glassMesh,
      labelMesh
    );
    orientGroup.add(rollGroup);
    tiltGroup.add(orientGroup);
    yawGroup.add(tiltGroup);
    bottleRoot.add(yawGroup);
    scene.add(bottleRoot);

    // Shadow plane at depth -1097
    const shadowTex = createShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(1, 1);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    scene.add(shadowMesh);

    // Section Planes (0..3) at z = -1100
    const sectionPlaneGeo = new THREE.PlaneGeometry(1, 1);

    const dummyBlackCanvas = document.createElement("canvas");
    dummyBlackCanvas.width = 4;
    dummyBlackCanvas.height = 4;
    const dummyTex = new THREE.CanvasTexture(dummyBlackCanvas);

    const heroShaderMat = new THREE.ShaderMaterial({
      vertexShader: HERO_VERTEX_SHADER,
      fragmentShader: HERO_FRAGMENT_SHADER,
      uniforms: {
        tA: { value: dummyTex },
        tB: { value: dummyTex },
        wA: { value: dummyTex },
        wB: { value: dummyTex },
        oA: { value: dummyTex },
        oB: { value: dummyTex },
        cwA: { value: new THREE.Color(HERO_STATES[0].wordColor) },
        cwB: { value: new THREE.Color(HERO_STATES[1].wordColor) },
        pw: { value: 0 },
        wordBaselineUv: { value: 0.38 },
        wordCapHeightUv: { value: 0.24 },
      },
      transparent: false,
      depthWrite: true,
    });

    const sectionBasicMats = [
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: false }),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: false }),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: false }),
    ];

    const sectionMeshes: THREE.Mesh[] = [
      new THREE.Mesh(sectionPlaneGeo, heroShaderMat),
      new THREE.Mesh(sectionPlaneGeo, sectionBasicMats[0]),
      new THREE.Mesh(sectionPlaneGeo, sectionBasicMats[1]),
      new THREE.Mesh(sectionPlaneGeo, sectionBasicMats[2]),
    ];
    for (const m of sectionMeshes) {
      scene.add(m);
    }

    // Floating Objects (14 planes, UV-cropped to 3x2 cells, alphaTest 0.5, NOT transparent)
    const cellGeos: THREE.PlaneGeometry[] = [];
    for (let cell = 0; cell < 6; cell++) {
      const g = new THREE.PlaneGeometry(1, 1);
      const col = cell % 3;
      const row = Math.floor(cell / 3);
      const u0 = col / 3;
      const u1 = (col + 1) / 3;
      const v1 = 1 - row * 0.5;
      const v0 = 1 - (row + 1) * 0.5;
      const uvAttr = g.attributes.uv as THREE.BufferAttribute;
      // PlaneGeometry vertex order: (0,1), (1,1), (0,0), (1,0)
      uvAttr.setXY(0, u0, v1);
      uvAttr.setXY(1, u1, v1);
      uvAttr.setXY(2, u0, v0);
      uvAttr.setXY(3, u1, v0);
      uvAttr.needsUpdate = true;
      cellGeos.push(g);
    }

    const objectSheetMat = new THREE.MeshBasicMaterial({
      alphaTest: 0.5,
      transparent: false,
      side: THREE.DoubleSide,
    });

    const floatingEntries = FLOATING_OBJECTS.map((spec, idx) => {
      const mesh = new THREE.Mesh(cellGeos[spec.cell], objectSheetMat);
      scene.add(mesh);
      return {
        spec,
        mesh,
        phase: (idx + 1) * 1.37,
      };
    });

    // Runtime mutable state
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let isMobile = vw < 820 || vw / vh < 0.9;
    let S = 1;
    let OX = 0;
    let OY = 0;
    let CAMZ = (vh / 2) / Math.tan((9 * Math.PI) / 180);

    let capRatio = 0.74;
    let cssBaselineOffsetRatio = 0.81;
    let displayFamily = "Oswald, Impact, sans-serif";
    let bodyFamily = '"Plus Jakarta Sans", sans-serif';
    let labelTitleFamily = '"JetBrains Mono", monospace';

    let shopPhotoImg: HTMLImageElement | null = null;
    let labelTex0: THREE.Texture | null = null;
    let labelTex1: THREE.Texture | null = null;
    let objectSheetTex: THREE.Texture | null = null;

    // Pre-built Hero State texture sets [state 0, state 1] + Sections 1..3 textures
    interface HeroTextureSet {
      staticTex: THREE.CanvasTexture;
      wordMaskTex: THREE.CanvasTexture;
      overlayTex: THREE.CanvasTexture;
      wordBaselineUv: number;
      wordCapHeightUv: number;
    }
    let heroSets: [HeroTextureSet, HeroTextureSet] | null = null;
    let sectionTex123: [
      THREE.CanvasTexture,
      THREE.CanvasTexture,
      THREE.CanvasTexture,
    ] | null = null;

    let currentStateIdx: 0 | 1 = 0;
    let isSwitching = false;
    let switchFromIdx: 0 | 1 = 0;
    let switchToIdx: 0 | 1 = 1;
    let switchStartTimeSec = 0;
    let bottleSwappedInSwitch = false;
    let lastAutoSwitchAnchorSec = 0;

    // Track Hero DOM pill applied state so we only touch DOM style when crossing wipe edge
    const domItemStates = {
      heroBookNow: 0 as 0 | 1,
    };

    const applyDomElementTheme = (
      itemKey: "heroBookNow",
      stateIdx: 0 | 1
    ) => {
      if (domItemStates[itemKey] === stateIdx) return;
      domItemStates[itemKey] = stateIdx;

      const st = HERO_STATES[stateIdx];
      if (heroBookNowRef.current) {
        heroBookNowRef.current.style.backgroundColor = st.pillBg;
        heroBookNowRef.current.style.color = st.pillText;
      }
    };

    const applyBottleMaterialState = (stateIdx: 0 | 1) => {
      const st = HERO_STATES[stateIdx];
      liquidMat.color.set(st.liquidColor);
      liquidMat.attenuationColor.set(st.attenuationColor);
      liquidMat.attenuationDistance = st.attenuationDistFactor * BOTTLE_RADIUS_R;
      liquidMat.emissive.set(st.emissiveColor);
      labelMat.color.set(st.labelInk);
      const nextAlpha = stateIdx === 0 ? labelTex0 : labelTex1;
      if (nextAlpha && labelMat.alphaMap !== nextAlpha) {
        labelMat.alphaMap = nextAlpha;
        labelMat.needsUpdate = true;
      }
    };

    const syncShaderToStaticState = (stateIdx: 0 | 1) => {
      if (!heroSets) return;
      const set = heroSets[stateIdx];
      const st = HERO_STATES[stateIdx];
      heroShaderMat.uniforms.tA.value = set.staticTex;
      heroShaderMat.uniforms.tB.value = set.staticTex;
      heroShaderMat.uniforms.wA.value = set.wordMaskTex;
      heroShaderMat.uniforms.wB.value = set.wordMaskTex;
      heroShaderMat.uniforms.oA.value = set.overlayTex;
      heroShaderMat.uniforms.oB.value = set.overlayTex;
      heroShaderMat.uniforms.cwA.value.set(st.wordColor);
      heroShaderMat.uniforms.cwB.value.set(st.wordColor);
      heroShaderMat.uniforms.pw.value = 0;
      heroShaderMat.uniforms.wordBaselineUv.value = set.wordBaselineUv;
      heroShaderMat.uniforms.wordCapHeightUv.value = set.wordCapHeightUv;
    };

    let currentNowSec = 0;

    const startStateSwitch = () => {
      if (isSwitching || !heroSets) return;
      isSwitching = true;
      switchFromIdx = currentStateIdx;
      switchToIdx = (1 - currentStateIdx) as 0 | 1;
      switchStartTimeSec = currentNowSec;
      bottleSwappedInSwitch = false;

      const fromSet = heroSets[switchFromIdx];
      const toSet = heroSets[switchToIdx];
      heroShaderMat.uniforms.tA.value = fromSet.staticTex;
      heroShaderMat.uniforms.tB.value = toSet.staticTex;
      heroShaderMat.uniforms.wA.value = fromSet.wordMaskTex;
      heroShaderMat.uniforms.wB.value = toSet.wordMaskTex;
      heroShaderMat.uniforms.oA.value = fromSet.overlayTex;
      heroShaderMat.uniforms.oB.value = toSet.overlayTex;
      heroShaderMat.uniforms.cwA.value.set(HERO_STATES[switchFromIdx].wordColor);
      heroShaderMat.uniforms.cwB.value.set(HERO_STATES[switchToIdx].wordColor);
      heroShaderMat.uniforms.pw.value = 0;
      heroShaderMat.uniforms.wordBaselineUv.value = fromSet.wordBaselineUv;
      heroShaderMat.uniforms.wordCapHeightUv.value = fromSet.wordCapHeightUv;

      setActiveWordA11y(HERO_STATES[switchToIdx].word);
    };

    triggerSwitchRef.current = startStateSwitch;

    /* ----------------------------------------------------------------------
       CANVAS DRAWING HELPERS FOR ALL 4 SECTIONS (Sections 7 & 13)
       ---------------------------------------------------------------------- */
    const drawStarburst = (
      ctx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      outerR: number,
      points: number,
      depthFrac: number,
      fillHex: string,
      textHex: string,
      badgeText: string
    ) => {
      const innerR = outerR * (1 - depthFrac);
      ctx.save();
      ctx.beginPath();
      const totalVerts = points * 2;
      for (let i = 0; i < totalVerts; i++) {
        const angle = (i * Math.PI) / points - Math.PI / 2;
        const rad = i % 2 === 0 ? outerR : innerR;
        const px = cx + Math.cos(angle) * rad;
        const py = cy + Math.sin(angle) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = fillHex;
      ctx.fill();

      const fontSize = (0.34 * outerR) / capRatio;
      ctx.font = `700 ${fontSize}px ${displayFamily}`;
      ctx.fillStyle = textHex;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(badgeText, cx, cy + 0.14 * outerR);
      ctx.restore();
    };

    const drawWrappedText = (
      ctx: CanvasRenderingContext2D,
      text: string,
      x: number,
      firstBaselineY: number,
      maxWidth: number,
      leading: number
    ) => {
      const words = text.split(" ");
      let line = "";
      let y = firstBaselineY;
      for (let i = 0; i < words.length; i++) {
        const candidate = line ? `${line} ${words[i]}` : words[i];
        if (ctx.measureText(candidate).width > maxWidth && line) {
          ctx.fillText(line, x, y);
          line = words[i];
          y += leading;
        } else {
          line = candidate;
        }
      }
      if (line) ctx.fillText(line, x, y);
    };

    const drawRoundedCoverPhoto = (
      ctx: CanvasRenderingContext2D,
      img: HTMLImageElement | null,
      rx: number,
      ry: number,
      rw: number,
      rh: number,
      radius: number
    ) => {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(rx, ry, rw, rh, radius);
      ctx.clip();

      if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
        const imgAspect = img.naturalWidth / img.naturalHeight;
        const boxAspect = rw / rh;
        let sx = 0,
          sy = 0,
          sw = img.naturalWidth,
          sh = img.naturalHeight;
        if (imgAspect > boxAspect) {
          sw = img.naturalHeight * boxAspect;
          sx = (img.naturalWidth - sw) * 0.5;
        } else {
          sh = img.naturalWidth / boxAspect;
          sy = (img.naturalHeight - sh) * 0.5;
        }
        ctx.filter = "grayscale(100%) contrast(120%)";
        ctx.drawImage(img, sx, sy, sw, sh, rx, ry, rw, rh);
        ctx.filter = "none";
      } else {
        ctx.fillStyle = "#161618";
        ctx.fillRect(rx, ry, rw, rh);
      }

      // Subtle architectural hairline rim
      ctx.strokeStyle = "rgba(255, 85, 0, 0.35)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    };

    // Compute ONE unified, comfortable font size shared by both Hero states so short words ("BA")
    // and accented longer words ("ĐÌNH") have identical cap height and never collide with nav or copy.
    const computeUnifiedHeroWordFontSize = (): number => {
      const mCanvas = document.createElement("canvas");
      const ctx = mCanvas.getContext("2d");
      if (!ctx) return (isMobile ? 140 : 360) * S;

      const maxInkWidth = (isMobile ? 346 : 1140) * S;
      const maxCapPx = (isMobile ? 150 : 370) * S;
      // Extra headroom for tall Vietnamese diacritics (e.g. Ì, Ấ, Ể) above cap height
      const maxAscentPx = (isMobile ? 190 : 455) * S;

      ctx.font = `700 200px ${displayFamily}`;
      let unifiedSize = maxCapPx / capRatio;

      for (const st of HERO_STATES) {
        const m = ctx.measureText(st.word);
        const inkW200 =
          (m.actualBoundingBoxLeft ?? 0) + (m.actualBoundingBoxRight ?? 0) ||
          m.width;
        const ascent200 = m.actualBoundingBoxAscent || 200 * capRatio;

        const sizeByWidth = (200 * maxInkWidth) / Math.max(1, inkW200);
        const sizeByAscent = (200 * maxAscentPx) / Math.max(1, ascent200);
        unifiedSize = Math.min(unifiedSize, sizeByWidth, sizeByAscent);
      }

      return unifiedSize;
    };

    const buildHeroSetForState = (
      stateSpec: HeroStateSpec,
      dpr: number,
      sharedWordFontSize: number
    ): HeroTextureSet => {
      const cw = Math.max(2, Math.round(vw * dpr));
      const ch = Math.max(2, Math.round(vh * dpr));

      // 1. Static layer: background + two-line hero copy
      const cStatic = document.createElement("canvas");
      cStatic.width = cw;
      cStatic.height = ch;
      const ctxS = cStatic.getContext("2d")!;
      ctxS.scale(dpr, dpr);
      ctxS.fillStyle = stateSpec.heroBg;
      ctxS.fillRect(0, 0, vw, vh);

      ctxS.fillStyle = stateSpec.copyColor;
      ctxS.textBaseline = "alphabetic";
      ctxS.textAlign = "left";
      if (!isMobile) {
        const copyPx = Math.max(15, 23 * S);
        ctxS.font = `400 ${copyPx}px ${bodyFamily}`;
        ctxS.fillText(stateSpec.copyLine1, OX + 55 * S, OY + 770 * S);
        ctxS.fillText(stateSpec.copyLine2, OX + 55 * S, OY + 803 * S);
      } else {
        const copyPx = Math.max(15, 17 * S);
        const leading = Math.max(22, 26 * S);
        ctxS.font = `400 ${copyPx}px ${bodyFamily}`;
        drawWrappedText(
          ctxS,
          `${stateSpec.copyLine1} ${stateSpec.copyLine2}`,
          OX + 20 * S,
          OY + 650 * S,
          350 * S,
          leading
        );
      }

      const staticTex = new THREE.CanvasTexture(cStatic);
      staticTex.colorSpace = THREE.SRGBColorSpace;
      staticTex.minFilter = THREE.LinearFilter;
      staticTex.magFilter = THREE.LinearFilter;

      // 2. Word mask: giant word white on transparent using unified comfortable scale
      const cWord = document.createElement("canvas");
      cWord.width = cw;
      cWord.height = ch;
      const ctxW = cWord.getContext("2d")!;
      ctxW.scale(dpr, dpr);
      ctxW.clearRect(0, 0, vw, vh);

      const wordCenterX = OX + (isMobile ? 195 : 725) * S;
      const wordCapCentreY = OY + (isMobile ? 475 : 468) * S;

      const fittedFontSize = sharedWordFontSize;
      const fittedCapPx = fittedFontSize * capRatio;

      ctxW.font = `700 ${fittedFontSize}px ${displayFamily}`;
      const mFit = ctxW.measureText(stateSpec.word);
      const leftBear = mFit.actualBoundingBoxLeft ?? mFit.width * 0.5;
      const rightBear = mFit.actualBoundingBoxRight ?? mFit.width * 0.5;
      const drawX = wordCenterX + (leftBear - rightBear) * 0.5;
      const drawBaselineY = wordCapCentreY + fittedCapPx * 0.5;

      ctxW.fillStyle = "#ffffff";
      ctxW.textAlign = "left";
      ctxW.textBaseline = "alphabetic";
      ctxW.fillText(stateSpec.word, drawX, drawBaselineY);

      const wordMaskTex = new THREE.CanvasTexture(cWord);
      wordMaskTex.minFilter = THREE.LinearFilter;
      wordMaskTex.magFilter = THREE.LinearFilter;

      // 3. Starburst overlay (22 points, 14% depth)
      const cOv = document.createElement("canvas");
      cOv.width = cw;
      cOv.height = ch;
      const ctxO = cOv.getContext("2d")!;
      ctxO.scale(dpr, dpr);
      ctxO.clearRect(0, 0, vw, vh);

      const badgeCx = OX + (isMobile ? 300 : 137) * S;
      const badgeCy = OY + (isMobile ? 300 : 252) * S;
      const badgeR = (isMobile ? 40 : 70) * S;
      drawStarburst(
        ctxO,
        badgeCx,
        badgeCy,
        badgeR,
        22,
        0.14,
        stateSpec.badgeFill,
        stateSpec.badgeText,
        `EST. ${BRAND.established}`
      );

      const overlayTex = new THREE.CanvasTexture(cOv);
      overlayTex.colorSpace = THREE.SRGBColorSpace;
      overlayTex.minFilter = THREE.LinearFilter;
      overlayTex.magFilter = THREE.LinearFilter;

      return {
        staticTex,
        wordMaskTex,
        overlayTex,
        wordBaselineUv: 1 - drawBaselineY / vh,
        wordCapHeightUv: fittedCapPx / vh,
      };
    };

    const buildSections123 = (
      dpr: number
    ): [THREE.CanvasTexture, THREE.CanvasTexture, THREE.CanvasTexture] => {
      const cw = Math.max(2, Math.round(vw * dpr));
      const ch = Math.max(2, Math.round(vh * dpr));

      const makeStageCanvas = () => {
        const c = document.createElement("canvas");
        c.width = cw;
        c.height = ch;
        const ctx = c.getContext("2d")!;
        ctx.scale(dpr, dpr);
        ctx.fillStyle = PALETTE.stage;
        ctx.fillRect(0, 0, vw, vh);
        return { c, ctx };
      };

      const strokeOutlineLine = (
        ctx: CanvasRenderingContext2D,
        text: string,
        leftDesignX: number,
        capCentreDesignY: number,
        capDesign: number
      ) => {
        const capPx = capDesign * S;
        const fontSize = capPx / capRatio;
        ctx.save();
        ctx.font = `700 ${fontSize}px ${displayFamily}`;
        ctx.strokeStyle = PALETTE.ink;
        ctx.lineWidth = Math.max(1.15, 1.7 * S);
        ctx.lineJoin = "round";
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
        ctx.strokeText(text, OX + leftDesignX * S, OY + capCentreDesignY * S + capPx * 0.5);
        ctx.restore();
      };

      // --- SECTION 1 ---
      const s1 = makeStageCanvas();
      if (!isMobile) {
        strokeOutlineLine(s1.ctx, "FRESH", 55, 222, 163);
        strokeOutlineLine(s1.ctx, "CUTS &", 55, 412, 163);
        strokeOutlineLine(s1.ctx, "FADES.", 55, 603, 163);
        const copyPx = Math.max(15, 23 * S);
        s1.ctx.font = `400 ${copyPx}px ${bodyFamily}`;
        s1.ctx.fillStyle = PALETTE.ink;
        s1.ctx.textAlign = "left";
        s1.ctx.textBaseline = "alphabetic";
        s1.ctx.fillText("Skin fades, tapers and classic cuts", OX + 55 * S, OY + 754 * S);
        s1.ctx.fillText("done properly, every single time.", OX + 55 * S, OY + 789 * S);
      } else {
        strokeOutlineLine(s1.ctx, "FRESH", 20, 190, 66);
        strokeOutlineLine(s1.ctx, "CUTS &", 20, 270, 66);
        strokeOutlineLine(s1.ctx, "FADES.", 20, 350, 66);
        const copyPx = Math.max(15, 15 * S);
        s1.ctx.font = `400 ${copyPx}px ${bodyFamily}`;
        s1.ctx.fillStyle = PALETTE.ink;
        s1.ctx.textAlign = "left";
        s1.ctx.textBaseline = "alphabetic";
        s1.ctx.fillText("Skin fades, tapers and classic cuts", OX + 20 * S, OY + 730 * S);
        s1.ctx.fillText("done properly, every single time.", OX + 20 * S, OY + 754 * S);
      }

      // --- SECTION 2 ---
      const s2 = makeStageCanvas();
      if (!isMobile) {
        strokeOutlineLine(s2.ctx, "MADE FOR", 55, 203, 124);
        strokeOutlineLine(s2.ctx, "THE MAN WHO", 55, 354, 124);
        strokeOutlineLine(s2.ctx, "NOTICES.", 55, 506, 124);
        const copyPx = Math.max(15, 23 * S);
        s2.ctx.font = `400 ${copyPx}px ${bodyFamily}`;
        s2.ctx.fillStyle = PALETTE.ink;
        s2.ctx.textAlign = "left";
        s2.ctx.textBaseline = "alphabetic";
        s2.ctx.fillText("Small details, big difference. We take", OX + 55 * S, OY + 686 * S);
        s2.ctx.fillText("our time so you leave looking sharp.", OX + 55 * S, OY + 721 * S);

        const pw = 622 * S;
        const ph = 555 * S;
        const px = OX + 763 * S;
        const py = OY + 453 * S - ph * 0.5;
        drawRoundedCoverPhoto(s2.ctx, shopPhotoImg, px, py, pw, ph, 40 * S);
      } else {
        strokeOutlineLine(s2.ctx, "MADE FOR", 20, 120, 50);
        strokeOutlineLine(s2.ctx, "THE MAN WHO", 20, 180, 50);
        strokeOutlineLine(s2.ctx, "NOTICES.", 20, 240, 50);
        const copyPx = Math.max(15, 15 * S);
        s2.ctx.font = `400 ${copyPx}px ${bodyFamily}`;
        s2.ctx.fillStyle = PALETTE.ink;
        s2.ctx.textAlign = "left";
        s2.ctx.textBaseline = "alphabetic";
        s2.ctx.fillText("Small details, big difference. We take", OX + 20 * S, OY + 300 * S);
        s2.ctx.fillText("our time so you leave looking sharp.", OX + 20 * S, OY + 324 * S);

        const pw = 350 * S;
        const ph = 300 * S;
        const px = OX + 20 * S;
        const py = OY + 610 * S - ph * 0.5;
        drawRoundedCoverPhoto(s2.ctx, shopPhotoImg, px, py, pw, ph, 26 * S);
      }

      // --- SECTION 3 ---
      const s3 = makeStageCanvas();
      if (!isMobile) {
        strokeOutlineLine(s3.ctx, "NOT YOUR", 55, 177, 124);
        strokeOutlineLine(s3.ctx, "AVERAGE", 55, 321, 124);
        strokeOutlineLine(s3.ctx, "BARBER.", 55, 456, 124);

        const blurbs = [
          {
            x: 55,
            title: "HAND-FINISHED",
            l1: "Every cut checked",
            l2: "in the mirror.",
          },
          {
            x: 477,
            title: "HOT TOWEL SHAVE",
            l1: "Straight razor, warm",
            l2: "towel, pure calm.",
          },
          {
            x: 825,
            title: "OPEN TUE–SUN",
            l1: `${BRAND.address.street},`,
            l2: "walk-ins welcome.",
          },
        ];

        for (const b of blurbs) {
          s3.ctx.save();
          const tSize = Math.max(12, 13 * S);
          s3.ctx.font = `600 ${tSize}px ${labelTitleFamily}`;
          s3.ctx.fillStyle = PALETTE.label;
          s3.ctx.textAlign = "left";
          s3.ctx.textBaseline = "alphabetic";
          s3.ctx.fillText(b.title, OX + b.x * S, OY + 587 * S);

          const bSize = Math.max(15, 16 * S);
          s3.ctx.font = `400 ${bSize}px ${bodyFamily}`;
          s3.ctx.fillStyle = PALETTE.ink;
          s3.ctx.fillText(b.l1, OX + b.x * S, OY + 618 * S);
          s3.ctx.fillText(b.l2, OX + b.x * S, OY + 647 * S);
          s3.ctx.restore();
        }

        // Two 1px vertical dividers at x=420 and x=768, y=572..664
        s3.ctx.fillStyle = PALETTE.divider;
        s3.ctx.fillRect(Math.round(OX + 420 * S), OY + 572 * S, 1, 92 * S);
        s3.ctx.fillRect(Math.round(OX + 768 * S), OY + 572 * S, 1, 92 * S);
      } else {
        strokeOutlineLine(s3.ctx, "NOT YOUR", 20, 120, 50);
        strokeOutlineLine(s3.ctx, "AVERAGE", 20, 180, 50);
        strokeOutlineLine(s3.ctx, "BARBER.", 20, 240, 50);

        const mobileBlurbs = [
          {
            ty: 595,
            by: 618,
            title: "HAND-FINISHED",
            body: "Every cut checked in the mirror.",
          },
          {
            ty: 655,
            by: 678,
            title: "HOT TOWEL SHAVE",
            body: "Straight razor, warm towel, pure calm.",
          },
          {
            ty: 715,
            by: 738,
            title: "OPEN 7 DAYS",
            body: "418 Mercer St, walk-ins welcome.",
          },
        ];

        for (const mb of mobileBlurbs) {
          s3.ctx.font = `600 ${Math.max(11, 12 * S)}px ${labelTitleFamily}`;
          s3.ctx.fillStyle = PALETTE.label;
          s3.ctx.textAlign = "left";
          s3.ctx.textBaseline = "alphabetic";
          s3.ctx.fillText(mb.title, OX + 20 * S, OY + mb.ty * S);

          s3.ctx.font = `400 ${Math.max(15, 15 * S)}px ${bodyFamily}`;
          s3.ctx.fillStyle = PALETTE.ink;
          s3.ctx.fillText(mb.body, OX + 20 * S, OY + mb.by * S);
        }
      }

      const toSrgbTex = (canvasEl: HTMLCanvasElement) => {
        const tex = new THREE.CanvasTexture(canvasEl);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        return tex;
      };

      return [toSrgbTex(s1.c), toSrgbTex(s2.c), toSrgbTex(s3.c)];
    };

    const disposePageTextures = () => {
      if (heroSets) {
        for (const hs of heroSets) {
          hs.staticTex.dispose();
          hs.wordMaskTex.dispose();
          hs.overlayTex.dispose();
        }
        heroSets = null;
      }
      if (sectionTex123) {
        for (const t of sectionTex123) t.dispose();
        sectionTex123 = null;
      }
    };

    const rebuildAllViewportTextures = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      isMobile = vw < 820 || vw / vh < 0.9;
      S = isMobile ? Math.min(vw / 390, vh / 844) : Math.min(vw / 1440, vh / 900);
      OX = (vw - (isMobile ? 390 : 1440) * S) * 0.5;
      OY = (vh - (isMobile ? 844 : 900) * S) * 0.5;
      CAMZ = (vh * 0.5) / Math.tan((9 * Math.PI) / 180);

      const dpr = getDpr();
      renderer.setPixelRatio(dpr);
      renderer.setSize(vw, vh, false);

      camera.aspect = vw / vh;
      camera.position.set(0, 0, CAMZ);
      camera.near = Math.max(5, CAMZ * 0.05);
      camera.far = CAMZ + 3500;
      camera.updateProjectionMatrix();

      // Scale deep section planes (z = -1100) by KZ = (CAMZ + 1100)/CAMZ
      const KZ = (CAMZ + 1100) / CAMZ;
      for (const m of sectionMeshes) {
        m.scale.set(vw * KZ, vh * KZ, 1);
      }

      disposePageTextures();
      const sharedWordFontSize = computeUnifiedHeroWordFontSize();
      heroSets = [
        buildHeroSetForState(HERO_STATES[0], dpr, sharedWordFontSize),
        buildHeroSetForState(HERO_STATES[1], dpr, sharedWordFontSize),
      ];
      sectionTex123 = buildSections123(dpr);

      for (let i = 0; i < 3; i++) {
        sectionBasicMats[i].map = sectionTex123[i];
        sectionBasicMats[i].needsUpdate = true;
      }

      if (!isSwitching) {
        syncShaderToStaticState(currentStateIdx);
      }

      setMetrics({
        vw,
        vh,
        isMobile,
        S,
        OX,
        OY,
        capRatio,
        cssBaselineOffsetRatio,
      });
    };

    // Lenis Smooth Inertial Scroll (manual raf loop, lerp 0.085, wheelMultiplier 0.9)
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let lenis: Lenis | null = null;
    if (!prefersReducedMotion) {
      lenis = new Lenis({
        autoRaf: false,
        lerp: 0.085,
        wheelMultiplier: 0.9,
        smoothWheel: true,
      });
      lenis.on("scroll", () => {
        ScrollTrigger.update();
      });
      setHomeLenis(lenis);
    }

    let isTabHidden = document.hidden;
    const onVisibilityChange = () => {
      isTabHidden = document.hidden;
      if (!isTabHidden) {
        lastAutoSwitchAnchorSec = currentNowSec;
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!disposed) {
          rebuildAllViewportTextures();
          lenis?.resize();
        }
      }, 80);
    };
    window.addEventListener("resize", onResize);

    // Boot sequence: resolve CSS font variables, await fonts & assets, draw first frame, fade veil
    const initAndStartLoop = async () => {
      const bodyStyles = window.getComputedStyle(document.body);
      const oswaldVar = bodyStyles.getPropertyValue("--font-oswald").trim();
      const jakartaVar = bodyStyles.getPropertyValue("--font-jakarta").trim();
      const monoVar = bodyStyles.getPropertyValue("--font-jetbrains").trim();

      if (oswaldVar) displayFamily = `${oswaldVar}, Impact, sans-serif`;
      if (jakartaVar) bodyFamily = `${jakartaVar}, sans-serif`;
      if (monoVar) labelTitleFamily = `${monoVar}, monospace`;

      if (document.fonts) {
        try {
          await Promise.all([
            document.fonts.load(`700 100px ${displayFamily}`),
            document.fonts.load(`400 24px ${bodyFamily}`),
            document.fonts.load(`600 16px ${labelTitleFamily}`),
            document.fonts.ready,
          ]);
        } catch {
          // Proceed safely if font API partially rejects
        }
      }

      if (disposed) return;

      // Measure exact cap-height ratio of our display font ('H' at 100px)
      const measureCanvas = document.createElement("canvas");
      const mCtx = measureCanvas.getContext("2d");
      if (mCtx) {
        mCtx.font = `700 100px ${displayFamily}`;
        const mH = mCtx.measureText("H");
        if (mH.actualBoundingBoxAscent > 20) {
          capRatio = mH.actualBoundingBoxAscent / 100;
        }
        if (
          typeof mH.fontBoundingBoxAscent === "number" &&
          typeof mH.fontBoundingBoxDescent === "number"
        ) {
          const fAsc = mH.fontBoundingBoxAscent / 100;
          const fDesc = mH.fontBoundingBoxDescent / 100;
          cssBaselineOffsetRatio = (1 + fAsc - fDesc) * 0.5;
        }
      }

      // Load Object Sheet, Label Art, and Shop Photo in parallel (with procedural fallbacks!)
      const [loadedSheetImg, loadedLabelImg, loadedPhotoImg] = await Promise.all([
        loadImageSafe("/images/object-sheet.png"),
        loadImageSafe("/images/label-art.png"),
        loadImageSafe("/images/craft-interior.jpg"),
      ]);

      if (disposed) return;

      shopPhotoImg = loadedPhotoImg;

      // A) Object Sheet Texture (loaded PNG or Procedural Vector Sheet fallback)
      const sheetSource = loadedSheetImg ?? createProceduralObjectSheet();
      objectSheetTex = new THREE.Texture(sheetSource);
      objectSheetTex.colorSpace = THREE.SRGBColorSpace;
      objectSheetTex.needsUpdate = true;
      objectSheetMat.map = objectSheetTex;
      objectSheetMat.needsUpdate = true;

      // B) Label Alpha Maps for State A ("MIST") and State B ("COOL")
      // Render dynamically with BRAND.name + Vietnamese-capable Oswald when BRAND.name is customized
      const useDynamicBrandLabel =
        (BRAND.name as string) !== "BLADE & EMBER" || !loadedLabelImg;
      const labelSourceA = useDynamicBrandLabel
        ? createProceduralLabelCanvas(
            BRAND.name,
            HERO_STATES[0].labelWord,
            displayFamily
          )
        : loadedLabelImg;
      const labelCanvasB = buildStateBLabelAlphaCanvas(
        labelSourceA,
        HERO_STATES[1].labelWord,
        displayFamily
      );

      labelTex0 = new THREE.Texture(labelSourceA);
      labelTex0.needsUpdate = true; // NoColorSpace for alphaMap

      labelTex1 = new THREE.CanvasTexture(labelCanvasB);
      labelTex1.needsUpdate = true;

      applyBottleMaterialState(0);
      rebuildAllViewportTextures();

      let firstFrameRendered = false;

      const tick = (nowMs: number) => {
        if (disposed) return;
        rafId = window.requestAnimationFrame(tick);

        if (isTabHidden) return;

        if (lenis) {
          lenis.raf(nowMs);
        }

        currentNowSec = nowMs * 0.001;
        const scrollY = lenis ? lenis.animatedScroll : window.scrollY;
        const sc = vh > 0 ? scrollY / vh : 0;

        // Autoplay state switch every 4s while sc < 0.25 (disabled under reduced motion)
        if (prefersReducedMotion || sc >= 0.25) {
          lastAutoSwitchAnchorSec = currentNowSec;
        } else if (!isSwitching && currentNowSec - lastAutoSwitchAnchorSec >= 4.0) {
          startStateSwitch();
        }

        // Update State Switch Timeline (1.35s total)
        const onScreenLen = (isMobile ? 330 : 864) * S;
        const slideMaxDist = vw * 0.5 + 0.8 * onScreenLen;
        let slideOffsetX = 0;

        if (isSwitching) {
          const dt = currentNowSec - switchStartTimeSec;

          // Wipe progress pw (0.23 -> 1.07s)
          const pw = easeInOutCubic((dt - 0.23) / (1.07 - 0.23));
          heroShaderMat.uniforms.pw.value = pw;

          // Recolour Hero BOOK NOW pill as wipe edge (1.12 -> -0.12) passes its horizontal centre
          const wipeEdgeU = 1.12 - 1.24 * pw;
          const heroBookNowCenterU =
            (OX + (isMobile ? 20 + 65 : 1225 + 79.5) * S) / vw;
          if (wipeEdgeU <= heroBookNowCenterU) {
            applyDomElementTheme("heroBookNow", switchToIdx);
          }

          // Bottle material & alphaMap swap at 0.43s (even if frame jumps past 0.43)
          if (!bottleSwappedInSwitch && dt >= 0.43) {
            bottleSwappedInSwitch = true;
            applyBottleMaterialState(switchToIdx);
          }

          if (dt < 0.43) {
            bottleRoot.visible = true;
            shadowMesh.visible = true;
            slideOffsetX = -slideMaxDist * easeInCubic(dt / 0.43);
          } else if (dt < 0.90) {
            bottleRoot.visible = false;
            shadowMesh.visible = false;
          } else if (dt < 1.35) {
            bottleRoot.visible = true;
            shadowMesh.visible = true;
            const pIn = easeOutCubic((dt - 0.90) / (1.35 - 0.90));
            slideOffsetX = slideMaxDist * (1 - pIn);
          } else {
            // 1.35s: complete switch cleanly
            bottleRoot.visible = true;
            shadowMesh.visible = true;
            slideOffsetX = 0;
            isSwitching = false;
            currentStateIdx = switchToIdx;
            lastAutoSwitchAnchorSec = currentNowSec;

            applyDomElementTheme("heroBookNow", currentStateIdx);
            syncShaderToStaticState(currentStateIdx);
          }
        } else {
          bottleRoot.visible = true;
          shadowMesh.visible = true;
        }

        // Position Section Planes at z = -1100
        const KZ = (CAMZ + 1100) / CAMZ;
        for (let i = 0; i < 4; i++) {
          sectionMeshes[i].position.set(0, -(i * vh - scrollY) * KZ, -1100);
        }

        // Position Floating Objects at z = -1092 (deep behind bottle, cleanly in front of section planes)
        const KZObj = (CAMZ + 1092) / CAMZ;
        for (const entry of floatingEntries) {
          const { spec, mesh, phase } = entry;
          const designX = isMobile
            ? spec.section === 0
              ? 230
              : (spec.x / 1440) * 390
            : spec.x;
          const designY = isMobile
            ? spec.section === 0
              ? 330
              : (spec.y / 900) * 844
            : spec.y;
          const designW = isMobile
            ? spec.section === 0
              ? 150
              : spec.width * 0.44
            : spec.width;

          const restX = OX + designX * S;
          const restY = OY + designY * S;
          const d = scrollY - spec.section * vh;
          let screenY =
            restY + spec.section * vh - scrollY - d * (spec.parallax - 1);
          let rotZ = spec.rot;

          if (spec.parallax === 1.5) {
            rotZ += d * 0.00045;
          }
          if (spec.idleFloat && !prefersReducedMotion) {
            screenY += Math.sin(currentNowSec * 0.9 + phase) * 3;
            rotZ += Math.sin(currentNowSec * 0.6 + phase) * 0.02;
          }

          if (screenY < -300 || screenY > vh + 300) {
            mesh.visible = false;
          } else {
            mesh.visible = true;
            const pxSize = designW * S;
            mesh.scale.set(pxSize * KZObj, pxSize * KZObj, 1);
            mesh.position.set(
              (restX - vw * 0.5) * KZObj,
              (vh * 0.5 - screenY) * KZObj,
              -1092
            );
            mesh.rotation.z = rotZ;
          }
        }

        // Scroll-Driven Bottle Pose & Placement (Sections 10 & 11)
        const bottleScale0 = onScreenLen / BOTTLE_TOTAL_LEN;
        const zBottle = BOTTLE_RADIUS_R * bottleScale0 + 30;
        const invMag = (CAMZ - zBottle) / CAMZ;

        const bottleScreenCx =
          OX + (isMobile ? 195 : 735) * S + slideOffsetX;
        const bottleScreenCy = OY + (isMobile ? 470 : 450) * S;

        // Pivot is at the BASE (centre x - length/2)
        const baseScreenX = bottleScreenCx - onScreenLen * 0.5;
        const baseWorldX0 = baseScreenX - vw * 0.5;
        const baseWorldY0 = vh * 0.5 - bottleScreenCy;

        bottleRoot.position.set(
          baseWorldX0 * invMag,
          baseWorldY0 * invMag,
          zBottle
        );
        bottleRoot.scale.setScalar(bottleScale0 * invMag);

        const yawProgress = smoothstep(2.25, 3.0, sc);
        yawGroup.rotation.y = 0.7 * yawProgress;
        tiltGroup.rotation.z = -0.087 * (1 - smoothstep(0, 0.9, sc));
        rollGroup.rotation.y = 0.55 + sc * Math.PI;

        // Shadow Placement at depth -1097
        if (shadowMesh.visible) {
          const KZShadow = (CAMZ + 1097) / CAMZ;
          const shadowScreenX = bottleScreenCx + 10 * S;
          const shadowScreenY =
            bottleScreenCy + 0.95 * BOTTLE_RADIUS_R * bottleScale0;
          const shadowW = onScreenLen * (1.05 - 0.3 * yawProgress);
          const shadowH = 1.2 * BOTTLE_RADIUS_R * bottleScale0;

          shadowMesh.scale.set(shadowW * KZShadow, shadowH * KZShadow, 1);
          shadowMesh.position.set(
            (shadowScreenX - vw * 0.5) * KZShadow,
            (vh * 0.5 - shadowScreenY) * KZShadow,
            -1097
          );
        }

        renderer.render(scene, camera);

        if (!firstFrameRendered) {
          firstFrameRendered = true;
          setVeilHidden(true);
        }
      };

      rafId = window.requestAnimationFrame(tick);
    };

    void initAndStartLoop();

    return () => {
      disposed = true;
      triggerSwitchRef.current = null;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      setHomeLenis(null);
      lenis?.destroy();

      disposePageTextures();
      dummyTex.dispose();
      shadowTex.dispose();
      objectSheetTex?.dispose();
      labelTex0?.dispose();
      labelTex1?.dispose();
      envRT.dispose();

      glassGeo.dispose();
      waterGeo.dispose();
      dipUpperGeo.dispose();
      dipSubmergedGeo.dispose();
      collarGeo.dispose();
      stemGeo.dispose();
      pumpHeadGeo.dispose();
      spoutGeo.dispose();
      nozzleRingGeo.dispose();
      sprayHoleGeo.dispose();
      labelGeo.dispose();
      shadowGeo.dispose();
      sectionPlaneGeo.dispose();
      for (const cg of cellGeos) cg.dispose();

      liquidMat.dispose();
      dipUpperMat.dispose();
      dipSubmergedMat.dispose();
      glassMat.dispose();
      brassMat.dispose();
      sprayHoleMat.dispose();
      labelMat.dispose();
      shadowMat.dispose();
      heroShaderMat.dispose();
      objectSheetMat.dispose();
      for (const sm of sectionBasicMats) sm.dispose();

      renderer.dispose();
    };
  }, []);

  // Fallback: if WebGL fails, render the complete original static layout so the page is never blank
  if (webglFailed) {
    return (
      <div id="pinned-bottle-stage" data-webgl-active="false">
        <div
          aria-hidden="true"
          className="h-20 w-full shrink-0 pointer-events-none"
        />
        <HeroBanner />
        <SignatureServices />
        <CraftPinnedStats />
        <LookbookSlider />
        <ConversionBanner />
        <Footer />
      </div>
    );
  }

  /* ========================================================================
     FRONT DOM COORDINATE HELPERS (Sections 6 & 13)
     ======================================================================== */
  const { vw, vh, isMobile, S, OX, OY, capRatio, cssBaselineOffsetRatio } =
    metrics;

  const capFontSize = (capDesign: number) => (capDesign * S) / capRatio;

  const capCentreTop = (capCentreDesignY: number, capDesign: number) => {
    const capPx = capDesign * S;
    const fSize = capPx / capRatio;
    const baselineFromTop = cssBaselineOffsetRatio * fSize;
    return OY + capCentreDesignY * S - (baselineFromTop - capPx * 0.5);
  };

  return (
    <div
      id="pinned-bottle-stage"
      data-webgl-active="true"
      className="relative w-full select-none"
      style={{ backgroundColor: PALETTE.stage }}
    >
      {/* Full-Viewport Fixed WebGL Canvas (z-index 0) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-0 block h-full w-full pointer-events-none"
      />

      {/* Stage-Coloured Initial Load Veil (fades over 0.6s once first WebGL frame renders) */}
      <div
        aria-hidden="true"
        style={{
          backgroundColor: PALETTE.stage,
          opacity: veilHidden ? 0 : 1,
          transition: "opacity 0.6s ease-out",
        }}
        className="fixed inset-0 z-30 pointer-events-none"
      />

      {/* DOM Front Layer (z-index 1): 4 Full-Viewport Sections (total height = 4 * vh, scroll = 3 * vh) */}
      <div className="relative z-10 w-full pointer-events-none">
        {/* ================================================================
            SECTION 0: HERO (Logo, Nav, BOOK pills, Giant Word Switch Button)
            ================================================================ */}
        <section
          aria-label={`${BRAND.name} Hero`}
          className="relative w-full overflow-hidden pointer-events-none"
          style={{ height: `${vh}px` }}
        >
          {/* Visually Hidden Accessible Hero Text */}
          <div className="sr-only">
            <h1>
              {BRAND.name} — {activeWordA11y}: {BRAND.tagline}
            </h1>
            <p>
              {HERO_STATES[0].copyLine1} {HERO_STATES[0].copyLine2}
            </p>
            <p>
              {HERO_STATES[1].copyLine1} {HERO_STATES[1].copyLine2}
            </p>
          </div>

          {/* Invisible Interactive Button Over Giant Word (Triggers FADE <-> SHAVE Switch) */}
          <button
            type="button"
            onClick={handleWordClick}
            aria-label="Switch hero grooming ritual between Fade and Shave"
            className="absolute bg-transparent border-0 pointer-events-auto cursor-pointer focus-visible:outline-2 focus-visible:outline-ember"
            style={{
              left: `${OX +
                (isMobile ? 195 - 350 * 0.5 : 725 - 1209 * 0.5) * S
                }px`,
              top: `${OY +
                (isMobile
                  ? 470 - 350 * 0.4 * 0.5
                  : 453 - 1209 * 0.4 * 0.5) *
                S
                }px`,
              width: `${(isMobile ? 350 : 1209) * S}px`,
              height: `${(isMobile ? 350 * 0.4 : 1209 * 0.4) * S}px`,
            }}
          />

          {/* Hero Bottom BOOK NOW Pill */}
          <Link
            ref={heroBookNowRef}
            href="/contact"
            className="absolute inline-flex items-center justify-center rounded-full font-display font-bold uppercase pointer-events-auto cursor-pointer"
            style={{
              left: `${OX + (isMobile ? 20 : 1225) * S}px`,
              top: `${OY +
                (isMobile ? 760 : 775) * S -
                Math.max(36, (isMobile ? 42 : 52) * S) * 0.5
                }px`,
              width: `${(isMobile ? 130 : 159) * S}px`,
              height: `${Math.max(36, (isMobile ? 42 : 52) * S)}px`,
              fontSize: `${capFontSize(isMobile ? 13 : 15)}px`,
              lineHeight: 1,
              letterSpacing: "0.02em",
              backgroundColor: HERO_STATES[0].pillBg,
              color: HERO_STATES[0].pillText,
              transition: "color 0.35s ease, background-color 0.35s ease",
            }}
          >
            BOOK NOW
          </Link>
        </section>

        {/* ================================================================
            SECTION 1: FRESH CUTS & FADES + SOLID "SHARP" / "LINES" OVER BOTTLE
            ================================================================ */}
        <section
          aria-label="Fresh Cuts and Fades"
          className="relative w-full overflow-hidden pointer-events-none"
          style={{ height: `${vh}px` }}
        >
          <div className="sr-only">
            <h2>Fresh Cuts &amp; Fades — Sharp Lines</h2>
            <p>
              Skin fades, tapers and classic cuts done properly, every single time.
            </p>
          </div>

          {/* SOLID_1 = SHARP (Sits IN FRONT of the bottle) */}
          <span
            aria-hidden="true"
            className="absolute font-display font-bold uppercase whitespace-nowrap pointer-events-none"
            style={{
              right: `${vw - (OX + (isMobile ? 370 : 1338) * S)}px`,
              top: `${capCentreTop(isMobile ? 585 : 222, isMobile ? 66 : 163)}px`,
              fontSize: `${capFontSize(isMobile ? 66 : 163)}px`,
              lineHeight: 1,
              color: PALETTE.accent,
            }}
          >
            SHARP
          </span>

          {/* SOLID_2 = LINES (Sits IN FRONT of the bottle) */}
          <span
            aria-hidden="true"
            className="absolute font-display font-bold uppercase whitespace-nowrap pointer-events-none"
            style={{
              right: `${vw - (OX + (isMobile ? 370 : 1388) * S)}px`,
              top: `${capCentreTop(isMobile ? 662 : 417, isMobile ? 66 : 160)}px`,
              fontSize: `${capFontSize(isMobile ? 66 : 160)}px`,
              lineHeight: 1,
              color: PALETTE.accent,
            }}
          >
            LINES
          </span>

          {/* Section 1 BOOK NOW Pill */}
          <Link
            href="/contact"
            className="absolute inline-flex items-center justify-center rounded-full font-display font-bold uppercase pointer-events-auto cursor-pointer hover:brightness-110"
            style={{
              left: `${isMobile ? OX + 20 * S : OX + (840 - 80) * S
                }px`,
              top: `${OY +
                (isMobile ? 800 : 676) * S -
                Math.max(36, (isMobile ? 40 : 52) * S) * 0.5
                }px`,
              width: `${(isMobile ? 130 : 160) * S}px`,
              height: `${Math.max(36, (isMobile ? 40 : 52) * S)}px`,
              fontSize: `${capFontSize(isMobile ? 13 : 15)}px`,
              lineHeight: 1,
              letterSpacing: "0.02em",
              backgroundColor: PALETTE.accent,
              color: PALETTE.stage,
              transition: "color 0.35s ease, background-color 0.35s ease",
            }}
          >
            BOOK NOW
          </Link>
        </section>

        {/* ================================================================
            SECTION 2: MADE FOR THE MAN WHO NOTICES + STUDIO PHOTO CARD
            ================================================================ */}
        <section
          aria-label="Craftsmanship and Studio Interior"
          className="relative w-full overflow-hidden pointer-events-none"
          style={{ height: `${vh}px` }}
        >
          <div className="sr-only">
            <h2>Made for the Man Who Notices.</h2>
            <p>
              Small details, big difference. We take our time so you leave looking sharp.
            </p>
          </div>
        </section>

        {/* ================================================================
            SECTION 3: NOT YOUR AVERAGE BARBER + SOLID "ALL GOOD" / "VIBES"
            ================================================================ */}
        <section
          aria-label="Studio Standards and Booking"
          className="relative w-full overflow-hidden pointer-events-none"
          style={{ height: `${vh}px` }}
        >
          <div className="sr-only">
            <h2>Not Your Average Barber — All Good Vibes</h2>
            <p>Hand-finished: Every cut checked in the mirror.</p>
            <p>Hot towel shave: Straight razor, warm towel, pure calm.</p>
            <p>Open 7 days: {BRAND.address.street}, walk-ins welcome.</p>
          </div>

          {/* SOLID_3 = ALL GOOD (Sits IN FRONT of the bottle) */}
          <span
            aria-hidden="true"
            className="absolute font-display font-bold uppercase whitespace-nowrap pointer-events-none"
            style={{
              right: `${vw - (OX + (isMobile ? 370 : 1384) * S)}px`,
              top: `${capCentreTop(isMobile ? 330 : 244, isMobile ? 54 : 132)}px`,
              fontSize: `${capFontSize(isMobile ? 54 : 132)}px`,
              lineHeight: 1,
              color: PALETTE.accent,
            }}
          >
            ALL GOOD
          </span>

          {/* SOLID_4 = VIBES (Sits IN FRONT of the bottle) */}
          <span
            aria-hidden="true"
            className="absolute font-display font-bold uppercase whitespace-nowrap pointer-events-none"
            style={
              isMobile
                ? {
                  right: `${vw - (OX + 370 * S)}px`,
                  top: `${capCentreTop(392, 54)}px`,
                  fontSize: `${capFontSize(54)}px`,
                  lineHeight: 1,
                  color: PALETTE.accent,
                }
                : {
                  left: `${OX + 1036 * S}px`,
                  top: `${capCentreTop(401, 139)}px`,
                  fontSize: `${capFontSize(139)}px`,
                  lineHeight: 1,
                  color: PALETTE.accent,
                }
            }
          >
            VIBES
          </span>

          {/* Section 3 BOOK NOW Pill */}
          <Link
            href="/contact"
            className="absolute inline-flex items-center justify-center rounded-full font-display font-bold uppercase pointer-events-auto cursor-pointer hover:brightness-110"
            style={{
              left: `${OX + (isMobile ? 20 : 1226) * S}px`,
              top: `${OY +
                (isMobile ? 795 : 616) * S -
                Math.max(36, (isMobile ? 40 : 50) * S) * 0.5
                }px`,
              width: `${(isMobile ? 130 : 158) * S}px`,
              height: `${Math.max(36, (isMobile ? 40 : 50) * S)}px`,
              fontSize: `${capFontSize(isMobile ? 13 : 15)}px`,
              lineHeight: 1,
              letterSpacing: "0.02em",
              backgroundColor: PALETTE.accent,
              color: PALETTE.stage,
              transition: "color 0.35s ease, background-color 0.35s ease",
            }}
          >
            BOOK NOW
          </Link>
        </section>
      </div>
    </div>
  );
}
