const EASE_EXPO = "cubic-bezier(0.16, 1, 0.3, 1)";
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

const originalParagraphText = new WeakMap<HTMLElement, string>();
const splitReadyElements = new WeakSet<HTMLElement>();
const credoPrepared = new WeakSet<HTMLElement>();

export async function waitForFontsReady(timeoutMs = 350): Promise<void> {
  if (typeof document === "undefined" || !("fonts" in document)) return;
  await Promise.race([
    document.fonts.ready.then(() => undefined).catch(() => undefined),
    new Promise<void>((resolve) => window.setTimeout(resolve, timeoutMs)),
  ]);
}

/**
 * G2: Splits natural visual lines of a plain-text `[data-split-lines]` element
 * into `.split-line-mask > .split-line-inner` wrappers after web fonts load.
 * Preserves a single `aria-label` on the host so screen readers read once.
 */
export function splitElementIntoLines(el: HTMLElement): HTMLElement[] {
  let raw = originalParagraphText.get(el);
  if (raw === undefined) {
    raw = (el.textContent ?? "").replace(/\s+/g, " ").trim();
    originalParagraphText.set(el, raw);
  }
  if (!raw) return [];

  if (!el.hasAttribute("aria-label")) {
    el.setAttribute("aria-label", raw);
  }

  const words = raw.split(" ");
  el.textContent = "";

  const probes: HTMLSpanElement[] = [];
  words.forEach((word, idx) => {
    const span = document.createElement("span");
    span.textContent = idx < words.length - 1 ? `${word} ` : word;
    span.style.display = "inline";
    el.appendChild(span);
    probes.push(span);
  });

  // Batch read offsetTop for each word probe
  const lines: string[][] = [];
  let currentTop: number | null = null;
  let currentBucket: string[] = [];

  probes.forEach((probe, idx) => {
    const rectTop = probe.offsetTop;
    if (currentTop === null || Math.abs(rectTop - currentTop) <= 4) {
      if (currentTop === null) currentTop = rectTop;
      currentBucket.push(words[idx]);
    } else {
      lines.push(currentBucket);
      currentBucket = [words[idx]];
      currentTop = rectTop;
    }
  });
  if (currentBucket.length > 0) {
    lines.push(currentBucket);
  }

  // Batch write masked line wrappers
  el.textContent = "";
  const inners: HTMLElement[] = [];

  for (const lineWords of lines) {
    const mask = document.createElement("span");
    mask.className = "split-line-mask";
    mask.setAttribute("aria-hidden", "true");

    const inner = document.createElement("span");
    inner.className = "split-line-inner";
    inner.textContent = lineWords.join(" ");

    mask.appendChild(inner);
    el.appendChild(mask);
    inners.push(inner);
  }

  splitReadyElements.add(el);
  return inners;
}

export function isLineSplitElement(el: HTMLElement): boolean {
  return splitReadyElements.has(el);
}

/**
 * Wraps words inside `[data-credo-scrub]` for scroll-linked opacity scrubbing
 * while preserving a single clean `aria-label` on the blockquote.
 */
export function prepareCredoScrubWords(el: HTMLElement): void {
  if (credoPrepared.has(el)) return;
  const raw = (el.textContent ?? "").replace(/\s+/g, " ").trim();
  if (!raw) return;

  credoPrepared.add(el);
  if (!el.hasAttribute("aria-label")) {
    el.setAttribute("aria-label", raw);
  }

  const words = raw.split(" ");
  el.textContent = "";

  words.forEach((word, idx) => {
    const span = document.createElement("span");
    span.className = "credo-word";
    span.setAttribute("aria-hidden", "true");
    span.style.setProperty("--word-op", "0.35");
    span.textContent = word;
    el.appendChild(span);
    if (idx < words.length - 1) {
      el.appendChild(document.createTextNode(" "));
    }
  });
}

/**
 * 5.1b: Split-Razor `<h1>` Lock-In.
 * Clones the inner `.razor-h1-real` node into top & bottom clipped `aria-hidden`
 * layers (`-48px -> 0` and `+48px -> 0` in `700ms --ease-expo`) with a `1.5px`
 * `#FF5500` seam line flashing across the midline, then cleanly removes clones.
 */
export function runSplitRazorH1(
  h1: HTMLElement,
  signal?: AbortSignal
): Promise<void> {
  return new Promise((resolve) => {
    const realSpan = h1.querySelector<HTMLElement>(".razor-h1-real");
    if (!realSpan || signal?.aborted) {
      if (realSpan) realSpan.style.opacity = "1";
      resolve();
      return;
    }

    const topClone = document.createElement("span");
    topClone.className = "split-razor-clone split-razor-clone-top";
    topClone.setAttribute("aria-hidden", "true");
    topClone.innerHTML = realSpan.innerHTML;

    const bottomClone = document.createElement("span");
    bottomClone.className = "split-razor-clone split-razor-clone-bottom";
    bottomClone.setAttribute("aria-hidden", "true");
    bottomClone.innerHTML = realSpan.innerHTML;

    const seam = document.createElement("span");
    seam.className = "split-razor-seam";
    seam.setAttribute("aria-hidden", "true");

    realSpan.style.opacity = "0";
    h1.appendChild(topClone);
    h1.appendChild(bottomClone);
    h1.appendChild(seam);

    const topAnim = topClone.animate(
      [
        { opacity: 0, transform: "translate3d(-48px, 0, 0)" },
        { opacity: 1, transform: "translate3d(-10px, 0, 0)", offset: 0.42 },
        { opacity: 1, transform: "translate3d(0, 0, 0)" },
      ],
      { duration: 820, easing: EASE_EXPO, fill: "both" }
    );

    const bottomAnim = bottomClone.animate(
      [
        { opacity: 0, transform: "translate3d(48px, 0, 0)" },
        { opacity: 1, transform: "translate3d(10px, 0, 0)", offset: 0.42 },
        { opacity: 1, transform: "translate3d(0, 0, 0)" },
      ],
      { duration: 820, easing: EASE_EXPO, fill: "both" }
    );

    const seamAnim = seam.animate(
      [
        { opacity: 1, transform: "scaleX(0)" },
        { opacity: 1, transform: "scaleX(1)", offset: 0.55 },
        { opacity: 0, transform: "scaleX(1)" },
      ],
      { duration: 440, delay: 140, easing: EASE_OUT, fill: "both" }
    );

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      realSpan.style.opacity = "1";
      try {
        topAnim.cancel();
        bottomAnim.cancel();
        seamAnim.cancel();
      } catch {
        // Ignore
      }
      topClone.remove();
      bottomClone.remove();
      seam.remove();
      resolve();
    };

    if (signal) {
      signal.addEventListener("abort", cleanup, { once: true });
    }

    bottomAnim.onfinish = () => {
      if (signal) signal.removeEventListener("abort", cleanup);
      cleanup();
    };
    bottomAnim.oncancel = () => {
      if (signal) signal.removeEventListener("abort", cleanup);
      cleanup();
    };
  });
}
