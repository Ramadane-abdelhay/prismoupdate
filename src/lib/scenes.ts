import { clamp, mix } from "./ease";
import { liveQuery } from "./motion";
import { linger } from "./pace";

export type Scene = {
  section: HTMLElement;
  /** Progress at which the scene slows down for a moment. */
  rests?: number[];
  /** How far the scene has come, 0 to 1. By default: while its stage is pinned. */
  progress?: (rect: DOMRect, screen: number) => number;
  measure?: () => void;
  draw: (p: number) => void;
  /** Everything draw() styles, so it can be cleared again. */
  parts: HTMLElement[];
};

let ruler: HTMLElement | undefined;

/**
 * The height of the screen with the bars of a phone browser open. Unlike innerHeight it
 * stays the same while those bars come and go, so nothing jumps in the middle of a scroll.
 */
export function steadyScreen() {
  if (!ruler) {
    ruler = document.createElement("div");
    ruler.style.cssText =
      "position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none";
    ruler.setAttribute("aria-hidden", "true");
  }
  if (!ruler.isConnected) document.body.append(ruler);
  return ruler.offsetHeight || innerHeight;
}

/** Runs scroll scenes: smooth, only while on screen, and only when the site may move. */
export function runScenes(root: HTMLElement, scenes: Scene[]) {
  const query = liveQuery();
  const now = scenes.map(() => -1);
  let frame = 0;
  let last = 0;
  let disposed = false;
  let screen = innerHeight;
  let known = "";

  function tick(time: number) {
    frame = 0;
    const gap = Math.min(0.25, (time - last) / 1000);
    last = time;
    let moving = false;
    scenes.forEach((scene, i) => {
      const rect = scene.section.getBoundingClientRect();
      if (now[i] >= 0 && (rect.top > screen * 1.5 || rect.bottom < -screen * 0.5)) return;
      const raw = scene.progress
        ? scene.progress(rect, screen)
        : -rect.top / Math.max(1, rect.height - 2 * screen);
      const goal = linger(clamp(raw), scene.rests ?? []);
      let value = now[i] < 0 ? goal : mix(now[i], goal, 1 - Math.exp(-12 * gap));
      if (Math.abs(goal - value) < 0.0004) value = goal;
      else moving = true;
      if (value !== now[i]) scene.draw((now[i] = value));
    });
    if (moving) wake();
  }

  function wake() {
    if (!frame && !disposed && query.matches) frame = requestAnimationFrame(tick);
  }

  function onSize() {
    // The bar of a phone browser came or went: nothing on the page has changed.
    if (query.matches && known === sizes()) wake();
    else refresh();
  }

  function sizes() {
    return [innerWidth, steadyScreen(), root.offsetHeight].join();
  }

  function refresh() {
    if (disposed) return;
    now.fill(-1);
    known = query.matches ? sizes() : "";
    if (query.matches) {
      screen = steadyScreen();
      scenes.forEach((scene) => scene.measure?.());
      wake();
      return;
    }
    cancelAnimationFrame(frame);
    frame = 0;
    scenes.forEach((scene) => scene.parts.forEach((el) => el.removeAttribute("style")));
  }

  const size = new ResizeObserver(onSize);
  size.observe(root);
  window.addEventListener("resize", onSize);
  query.addEventListener("change", refresh);
  window.addEventListener("scroll", wake, { passive: true });
  // Titles set the size of things, so measure again once their font is in.
  document.fonts?.ready.then(refresh);

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    size.disconnect();
    window.removeEventListener("resize", onSize);
    query.removeEventListener("change", refresh);
    window.removeEventListener("scroll", wake);
  };
}
