import { clamp, mix, smooth } from "../../lib/ease";
import { runScenes, type Scene } from "../../lib/scenes";
import { starPolygon } from "../../lib/star";

/** Drives the scroll story of the About page. */
export function startAboutScroll(root: HTMLElement) {
  const one = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const all = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector));

  return runScenes(root, [
    portrait(one, one(".a-eye")),
    words(one(".a-speech"), all(".a-speech span")),
    look(one, one(".a-look")),
    still(one, one(".a-still"), all(".a-ghost"), all(".a-marks li")),
    sides(one(".a-sides"), all(".a-side")),
  ]);
}

type One = (selector: string) => HTMLElement;

/** The star between "Who is" and "Prismo?" opens onto the portrait. */
function portrait(one: One, section: HTMLElement): Scene {
  const stage = one(".a-eye-stage");
  const slot = one(".a-slot");
  const left = one(".a-who");
  const right = one(".a-prismo");
  const iris = one(".a-iris");
  const photo = one(".a-portrait");
  const caption = one(".a-caption");
  const cue = one(".a-cue");
  let width = 1;
  let height = 1;
  let stacked = false;
  let start = { x: 0, y: 0, r: 1 };

  return {
    section,
    rests: [0.92],
    parts: [iris, photo, left, right, caption, cue],
    progress: (rect, screen) => -rect.top / Math.max(1, rect.height - screen),
    measure() {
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
    },
    draw(p) {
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
      photo.style.transform = `translate3d(${((x - width / 2) * free).toFixed(1)}px,${((y - height * 0.44) * free).toFixed(1)}px,0) scale(${size.toFixed(4)})`;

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
    },
  };
}

/** The words light up as they are read. */
function words(section: HTMLElement, spans: HTMLElement[]): Scene {
  const lit: number[] = [];
  return {
    section,
    parts: spans,
    progress: (rect, screen) => (screen * 0.86 - rect.top) / (rect.height + screen * 0.28),
    measure() {
      lit.length = 0;
    },
    draw(p) {
      const head = p * (spans.length + 5);
      spans.forEach((span, i) => {
        const value = Math.round((0.2 + 0.8 * clamp((head - i) / 5)) * 50) / 50;
        if (lit[i] === value) return;
        lit[i] = value;
        span.style.opacity = String(value);
      });
    },
  };
}

/** Through the eye in the fabric, and along the photos behind it. */
function look(one: One, section: HTMLElement): Scene {
  const gaze = one(".a-gaze");
  const track = one(".a-track");
  let from = 0;
  let to = 0;
  return {
    section,
    rests: [0.05],
    parts: [gaze, track],
    measure() {
      from = innerWidth * 1.02;
      to = innerWidth - track.scrollWidth;
    },
    draw(p) {
      const into = clamp((p - 0.06) / 0.3);
      gaze.style.transform = `scale(${Math.exp(into * into * 1.75).toFixed(4)})`;
      const gone = smooth(0.3, 0.4, p);
      gaze.style.opacity = (1 - gone).toFixed(3);
      gaze.style.visibility = gone >= 1 ? "hidden" : "visible";
      const walk = clamp((p - 0.18) / 0.8);
      track.style.transform = `translate3d(${mix(from, to, walk).toFixed(1)}px,0,0)`;
    },
  };
}

/** A movement comes to rest in one photo; then the logos cover it. */
function still(one: One, section: HTMLElement, ghosts: HTMLElement[], marks: HTMLElement[]): Scene {
  const pause = one(".a-pause");
  const shape = one(".a-shape");
  return {
    section,
    rests: [0.32, 0.95],
    parts: [...ghosts, ...marks, pause, shape],
    // It already moves while it slides into view.
    progress: (rect, screen) => (screen * 0.9 - rect.top) / (rect.height - screen * 1.1),
    draw(p) {
      const rest = 1 - Math.pow(1 - clamp(p / 0.3), 2.2);
      ghosts.forEach((ghost, i) => {
        const away = (1 - rest) * innerWidth * [0.05, -0.06, -0.17, -0.28][i];
        const tilt = (1 - rest) * [2, -3, -8, -13][i];
        ghost.style.transform = `translate3d(${away.toFixed(1)}px,0,0) rotate(${tilt.toFixed(2)}deg) scale(${(1 + 0.42 * (1 - rest)).toFixed(4)})`;
        if (i) ghost.style.visibility = rest >= 1 ? "hidden" : "visible";
      });
      const told = smooth(0.2, 0.29, p);
      pause.style.opacity = told.toFixed(3);
      pause.style.transform = `translate3d(0,${((1 - told) * 40).toFixed(1)}px,0)`;
      marks.forEach((mark, i) => {
        const up = 1 - Math.pow(1 - clamp((p - 0.42 - i * 0.045) / 0.13), 3);
        mark.style.transform = `translate3d(0,${((1 - up) * 101).toFixed(2)}%,0)`;
        mark.style.visibility = up > 0 ? "visible" : "hidden";
      });
      const named = 1 - Math.pow(1 - clamp((p - 0.74) / 0.12), 3);
      shape.style.transform = `translate3d(0,${((1 - named) * 101).toFixed(2)}%,0)`;
    },
  };
}

/** The two halves of one person meet in the middle. */
function sides(section: HTMLElement, halves: HTMLElement[]): Scene {
  return {
    section,
    parts: halves,
    progress: (rect, screen) => (screen - rect.top) / (screen * 0.85),
    draw(p) {
      const apart = (1 - smooth(0.1, 1, p)) * 60;
      halves[0].style.transform = `translate3d(${(-apart).toFixed(2)}%,0,0)`;
      halves[1].style.transform = `translate3d(${apart.toFixed(2)}%,0,0)`;
    },
  };
}
