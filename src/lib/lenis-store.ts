import type Lenis from "lenis";

type LenisListener = (instance: Lenis | null) => void;

let activeInnerLenis: Lenis | null = null;
let activeHomeLenis: Lenis | null = null;

const innerListeners = new Set<LenisListener>();
const homeListeners = new Set<LenisListener>();

export function setInnerLenis(instance: Lenis | null): void {
  activeInnerLenis = instance;
  for (const listener of innerListeners) {
    listener(instance);
  }
}

export function getInnerLenis(): Lenis | null {
  return activeInnerLenis;
}

export function subscribeInnerLenis(listener: LenisListener): () => void {
  innerListeners.add(listener);
  return () => {
    innerListeners.delete(listener);
  };
}

export function setHomeLenis(instance: Lenis | null): void {
  activeHomeLenis = instance;
  for (const listener of homeListeners) {
    listener(instance);
  }
}

export function getHomeLenis(): Lenis | null {
  return activeHomeLenis;
}

export function subscribeHomeLenis(listener: LenisListener): () => void {
  homeListeners.add(listener);
  return () => {
    homeListeners.delete(listener);
  };
}
