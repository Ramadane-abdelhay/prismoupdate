import { liveQuery } from "../../lib/motion";
import { createPace } from "../../lib/pace";
import { polygon, starPoints, starPolygon, type Point } from "../../lib/star";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Where each corner of the star goes when it becomes a finished, square-cut piece.
const CARD: Point[] = [
  [1, 0.5],
  [1, 0.75],
  [1, 1],
  [0.75, 1],
  [0.5, 1],
  [0.25, 1],
  [0, 1],
  [0, 0.75],
  [0, 0.5],
  [0, 0.25],
  [0, 0],
  [0.25, 0],
  [0.5, 0],
  [0.75, 0],
  [1, 0],
  [1, 0.25],
];

/** Drives the scroll story of the About page. */
export function startAboutScroll(root: HTMLElement) {
  const one = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const eye = one(".a-eye");
  const stage = one(".a-eye-stage");
  const slot = one(".a-slot");
  const left = one(".a-who");
  const right = one(".a-prismo");
  const iris = one(".a-iris");
  const portrait = one(".a-portrait");
  const caption = one(".a-caption");
  const cue = one(".a-cue");
  const speech = one(".a-speech");
  const words = Array.from(speech.querySelectorAll<HTMLElement>("span"));
  const method = one(".a-method");
  const form = one(".a-form");
  const glow = one(".a-glow");
  const air = one(".a-air");
  const piece = one(".a-piece");
  const steps = Array.from(method.querySelectorAll<HTMLElement>(".a-step"));
  const query = liveQuery();

  let frame = 0;
  let last = 0;
  let disposed = false;
  let width = 1;
  let height = 1;
  let stacked = false;
  let start = { x: 0, y: 0, r: 1 };
  let box = { w: 1, h: 1 };
  // Smoothed progress of the three scenes; -1 means "not drawn yet".
  const now = [-1, -1, -1];
  const lit: number[] = [];
  const pace = createPace(root, { live: () => query.matches && !disposed, wake, reach: 1.3 });
  // The moments worth a pause: the open eye, then spark, atmosphere, finished piece.
  const along = (el: HTMLElement, p: number) => {
    const rect = el.getBoundingClientRect();
    return rect.top + window.scrollY + p * (rect.height - window.innerHeight);
  };

  function measure() {
    const rect = stage.getBoundingClientRect();
    const star = slot.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    stacked = height > width;
    start = {
      x: star.left - rect.left + star.width / 2,
      y: star.top - rect.top + star.height / 2,
      r: star.width / 2,
    };
    box = { w: form.offsetWidth, h: form.offsetHeight };
    pace.setStops([0, along(eye, 0.92), ...[0.12, 0.48, 0.93].map((p) => along(method, p))]);
    now.fill(-1);
    wake();
  }

  function drawEye(p: number) {
    const open = clamp((p - 0.03) / 0.72);
    const grow = 0.55 * open + 0.45 * open * open;
    const full = Math.hypot(width, height) * 1.3;
    const r = start.r * Math.exp(Math.log(full / start.r) * grow);
    const center = smooth(0, 0.6, open);
    const x = mix(start.x, width / 2, center);
    const y = mix(start.y, height / 2, center);
    iris.style.clipPath = open >= 1 ? "none" : starPolygon(x, y, r, (1 - open) * -0.5);

    // The photo is always a little larger than the star, so its edges never show.
    const size = Math.min(1, (r * 2.15) / height);
    const free = 1 - smooth(0.25, 1, size);
    portrait.style.transform = `translate3d(${((x - width / 2) * free).toFixed(1)}px,${((y - height * 0.44) * free).toFixed(1)}px,0) scale(${size.toFixed(4)})`;

    const apart = Math.min(Math.max(width, height), (r - start.r) * 0.95);
    const drift = x - start.x;
    if (stacked) {
      left.style.transform = `translate3d(0,${(-apart).toFixed(1)}px,0)`;
      right.style.transform = `translate3d(0,${apart.toFixed(1)}px,0)`;
    } else {
      left.style.transform = `translate3d(${(drift - apart).toFixed(1)}px,0,0)`;
      right.style.transform = `translate3d(${(drift + apart).toFixed(1)}px,0,0)`;
    }
    cue.style.opacity = (1 - smooth(0, 0.12, p)).toFixed(3);
    const told = smooth(0.7, 0.88, p);
    caption.style.opacity = told.toFixed(3);
    caption.style.transform = `translate3d(0,${((1 - told) * 40).toFixed(1)}px,0)`;
  }

  function drawWords(p: number) {
    const head = p * (words.length + 5);
    words.forEach((word, i) => {
      const value = Math.round((0.2 + 0.8 * clamp((head - i) / 5)) * 50) / 50;
      if (lit[i] === value) return;
      lit[i] = value;
      word.style.opacity = String(value);
    });
  }

  function drawMethod(p: number) {
    const { w, h } = box;
    const spark = smooth(0, 0.1, p);
    const bloom = smooth(0.2, 0.52, p);
    const made = smooth(0.58, 0.86, p);
    const r = mix(mix(3, 26, spark), w * 0.5, bloom);
    const star = starPoints(w / 2, h / 2, r, bloom * 1.2 * (1 - made));
    form.style.clipPath =
      made >= 1
        ? "none"
        : polygon(
            made > 0
              ? star.map(([x, y], i) => [
                  mix(x, CARD[i][0] * w, made),
                  mix(y, CARD[i][1] * h, made),
                ])
              : star,
          );
    air.style.opacity = smooth(0.14, 0.34, p).toFixed(3);
    piece.style.opacity = smooth(0.6, 0.8, p).toFixed(3);
    piece.style.transform = `scale(${mix(1.25, 1, made).toFixed(4)})`;
    glow.style.opacity = (mix(0.35, 1, bloom) * mix(1, 0.4, made)).toFixed(3);
    glow.style.transform = `scale(${mix(0.12, 1, bloom).toFixed(4)})`;
    const active = p < 0.24 ? 0 : p < 0.6 ? 1 : 2;
    steps.forEach((step, i) => step.toggleAttribute("data-on", i === active));
  }

  function tick(time: number) {
    frame = 0;
    const gap = Math.min(0.25, (time - last) / 1000);
    last = time;
    let moving = pace.step(gap);
    const screen = window.innerHeight;
    const pinned = (el: HTMLElement) => {
      const rect = el.getBoundingClientRect();
      return clamp(-rect.top / Math.max(1, rect.height - screen));
    };
    const text = speech.getBoundingClientRect();
    const target = [
      pinned(eye),
      clamp((screen * 0.86 - text.top) / (text.height + screen * 0.28)),
      pinned(method),
    ];
    const draw = [drawEye, drawWords, drawMethod];
    target.forEach((goal, i) => {
      let value = now[i] < 0 ? goal : mix(now[i], goal, 1 - Math.exp(-11 * gap));
      if (Math.abs(goal - value) < 0.0004) value = goal;
      else moving = true;
      if (value !== now[i]) draw[i]((now[i] = value));
    });
    if (moving) wake();
  }

  function wake() {
    if (!frame && !disposed && query.matches) frame = requestAnimationFrame(tick);
  }

  function refresh() {
    if (disposed) return;
    if (query.matches) {
      measure();
      return;
    }
    cancelAnimationFrame(frame);
    frame = 0;
    pace.free();
    lit.length = 0;
    [iris, portrait, left, right, caption, cue, form, glow, air, piece, ...words].forEach((el) => {
      el.removeAttribute("style");
    });
  }

  const size = new ResizeObserver(refresh);
  size.observe(stage);
  size.observe(form);
  size.observe(root);
  query.addEventListener("change", refresh);
  window.addEventListener("scroll", wake, { passive: true });
  // The title sets where the star sits, so measure again once its font is in.
  document.fonts?.ready.then(refresh);

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    size.disconnect();
    pace.destroy();
    query.removeEventListener("change", refresh);
    window.removeEventListener("scroll", wake);
  };
}
