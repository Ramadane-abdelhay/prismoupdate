import { clamp, mix, smooth } from "../../lib/ease";
import { steadyScreen, type Scene } from "../../lib/scenes";
import { ending } from "./ending";
import { ENTER, GATHER, REVEAL, stayOf } from "./slides";

/** The first photo is already on its way before the stage stands still. */
const EARLY = 0.4;

/** The photos arrive one by one, each on top of the one before. A video holds everything still. */
export function showPhotos(root: HTMLElement): Scene {
  const one = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const section = one(".c-show");
  const stage = one(".c-show-stage");
  const end = ending(root);
  let from = 0;
  const cards = Array.from(root.querySelectorAll<HTMLElement>(".c-card")).map((el) => {
    const video = el.hasAttribute("data-video");
    const start = from;
    from += ENTER + stayOf(video, el.hasAttribute("data-joined"));
    return { el, video, start, end: from, pan: 0 };
  });
  const last = from;
  let width = 1;
  let height = 1;
  let total = 1;

  return {
    section,
    parts: [...end.parts, ...cards.map(({ el }) => el)],
    // In screens, counted from the length of the section, which never changes on its own.
    progress: (rect, screen) => (EARLY - rect.top / screen) / total,
    measure() {
      const box = stage.getBoundingClientRect();
      width = box.width;
      height = box.height;
      total = Math.max(1, (section.offsetHeight - height) / steadyScreen() + EARLY);
      cards.forEach((card) => {
        card.el.style.display = "";
        const over = card.el.firstElementChild!.clientWidth - width;
        card.pan = over > 0 ? over / 2 + 20 : 0;
      });
      end.measure();
    },
    draw(p) {
      const t = p * total - EARLY;
      const gather = clamp((t - last) / GATHER);
      const reveal = clamp((t - last - GATHER) / REVEAL);
      let still = false;

      cards.forEach(({ el, video, start, end: stop, pan }, i) => {
        const lastOne = i === cards.length - 1;
        // The first one comes from a little further away.
        const enter = clamp((t - start + (i ? 0 : EARLY)) / (i ? ENTER : ENTER + EARLY));
        const leave = lastOne ? 0 : clamp((t - stop) / ENTER);
        // The next two wait close by, so a video has time to load.
        const near = t > start - 1.6 && leave < 1 && gather < 1;
        el.style.display = near ? "" : "none";
        if (!near) return;
        el.style.visibility = enter > 0 ? "visible" : "hidden";
        if (video && enter === 1 && leave === 0 && !gather) still = true;

        const come = 1 - (1 - enter) ** 3;
        const go = smooth(0, 1, leave);
        const side = i % 2 ? 1 : -1;
        const deep = i % 3 === 2;
        const slide =
          pan *
          mix(1, -1, smooth(0.1, 0.95, (t - start - ENTER * 0.6) / (stop - start - ENTER * 0.6)));
        let x = slide;
        let y = height * (-0.16 * go);
        let turn = 0;
        let lean = 0;
        let size = 1 - 0.3 * go;
        let seen = 1 - smooth(0.3, 0.95, leave);
        if (deep) {
          // Out of the light.
          size *= mix(0.25, 1, come);
          turn = (1 - come) * 14 * side;
          seen *= smooth(0, 0.5, enter);
        } else {
          // From below, turning towards you.
          x += (1 - come) * width * 0.12 * side;
          y += (1 - come) * height * 0.95;
          turn = (1 - come) * 9 * side;
          lean = (1 - come) * -38;
        }
        if (lastOne && gather) {
          // The last photo turns into the star.
          const k = smooth(0, 0.75, gather);
          size *= mix(1, 0.02, k);
          turn += k * 200;
          seen = 1 - smooth(0.6, 0.78, gather);
        }
        el.style.opacity = seen.toFixed(3);
        el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) perspective(1400px) rotateX(${lean.toFixed(2)}deg) rotate(${turn.toFixed(2)}deg) scale(${size.toFixed(4)})`;
      });
      stage.toggleAttribute("data-still", still);

      end.draw(gather, reveal);
    },
  };
}
