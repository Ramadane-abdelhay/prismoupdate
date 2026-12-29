import { mix, smooth } from "../../lib/ease";
import { runScenes } from "../../lib/scenes";

/** Width of the beams in degrees: all alike, or one open and the others narrow. */
const EVEN = 15;
const EVEN_TALL = 13;
const OPEN = 58;
const NARROW = 6;

/** Stops of the scroll: 0 one light, 1 six beams, 2 to 7 the services, 8 all together. */
export const stopOf = (service: number) => service + 2;
export const LAST = 8;

export function startPrism(root: HTMLElement) {
  const section = root.querySelector<HTMLElement>(".p-prism")!;
  const one = (selector: string) => section.querySelector<HTMLElement>(selector)!;
  const all = (selector: string) => Array.from(section.querySelectorAll<HTMLElement>(selector));
  const stage = one(".p-stage");
  const star = one(".p-star");
  const beams = all(".p-beam");
  const photos = all(".p-photo");
  const labels = all(".p-label");
  const words = all(".p-words");
  let width = 1;
  let height = 1;
  let tall = false;
  let center = { x: 0, y: 0 };

  return runScenes(root, [
    {
      section,
      rests: words.slice(1, -1).map((_, i) => (i + 1) / LAST),
      progress: (rect, screen) => -rect.top / Math.max(1, rect.height - screen),
      parts: [star, ...beams, ...photos, ...labels],
      measure() {
        width = stage.clientWidth;
        height = stage.clientHeight;
        tall = height > width;
        // The place of the star, without its own turning.
        center = {
          x: star.offsetLeft + star.offsetWidth / 2,
          y: star.offsetTop + star.offsetHeight / 2,
        };
      },
      draw(p) {
        const here = p * LAST;
        const spread = smooth(0.12, 0.85, here);
        const open = beams.map((_, i) => 1 - smooth(0.2, 0.8, Math.abs(here - stopOf(i))));
        const some = Math.min(
          1,
          open.reduce((sum, v) => sum + v, 0),
        );
        const sizes = open.map(
          (v) => spread * mix(tall ? EVEN_TALL : EVEN, mix(NARROW, OPEN, v), Math.max(some, v)),
        );
        const total = sizes.reduce((sum, v) => sum + v, 0);

        // The fan turns so that the open beam always points straight ahead.
        let edge = 0;
        const middles = sizes.map((size) => (edge += size) - size / 2);
        const weight = open.reduce((sum, v) => sum + v, 0);
        const aim = weight ? middles.reduce((sum, m, i) => sum + m * open[i], 0) / weight : 0;
        const start = -mix(total / 2, aim, some) + (tall ? 90 : 0);

        const reach = Math.hypot(width, height) * 2.2;
        const point = (angle: number) => {
          const a = (angle * Math.PI) / 180;
          return `${(center.x + Math.cos(a) * reach).toFixed(1)}px ${(center.y + Math.sin(a) * reach).toFixed(1)}px`;
        };
        beams.forEach((beam, i) => {
          const middle = start + middles[i];
          const half = sizes[i] / 2;
          beam.style.visibility = half > 0.02 ? "visible" : "hidden";
          beam.style.clipPath = `polygon(${center.x}px ${center.y}px, ${point(middle - half)}, ${point(middle + half + 0.05)})`;
          photos[i].style.opacity = smooth(0.25, 0.9, open[i]).toFixed(3);
          photos[i].style.transform = `scale(${mix(1.18, 1, open[i]).toFixed(4)})`;
          labels[i].style.opacity = (smooth(0.75, 1, spread) * (1 - smooth(0, 0.35, some))).toFixed(
            3,
          );
          labels[i].style.visibility = some < 0.35 && spread > 0.75 ? "visible" : "hidden";
          labels[i].style.transform =
            `translate(${center.x}px,${center.y}px) rotate(${middle.toFixed(2)}deg) translate(${(tall ? Math.min(height * 0.24, width * (height > 740 ? 0.4 : 0.3)) : width * 0.17).toFixed(0)}px,-50%)`;
        });
        star.style.transform = `rotate(${(here * 45).toFixed(1)}deg)`;
        words.forEach((el, i) => el.toggleAttribute("data-on", Math.round(here) === i));
      },
    },
  ]);
}
