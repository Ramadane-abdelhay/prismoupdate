import { clamp, mix, smooth } from "../lib/ease";

/** How close to the next question, in screens, the star leaves for it. */
const LEAVE = 0.34;

/**
 * Flies the glass star through the page. Every question has a place for it, marked with
 * data-star, and data-star="on" is the one it should go to right now.
 */
export function guideStar(root: HTMLElement, star: HTMLElement, spin: { current: number }) {
  const layer = star.parentElement!;
  const scenes = Array.from(root.querySelectorAll<HTMLElement>("[data-step]"));
  const end = scenes[scenes.length - 1];
  let frame = 0;
  let last = 0;
  let awake = 0;
  let base = 1;
  let shown = -1;
  let now: { x: number; y: number; size: number } | null = null;

  function placeIn(scene: HTMLElement) {
    const spot =
      scene.querySelector<HTMLElement>('[data-star="on"]') ??
      scene.querySelector<HTMLElement>("[data-star]")!;
    const box = spot.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2, size: box.width };
  }

  function target() {
    const middle = innerHeight / 2;
    let i = 0;
    scenes.forEach((scene, k) => {
      if (scene.getBoundingClientRect().top <= middle) i = k;
    });
    const box = scenes[i].getBoundingClientRect();
    const after = (box.bottom - middle) / innerHeight;
    const before = (middle - box.top) / innerHeight;
    let from = i;
    let way = 0;
    if (after < LEAVE && i < scenes.length - 1) {
      way = 0.5 - after / LEAVE / 2;
    } else if (before < LEAVE && i > 0) {
      from = i - 1;
      way = 0.5 + before / LEAVE / 2;
    }
    const a = placeIn(scenes[from]);
    if (!way) return a;
    const b = placeIn(scenes[from + 1]);
    const k = smooth(0, 1, way);
    // It swings out to one side, then to the other.
    const swing = Math.sin(Math.PI * k);
    const x = mix(a.x, b.x, k) + swing * innerWidth * 0.2 * (from % 2 ? -1 : 1);
    return {
      x: mix(innerWidth * 0.12, innerWidth * 0.88, clamp((x / innerWidth - 0.12) / 0.76)),
      y: mix(a.y, b.y, k),
      size: mix(a.size, b.size, k) * (1 + swing * 0.25),
    };
  }

  function tick(time: number) {
    frame = 0;
    const gap = Math.min(0.1, (time - last) / 1000);
    last = time;
    const goal = target();
    const box = layer.getBoundingClientRect();
    const gone = smooth(0.01, 0.16, 1 - end.getBoundingClientRect().bottom / innerHeight);
    const held = root.querySelector("[data-held]");
    const pull = 1 - Math.exp(-(held ? 45 : 9) * gap);
    if (!now) now = { ...goal, size: 0 };
    const next = {
      x: mix(now.x, goal.x, pull),
      y: mix(now.y, goal.y, pull),
      size: mix(now.size, goal.size, pull),
    };
    // Flying makes it turn.
    const moved = Math.hypot(next.x - now.x, next.y - now.y);
    spin.current += (moved / Math.max(innerWidth, 700)) * 5;
    now = next;
    star.style.transform = `translate3d(${(now.x - box.left).toFixed(1)}px,${(now.y - box.top).toFixed(1)}px,0) scale(${(now.size / base).toFixed(4)})`;
    // At the very end the flat star of the logo takes over and falls into the footer.
    if (gone !== shown) {
      shown = gone;
      star.style.opacity = (1 - gone).toFixed(3);
      star.style.visibility = gone < 1 ? "visible" : "hidden";
    }
    const far = Math.hypot(goal.x - now.x, goal.y - now.y) + Math.abs(goal.size - now.size);
    if (far > 0.3 || time < awake) frame = requestAnimationFrame(tick);
  }

  /** Something changed: keep looking for a moment, as the places may still be moving. */
  function wake() {
    awake = performance.now() + 900;
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function onSize() {
    base = star.offsetWidth || 1;
    wake();
  }

  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", onSize);
  document.fonts?.ready.then(wake);
  onSize();
  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      frame = -1;
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", onSize);
    },
  };
}
