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

/** Runs scroll scenes: smooth, only while on screen, and only when the site may move. */
export function runScenes(root: HTMLElement, scenes: Scene[]) {
  const query = liveQuery();
  const now = scenes.map(() => -1);
  let frame = 0;
  let last = 0;
  let disposed = false;

  function tick(time: number) {
    frame = 0;
    const gap = Math.min(0.25, (time - last) / 1000);
    last = time;
    const screen = innerHeight;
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

  function refresh() {
    if (disposed) return;
    now.fill(-1);
    if (query.matches) {
      scenes.forEach((scene) => scene.measure?.());
      wake();
      return;
    }
    cancelAnimationFrame(frame);
    frame = 0;
    scenes.forEach((scene) => scene.parts.forEach((el) => el.removeAttribute("style")));
  }

  const size = new ResizeObserver(refresh);
  size.observe(root);
  window.addEventListener("resize", refresh);
  query.addEventListener("change", refresh);
  window.addEventListener("scroll", wake, { passive: true });
  // Titles set the size of things, so measure again once their font is in.
  document.fonts?.ready.then(refresh);

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    size.disconnect();
    window.removeEventListener("resize", refresh);
    query.removeEventListener("change", refresh);
    window.removeEventListener("scroll", wake);
  };
}
