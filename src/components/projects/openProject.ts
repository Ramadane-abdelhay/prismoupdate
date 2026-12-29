import { clamp, mix, smooth } from "../../lib/ease";
import { runScenes } from "../../lib/scenes";
import { fallToFooter } from "./fallToFooter";
import { showPhotos } from "./showPhotos";

/**
 * The scroll story of a project page. The photo in the title grows while the words part.
 * Then a ray of light meets the star and leaves it as fog in the colours of the project.
 */
export function openProject(root: HTMLElement) {
  const one = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const [stage, slot, photo, flood, first, rest] = [
    ".c-stage",
    ".c-slot",
    ".c-photo",
    ".c-flood",
    ".c-first",
    ".c-rest",
  ].map(one);
  const [ray, star, beam] = [".c-ray", ".c-prism .c-star", ".c-beam"].map(one);
  let start = { x: 0, y: 0, scale: 1 };
  let width = 1;
  let height = 1;

  // Once the page is open, fetch all the photos in their order, so none of them comes late.
  let closed = false;
  const fetchAll = async () => {
    for (const image of root.querySelectorAll<HTMLImageElement>(".c-show img")) {
      if (closed) return;
      image.loading = "eager";
      await image.decode().catch(() => {});
    }
    root.querySelectorAll("video").forEach((video) => (new Image().src = video.poster));
  };
  const hero = photo.querySelector("img");
  if (!hero || hero.complete) void fetchAll();
  else hero.addEventListener("load", () => void fetchAll(), { once: true });

  const stop = runScenes(root, [
    {
      section: one(".c-open"),
      parts: [photo, flood, first, rest],
      progress: (rect, screen) => -rect.top / Math.max(1, rect.height - screen),
      measure() {
        [photo, first, rest].forEach((el) => (el.style.transform = "none"));
        const box = stage.getBoundingClientRect();
        const from = slot.getBoundingClientRect();
        const to = photo.getBoundingClientRect();
        width = box.width;
        height = box.height;
        start = {
          x: from.left + from.width / 2 - to.left - to.width / 2,
          y: from.top + from.height / 2 - to.top - to.height / 2,
          scale: from.width / to.width,
        };
      },
      draw(p) {
        const open = smooth(0.02, 0.72, p);
        const left = 1 - open;
        photo.style.transform = `translate3d(${(start.x * left).toFixed(1)}px,${(start.y * left).toFixed(1)}px,0) scale(${mix(start.scale, 1, open).toFixed(4)})`;
        flood.style.opacity = smooth(0.1, 0.6, p).toFixed(3);
        // The words leave to the sides, or up and down on a phone.
        const away = smooth(0, 0.75, p);
        const [x, y] = height > width ? [0, height * 0.75] : [width * 0.9, 0];
        first.style.transform = `translate3d(${(-x * away).toFixed(1)}px,${(-y * away).toFixed(1)}px,0)`;
        rest.style.transform = `translate3d(${(x * away).toFixed(1)}px,${(y * away).toFixed(1)}px,0)`;
      },
    },
    {
      section: one(".c-prism"),
      parts: [ray, star, beam],
      progress: (rect, screen) => (screen * 0.9 - rect.top) / Math.max(1, rect.height),
      draw(p) {
        ray.style.transform = `scaleY(${smooth(0, 0.36, p).toFixed(4)})`;
        const lit = smooth(0.26, 0.46, p);
        star.style.transform = `translate(-50%,-50%) rotate(${(p * 270).toFixed(1)}deg) scale(${mix(0.45, 1, lit).toFixed(3)})`;
        // The light spreads out of the star.
        const spread = smooth(0.36, 0.95, p);
        beam.style.transform = `translateX(-50%) scale(${mix(0.12, 1, spread).toFixed(4)})`;
        beam.style.opacity = smooth(0.36, 0.55, p).toFixed(3);
      },
    },
    showPhotos(root),
    fallToFooter(root),
  ]);

  return () => {
    closed = true;
    document.querySelector(".f-root")?.removeAttribute("data-wait");
    stop();
  };
}
