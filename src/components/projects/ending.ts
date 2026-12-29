import { mix, smooth } from "../../lib/ease";

/** The light is pulled into the star, and the next project comes out of it. */
export function ending(root: HTMLElement) {
  const one = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const stage = one(".c-show-stage");
  const [fog, nextFog] = Array.from(root.querySelectorAll<HTMLElement>(".c-fog > div"));
  const star = one(".c-last-star");
  const next = one(".c-next");
  const [slot, first, rest, label, go] = [
    ".c-slot",
    ".c-first",
    ".c-rest",
    ".c-next-label",
    ".c-next-go",
  ].map((selector) => next.querySelector<HTMLElement>(selector)!);
  let width = 1;
  let height = 1;
  let place = { x: 0, y: 0 };

  return {
    parts: [fog, nextFog, star, next, slot, first, rest, label, go],
    measure() {
      const box = stage.getBoundingClientRect();
      width = box.width;
      height = box.height;
      slot.style.transform = "none";
      const hole = slot.getBoundingClientRect();
      place = {
        x: hole.left + hole.width / 2 - box.left - width / 2,
        y: hole.top + hole.height / 2 - box.top - height / 2,
      };
    },
    /** Both go from 0 to 1, one after the other. */
    draw(gather: number, reveal: number) {
      // The light is pulled into the star, and leaves it in the colours of the next project.
      const pull = smooth(0.1, 0.95, gather);
      fog.style.transform = `scale(${mix(1, 0.2, pull).toFixed(4)})`;
      fog.style.opacity = (1 - smooth(0.7, 1, gather)).toFixed(3);
      const shine = smooth(0, 0.7, reveal);
      fog.style.visibility = gather < 1 ? "visible" : "hidden";
      nextFog.style.visibility = gather > 0.7 ? "visible" : "hidden";
      nextFog.style.transform = `scale(${mix(0.2, 1, shine).toFixed(4)})`;
      nextFog.style.opacity = (smooth(0.75, 1, gather) * 0.9).toFixed(3);

      const born = smooth(0.4, 0.95, gather);
      const open = smooth(0.1, 0.8, reveal);
      star.style.visibility = born > 0 && open < 1 ? "visible" : "hidden";
      star.style.transform = `translate(-50%,-50%) translate3d(${(place.x * open).toFixed(1)}px,${(place.y * open).toFixed(1)}px,0) rotate(${(gather * 180 + reveal * 270).toFixed(1)}deg) scale(${(born * (1 + 0.35 * smooth(0, 0.3, reveal)) * (1 - smooth(0.45, 1, open))).toFixed(3)})`;

      next.style.visibility = reveal > 0 ? "visible" : "hidden";
      const photo = smooth(0.25, 1, open);
      slot.style.transform = `translate3d(${(-place.x * (1 - open)).toFixed(1)}px,${(-place.y * (1 - open)).toFixed(1)}px,0) rotate(${((1 - photo) * -120).toFixed(1)}deg) scale(${photo.toFixed(4)})`;
      const away = 1 - smooth(0.25, 0.95, reveal);
      const [dx, dy] = height > width ? [0, height * 0.7] : [width * 0.9, 0];
      first.style.transform = `translate3d(${(-dx * away).toFixed(1)}px,${(-dy * away).toFixed(1)}px,0)`;
      rest.style.transform = `translate3d(${(dx * away).toFixed(1)}px,${(dy * away).toFixed(1)}px,0)`;
      label.style.opacity = go.style.opacity = smooth(0.75, 1, reveal).toFixed(3);
    },
  };
}
