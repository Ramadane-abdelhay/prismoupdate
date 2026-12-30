import { clamp, mix, smooth } from "../../lib/ease";
import type { Scene } from "../../lib/scenes";

/**
 * Between the next project and the footer: the photo in the title turns into the star,
 * the star falls into the space in the logo, and from there it opens the footer.
 */
export function fallToFooter(
  root: HTMLElement,
  // The last screen of the page, what is in it, and the thing that turns into the star.
  [lastScreen, content, place] = [".c-show-stage", ".c-next", ".c-next .c-slot"],
): Scene {
  const stage = root.querySelector<HTMLElement>(lastScreen)!;
  const next = root.querySelector<HTMLElement>(content)!;
  const slot = root.querySelector<HTMLElement>(place)!;
  const photo = slot.firstElementChild as HTMLElement;
  const fall = root.querySelector<HTMLElement>(".c-fall")!;
  const star = fall.querySelector<HTMLElement>(".star-mask")!;
  const footer = document.querySelector<HTMLElement>(".f-root");
  const hole = footer?.querySelector<HTMLElement>(".f-slot");
  let a = { x: 0, y: 0 };
  let b = { x: 0, y: 0, size: 1 };
  let born = 1;
  let tall = false;

  return {
    section: root,
    parts: [photo, fall, star],
    // Starts when the page lets go, ends when the footer fills the screen.
    progress: (rect, screen) => 1 - rect.bottom / screen,
    measure() {
      const page = root.getBoundingClientRect();
      const box = stage.getBoundingClientRect();
      // Read the place in the title without the movement of the ending.
      const moved = slot.style.transform;
      slot.style.transform = "none";
      const from = slot.getBoundingClientRect();
      slot.style.transform = moved;
      a = {
        x: from.left + from.width / 2 - page.left,
        y: page.height - box.height + from.top + from.height / 2 - box.top,
      };
      born = Math.min(1, (Math.min(from.width, from.height) * 0.9) / star.offsetWidth);
      tall = innerWidth <= innerHeight;
      const view = hole?.closest(".f-stage")?.getBoundingClientRect();
      const place = hole?.getBoundingClientRect();
      if (view && place?.width) {
        b = {
          x: place.left + place.width / 2 - page.left,
          y: page.height + place.top + place.height / 2 - view.top,
          size: place.width / star.offsetWidth,
        };
      }
    },
    draw(progress) {
      // On a phone the star lands a little early and rides along in its place, and what
      // stands below it steps aside, so it can fall straight down.
      // A fast swipe may not leave it behind.
      const there = 1 - (footer?.getBoundingClientRect().top ?? innerHeight) / innerHeight;
      const p = tall ? clamp(Math.max(progress, there - 0.12) / 0.84) : progress;
      next.style.setProperty("--gone", tall ? smooth(0.02, 0.2, p).toFixed(3) : "0");
      const turn = smooth(0, 0.22, p);
      photo.style.transform = `rotate(${(turn * 160).toFixed(1)}deg) scale(${(1 - turn).toFixed(4)})`;
      const down = smooth(tall ? 0.18 : 0.12, 1, p);
      const aside = smooth(0.2, 0.9, p);
      const landed =
        p >= 0.9995 || (footer?.getBoundingClientRect().top ?? 1) < -0.04 * innerHeight;
      footer?.toggleAttribute("data-wait", !landed);
      fall.style.visibility = p > 0 && !(landed && footer) ? "visible" : "hidden";
      fall.style.transform = `translate3d(${mix(a.x, b.x, aside).toFixed(1)}px,${mix(a.y, b.y, down).toFixed(1)}px,0)`;
      // The light it leaves behind is longest in the middle of the fall.
      fall.style.setProperty("--trail", Math.sin(Math.PI * down).toFixed(3));
      star.style.transform = `translate(-50%,-50%) rotate(${(down * 360).toFixed(1)}deg) scale(${(smooth(0.05, 0.24, p) * mix(born, b.size, smooth(0.3, 0.95, p))).toFixed(4)})`;
    },
  };
}
