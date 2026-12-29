import { clamp, mix, smooth } from "../../lib/ease";
import { runScenes } from "../../lib/scenes";

/** Distance between two projects, as a share of the distance to the screen. */
const GAP = 1.5;

/** Scrolling moves the viewer forward through a space full of projects. */
export function startFlight(root: HTMLElement) {
  const section = root.querySelector<HTMLElement>(".w-flight")!;
  const one = (selector: string) => section.querySelector<HTMLElement>(selector)!;
  const all = (selector: string) => Array.from(section.querySelectorAll<HTMLElement>(selector));
  const title = one(".w-title");
  const cue = one(".w-cue");
  const star = one(".w-star");
  const end = one(".w-end");
  const shade = one(".w-notes");
  const notes = all(".w-note");
  // at: stop where the card is right in front of the viewer. x, y: share of the screen.
  const cards = all(".w-card").map((el) => ({
    el,
    at: Number(el.dataset.at),
    x: Number(el.dataset.x),
    y: Number(el.dataset.y),
    logo: el.classList.contains("w-logo"),
  }));
  const last = notes.length + 1;
  let width = 1;
  let height = 1;
  let tall = false;

  // A gentle curve, so the flight is not a straight line.
  const drift = (at: number) => Math.sin(at * 1.1) * 0.05;

  return runScenes(root, [
    {
      section,
      rests: [...notes.map((_, i) => (i + 1) / last)],
      progress: (rect, screen) => -rect.top / Math.max(1, rect.height - screen),
      parts: [title, cue, star, end, shade, ...cards.map((card) => card.el)],
      measure() {
        width = section.clientWidth;
        height = innerHeight;
        tall = height > width;
      },
      draw(p) {
        const here = p * last;
        for (const { el, at, x, y, logo } of cards) {
          const ahead = at - here;
          const depth = ahead * GAP;
          const seen = depth > -0.72 && (!logo || ahead < 1.3);
          el.style.visibility = seen ? "visible" : "hidden";
          if (!seen) continue;
          const near = 1 / (1 + depth);
          let left = (x * (tall ? 0.6 : 1) + drift(at) - drift(here)) * width * near;
          let top = y * height * near;
          let scale = near;
          let light = ahead > 0 ? 1 : 1 - smooth(0.3, 0.68, -depth);
          if (logo) {
            light *= 1 - smooth(0.35, 1.1, ahead);
          } else {
            // Projects wait in a slowly turning circle, then leave it one by one.
            const far = smooth(0.1, 1, ahead);
            const angle = at * 2.4 + here * 0.22;
            const reach = 0.86 + 0.16 * Math.sin(at * 5);
            left = mix(left, Math.cos(angle) * reach * width * (tall ? 0.39 : 0.42), far);
            top = mix(top, (Math.sin(angle) * reach * 0.35 - 0.02) * height, far);
            scale = mix(near, 0.25 + 0.4 * near - 0.006 * ahead, far);
          }
          el.style.transform = `translate3d(${left.toFixed(1)}px,${top.toFixed(1)}px,0) scale(${scale.toFixed(4)})`;
          el.style.opacity = light.toFixed(3);
        }

        const gone = smooth(0.12, 0.42, here);
        title.style.opacity = (1 - gone).toFixed(3);
        title.style.visibility = gone < 1 ? "visible" : "hidden";
        title.style.transform = `scale(${(1 / (1 - Math.min(0.6, here) * GAP * 0.9)).toFixed(4)})`;
        cue.style.opacity = (1 - smooth(0, 0.15, here)).toFixed(3);

        shade.style.opacity = gone.toFixed(3);
        notes.forEach((note, i) => note.toggleAttribute("data-on", Math.abs(here - i - 1) < 0.42));

        const near = clamp((here - last + 5) / 5);
        star.style.transform = `scale(${(1 / (1 + (1 - near) * 5 * GAP)).toFixed(4)}) rotate(${((1 - near) * -140).toFixed(1)}deg)`;
        star.style.opacity = smooth(0, 0.3, near).toFixed(3);
        const told = smooth(last - 0.4, last - 0.1, here);
        end.style.opacity = told.toFixed(3);
        end.style.visibility = told > 0 ? "visible" : "hidden";
      },
    },
  ]);
}
