// Every drawing lives in a box of 400 by 400. The line comes in at the top, splits
// around the shape and meets again at the bottom, so only the right half is written
// here and the left half is its mirror. Only absolute M, L, Q and C with "x y" pairs.

export type Shape = {
  half: string;
  /** Small lines that appear when the drawing is finished. */
  detail?: string;
  /** Where the photo shows. */
  window: string;
  /** Place of the photo in the box: x, y, width, height. */
  photo: [number, number, number, number];
};

/** The left half of a drawing. */
export const mirror = (half: string) =>
  half.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x: string, y: string) => `${400 - Number(x)} ${y}`);

const star =
  "M200 8 L235 108 L360 41 L297 161 L354 200 L297 239 L360 359 L235 292 L200 392 L165 292 L40 359 L103 239 L46 200 L103 161 L40 41 L165 108 Z";

export const shapes: Record<"star" | "frame" | "phone" | "laptop" | "bottle" | "door", Shape> = {
  star: {
    half: "M200 8 L235 108 L360 41 L297 161 L354 200 L297 239 L360 359 L235 292 L200 392",
    window: star,
    photo: [0, 0, 400, 400],
  },
  frame: {
    half: "M200 12 L345 106 L345 388 L200 388",
    detail: "M55 106 L345 106",
    window: "M55 106 L345 106 L345 388 L55 388 Z",
    photo: [55, 102, 290, 290],
  },
  phone: {
    half: "M200 6 L262 6 Q294 6 294 38 L294 362 Q294 394 262 394 L200 394",
    window:
      "M138 16 L262 16 Q284 16 284 38 L284 362 Q284 384 262 384 L138 384 Q116 384 116 362 L116 38 Q116 16 138 16 Z",
    photo: [116, 16, 168, 369],
  },
  laptop: {
    half: "M200 82 L340 82 Q352 82 352 94 L352 264 L392 304 Q396 318 382 318 L200 318",
    detail: "M48 264 L352 264",
    window: "M60 94 L340 94 L340 250 L60 250 Z",
    photo: [60, 94, 280, 156],
  },
  bottle: {
    half: "M200 8 L234 8 Q242 8 242 16 L242 76 L226 76 L226 102 Q300 110 318 160 Q334 210 326 300 Q320 392 262 392 L200 392",
    detail: "M158 76 L242 76",
    window:
      "M174 102 L226 102 Q300 110 318 160 Q334 210 326 300 Q320 392 262 392 L138 392 Q80 392 74 300 Q66 210 82 160 Q100 110 174 102 Z",
    photo: [64, 102, 272, 290],
  },
  door: {
    half: "M200 10 C280 10 332 70 332 146 L332 390 L200 390",
    window: "M200 10 C280 10 332 70 332 146 L332 390 L68 390 L68 146 C68 70 120 10 200 10 Z",
    photo: [68, 8, 264, 382],
  },
};

/** The ring around the last button, in a box of 400 by 120. */
export const ring = "M200 6 C330 6 394 30 394 60 C394 92 330 114 200 114";
