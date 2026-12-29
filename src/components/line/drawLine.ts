import { clamp, mix, smooth } from "../../lib/ease";
import { runScenes } from "../../lib/scenes";

type Point = { x: number; y: number };
type Piece = {
  /** One path, or the two halves of a drawing. */
  paths: SVGPathElement[];
  lengths: number[];
  /** From the units of the path to the pixels of the page. */
  place: (point: Point) => Point;
  from: number;
  to: number;
  /** Belongs to the last part, that stands still for a while. */
  still?: boolean;
  /** Shows the part of the photo that the line has already closed in. */
  fill?: (done: number) => void;
};

/** Where the pen is on the screen, from the top. */
const PEN = 0.64;
/** The part of the last stop in which the ring is drawn. After it, nothing moves. */
const RING = 0.55;

/** A path that leaves downwards, and arrives from above. */
function join(a: Point, b: Point, edge?: number) {
  const gap = b.y - a.y;
  if (edge === undefined) {
    return `M${a.x} 0 C${a.x} ${gap * 0.6} ${b.x} ${gap * 0.4} ${b.x} ${gap}`;
  }
  // Along the edge of the page, so it never runs through the text.
  const bend = Math.min(110, gap * 0.3);
  return (
    `M${a.x} 0 C${a.x} ${bend * 0.6} ${edge} ${bend * 0.3} ${edge} ${bend} ` +
    `L${edge} ${gap - bend} C${edge} ${gap - bend * 0.3} ${b.x} ${gap - bend * 0.6} ${b.x} ${gap}`
  );
}

/** Prepares the photo of a drawing to fill from the top, together with the line. */
function filling(drawing: HTMLElement, half: SVGPathElement, length: number) {
  const image = drawing.querySelector<HTMLElement>(".l-window img");
  if (!image) return undefined;
  const detail = drawing.querySelector<SVGPathElement>(".l-detail");
  const crease = detail?.getPointAtLength(0).y ?? 0;
  const box = drawing.getBoundingClientRect();
  const photo = image.getBoundingClientRect();
  const top = ((photo.top - box.top) / box.height) * 400;
  const tall = (photo.height / box.height) * 400;
  // Closed in is everything above the highest point the line still has to visit.
  const steps = 80;
  const closed = Array.from(
    { length: steps + 1 },
    (_, i) => half.getPointAtLength((length * i) / steps).y,
  );
  for (let i = steps - 1; i >= 0; i--) closed[i] = Math.min(closed[i], closed[i + 1]);

  return (done: number) => {
    const at = done * steps;
    const i = Math.min(steps - 1, Math.floor(at));
    const level = mix(closed[i], closed[i + 1], at - i);
    const hidden = done >= 1 ? 0 : 1 - clamp((level - top) / tall);
    image.style.clipPath = `inset(0 0 ${(hidden * 100).toFixed(2)}% 0)`;
    if (detail) detail.style.opacity = level >= crease ? "1" : "0";
  };
}

/**
 * One line runs down the page while you scroll, and becomes every drawing on its way.
 * At the end the star that draws it falls into the logo of the footer and opens it.
 */
export function drawLine(root: HTMLElement) {
  const all = <T extends Element = HTMLElement>(selector: string) =>
    Array.from(root.querySelectorAll(selector)) as unknown as T[];
  const start = root.querySelector<HTMLElement>(".l-start")!;
  const drawings = all(".l-drawing");
  const end = root.querySelector<HTMLElement>(".l-end")!;
  const still = end.querySelector<HTMLElement>(".l-still")!;
  const inStill = (el: Element) => still.contains(el);
  // One before each drawing, the ring included, and the last one into the footer.
  const loose = all<SVGSVGElement>(".l-join").filter((el) => !inStill(el));
  const joins = [
    ...loose.slice(0, -1),
    still.querySelector<SVGSVGElement>(".l-join")!,
    loose[loose.length - 1],
  ];
  const pens = all(".l-pen");
  const pagePens = pens.filter((el) => !inStill(el));
  const stillPens = pens.filter(inStill);
  const images = all<HTMLImageElement>(".l-window img");
  const footer = document.querySelector<HTMLElement>(".f-root");
  const slot = footer?.querySelector<HTMLElement>(".f-slot");
  const tail = joins[joins.length - 1].querySelector("path")!;
  let pieces: Piece[] = [];
  let screen = 1;
  let height = 1;
  /** Where the last part stops, where it lets go, and where the ring closes in it. */
  let hold = { from: 0, to: 1, ring: 0 };
  /** The place for the star in the footer: from the top of the footer, and its size. */
  let landing = { y: 0, scale: 1 };
  let early = 1;

  // Ready before the line gets there.
  images.forEach((image) => image.decode?.().catch(() => {}));

  const stop = runScenes(root, [
    {
      section: root,
      // Ends when the footer fills the screen.
      progress: (rect) => -rect.top / Math.max(1, rect.height),
      parts: [...pens, ...images, ...all(".l-join, .l-half, .l-detail")],
      measure() {
        const page = root.getBoundingClientRect();
        screen = innerHeight;
        height = page.height;
        const wide = page.width >= 900;
        const stop = end.getBoundingClientRect().top - page.top;
        const slid = still.getBoundingClientRect().top - page.top - stop;
        const release = stop + end.offsetHeight - still.offsetHeight;
        const boxes = drawings.map((drawing) => {
          const rect = drawing.querySelector("svg")!.getBoundingClientRect();
          const halves = Array.from(drawing.querySelectorAll<SVGPathElement>(".l-half"));
          const scale = rect.width / 400;
          const place = ({ x, y }: Point) => ({
            x: rect.left - page.left + x * scale,
            // Where it is before the last part starts to stand still.
            y: rect.top - page.top - (inStill(drawing) ? slid : 0) + y * scale,
          });
          const lengths = halves.map((half) => half.getTotalLength());
          return {
            halves,
            lengths,
            place,
            scale,
            top: place(halves[0].getPointAtLength(0)),
            bottom: place(halves[0].getPointAtLength(lengths[0])),
            fill: filling(drawing, halves[0], lengths[0]),
          };
        });
        const first = start.getBoundingClientRect();
        const begin = { x: first.left - page.left, y: first.top - page.top };
        const side = Math.max(9, (page.width - 1232) / 4);

        const stage = slot?.closest(".f-stage")?.getBoundingClientRect();
        const hole = slot?.getBoundingClientRect();
        const target = { x: page.width / 2, y: height + screen / 2 };
        if (stage && hole?.width) {
          landing = {
            y: hole.top - stage.top + hole.height / 2,
            scale: hole.width / pagePens[0].offsetWidth,
          };
          target.x = hole.left - page.left + hole.width / 2;
          target.y = height + landing.y;
        }

        const connect = (i: number, a: Point, b: Point, d: string) => {
          const path = joins[i].querySelector("path")!;
          path.setAttribute("d", d);
          path.style.strokeWidth = String(5 * boxes[Math.min(i, boxes.length - 2)].scale);
          const last = inStill(joins[i]);
          joins[i].style.top = `${a.y - (last ? stop : 0)}px`;
          joins[i].style.height = `${b.y - a.y}px`;
          joins[i].querySelector("linearGradient")!.setAttribute("y2", String(b.y - a.y));
          pieces.push({
            paths: [path],
            lengths: [path.getTotalLength()],
            place: ({ x, y }) => ({ x, y: y + a.y }),
            from: a.y,
            to: b.y,
            still: last,
          });
        };

        pieces = [];
        boxes.forEach((box, i) => {
          const a = i ? boxes[i - 1].bottom : begin;
          const b = box.top;
          const gap = b.y - a.y;
          // The first line underlines the title. Later ones swing across on a wide page.
          const last = i === boxes.length - 1;
          const edge = i % 2 ? side : page.width - side;
          connect(
            i,
            a,
            b,
            i === 0
              ? `M${a.x} 0 C${mix(a.x, page.width, 0.4)} ${-0.12 * gap} ${page.width * 0.98} ${-0.05 * gap} ${page.width * 0.9} ${gap * 0.3} S${b.x} ${gap * 0.55} ${b.x} ${gap}`
              : join(a, b, wide && !last ? undefined : edge),
          );
          pieces.push({
            paths: box.halves,
            lengths: box.lengths,
            place: box.place,
            from: b.y,
            to: box.bottom.y,
            fill: box.fill,
            still: i === boxes.length - 1,
          });
        });

        // Straight down into the logo. On a phone the words come from both sides later,
        // so there it lands a little early and rides along in its place.
        early = innerWidth > innerHeight ? 1 : 0.84;
        const closing = boxes[boxes.length - 1].bottom;
        hold = { from: stop, to: release, ring: closing.y };
        const a = { x: closing.x, y: closing.y + release - stop };
        connect(boxes.length, a, target, join(a, target));
        pieces.forEach(({ paths, lengths }) =>
          paths.forEach((path, k) => (path.style.strokeDasharray = `${lengths[k]} ${lengths[k]}`)),
        );
      },
      draw(p) {
        const scrolled = p * height;
        const fall = pieces[pieces.length - 1];
        // Down the page with the scroll, then around the ring, then still, then the fall.
        const wait = hold.to - hold.from;
        const close = clamp((scrolled - hold.from) / (wait * RING));
        const top = footer?.getBoundingClientRect().top ?? screen;
        // On a phone a fast swipe may not leave the star behind.
        const least = early < 1 ? 0.88 - top / screen : 0;
        const falling = clamp(Math.max((scrolled - hold.to) / (height - hold.to), least) / early);
        const pen = falling
          ? mix(fall.from, fall.to, falling)
          : Math.min(scrolled, hold.from) +
            mix(PEN * screen, Math.max(PEN * screen, hold.ring - hold.from + 1), close);
        let tips: Point[] = [];
        let turn = 0;
        let resting = false;
        pieces.forEach((piece) => {
          const done =
            piece === fall ? falling : clamp((pen - piece.from) / (piece.to - piece.from));
          piece.paths.forEach((path, k) => {
            path.style.strokeDashoffset = (piece.lengths[k] * (1 - done)).toFixed(1);
            path.style.visibility = done > 0 ? "visible" : "hidden";
          });
          piece.fill?.(done);
          if (done > 0 || !tips.length) {
            // Two stars around a drawing, one everywhere else. They stand straight when
            // they part and when they meet, so together they are one clean star.
            tips = (done < 1 ? piece.paths : piece.paths.slice(0, 1)).map((path, k) =>
              piece.place(path.getPointAtLength(piece.lengths[k] * done)),
            );
            turn = 360 * smooth(0.18, 0.8, done);
            resting = !!piece.still;
          }
        });

        // The star pulls the last piece of line in behind it.
        const length = fall.lengths[0];
        const gone = length * smooth(0.45, 1, falling);
        tail.style.strokeDashoffset = "0";
        tail.style.strokeDasharray = `0 ${gone.toFixed(1)} ${Math.max(0, length * falling - gone).toFixed(1)} ${length * 2}`;

        // Landed: from here the star belongs to the footer.
        const landed = falling >= 0.9995 || top < -0.04 * screen;
        footer?.toggleAttribute("data-wait", !landed);
        const size = mix(1, landing.scale, smooth(0.3, 0.95, falling));
        // In the last part the star is inside it, so both stand perfectly still together.
        [pagePens, stillPens].forEach((pair, own) =>
          pair.forEach((el, k) => {
            const here = resting === Boolean(own) && tips[k] && !(landed && footer);
            el.style.visibility = here ? "visible" : "hidden";
            if (!here) return;
            const y = tips[k].y - (own ? hold.from : 0);
            el.style.transform = `translate3d(${tips[k].x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%) rotate(${(k ? -turn : turn).toFixed(1)}deg) scale(${size.toFixed(3)})`;
          }),
        );
      },
    },
  ]);

  return () => {
    stop();
    footer?.removeAttribute("data-wait");
  };
}
