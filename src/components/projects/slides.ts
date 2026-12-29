import type { ProjectMedia } from "../../lib/projects";
import { projectSizes } from "../../lib/projectSizes";

/** The name of a file without its ending, such as "ALYA/1". */
export const keyOf = (media: ProjectMedia) =>
  media.src.replace("/images/", "").replace(/\.\w+$/, "");

export const sizeOf = (media: ProjectMedia) => projectSizes[keyOf(media)] ?? [1600, 1600];

/** Width divided by height. */
export function ratioOf(media: ProjectMedia) {
  const [width, height] = sizeOf(media);
  return width / height;
}

/** Photos that are one picture cut in two: the second goes on where the first one stops. */
const continues: Record<string, string> = {
  "Flexura-Yoga-Club/8": "Flexura-Yoga-Club/9",
  "Luxe-Verve/4": "Luxe-Verve/5",
};

/** One photo at a time, except for the two halves of one picture. */
export function slidesOf(media: ProjectMedia[]) {
  const slides: ProjectMedia[][] = [];
  media.forEach((item) => {
    const last = slides[slides.length - 1];
    if (last && continues[keyOf(last[last.length - 1])] === keyOf(item)) last.push(item);
    else slides.push([item]);
  });
  return slides;
}

/** How far to scroll, in screens: for a photo to come in, and for it to stay. */
export const ENTER = 0.45;
export const stayOf = (video: boolean, joined: boolean) => (video ? 0.9 : joined ? 0.55 : 0.17);
/** The last photo becomes the star, the next project comes out, and then all stands still. */
export const GATHER = 0.6;
export const REVEAL = 0.75;
export const HOLD = 0.27;

export function lengthOf(slides: ProjectMedia[][]) {
  const shown = slides.map((s) => ENTER + stayOf(s[0].type === "video", s.length > 1));
  return shown.reduce((sum, one) => sum + one, 0) + GATHER + REVEAL + HOLD;
}
