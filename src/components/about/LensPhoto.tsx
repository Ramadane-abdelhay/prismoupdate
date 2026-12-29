import { useEffect, useRef, useState, type PointerEvent } from "react";
import { calmQuery } from "../../lib/motion";
import { starPolygon } from "../../lib/star";

export type LensView = { name: string; image: string; alt: string };

/** A grey photo with a star-shaped glass on it. Colour only exists inside the glass. */
export function LensPhoto({ views }: { views: LensView[] }) {
  const [at, setAt] = useState(0);
  const [all, setAll] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const color = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const ring = useRef<SVGSVGElement>(null);
  const live = useRef({ all: false, hold: 0, x: 0.5, y: 0.5, wake: () => {} });
  const view = views[at];

  useEffect(() => {
    live.current.all = all;
    live.current.wake();
  }, [all]);

  useEffect(() => {
    const box = frame.current!;
    const state = live.current;
    const calm = calmQuery();
    let raf = 0;
    let last = 0;
    let time = 0;
    let visible = false;
    let width = 1;
    let height = 1;
    let x = 0.5;
    let y = 0.5;
    let open = 0;
    let turn = 0;

    function draw(now: number) {
      raf = 0;
      const gap = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += gap;
      const still = calm.matches;
      // Left alone, the glass wanders so people see what it does.
      if (!still && now > state.hold) {
        state.x = 0.5 + Math.sin(time * 0.55) * 0.3;
        state.y = 0.5 + Math.sin(time * 0.83 + 1) * 0.22;
      }
      const follow = still ? 1 : 1 - Math.exp(-(now > state.hold ? 2.5 : 14) * gap);
      const before = x;
      x += (state.x - x) * follow;
      y += (state.y - y) * follow;
      turn += ((x - before) * 6 - turn * 0.6) * (still ? 0 : Math.min(1, gap * 6));
      open += (Number(state.all) - open) * (still ? 1 : 1 - Math.exp(-4.5 * gap));

      const px = x * width;
      const py = y * height;
      const small = Math.min(width * 0.27, height * 0.33, 230);
      const radius = small * Math.pow((Math.hypot(width, height) * 2.4) / small, open);
      const angle = turn + open * 0.8 + (still ? 0 : Math.sin(time * 0.4) * 0.08);
      color.current!.style.clipPath = starPolygon(px, py, radius, angle);
      // The glass magnifies a little around its middle.
      photo.current!.style.transformOrigin = `${px.toFixed(1)}px ${py.toFixed(1)}px`;
      photo.current!.style.transform = `scale(${(1 + 0.09 * (1 - open)).toFixed(3)})`;
      ring.current!.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) rotate(${angle.toFixed(3)}rad) scale(${(radius / 100).toFixed(3)})`;
      ring.current!.style.opacity = Math.max(0, 1 - open * 1.6).toFixed(2);
      if (!still) wake();
    }
    function wake() {
      if (!raf && visible) raf = requestAnimationFrame(draw);
    }
    state.wake = wake;

    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    const size = new ResizeObserver(() => {
      width = box.clientWidth;
      height = box.clientHeight;
      wake();
    });
    watcher.observe(box);
    size.observe(box);
    return () => {
      cancelAnimationFrame(raf);
      watcher.disconnect();
      size.disconnect();
      state.wake = () => {};
    };
  }, []);

  function move(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const state = live.current;
    state.x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    state.y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    state.hold = performance.now() + 2600;
    state.wake();
  }

  const source = {
    src: `/images/story/lens-${view.image}.webp`,
    srcSet: `/images/story/lens-${view.image}-s.webp 720w, /images/story/lens-${view.image}.webp 1300w`,
    sizes: "(min-width: 1280px) 1232px, 100vw",
  };

  return (
    <div>
      <div ref={frame} className="a-lens" onPointerMove={move} onPointerDown={move}>
        <img {...source} alt={view.alt} loading="lazy" draggable={false} className="a-grey" />
        <div ref={color} className="a-color" aria-hidden="true">
          <img ref={photo} {...source} alt="" loading="lazy" draggable={false} />
        </div>
        <svg ref={ring} className="a-ring" viewBox="-110 -110 220 220" aria-hidden="true">
          <defs>
            <linearGradient id="a-rim" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#fff" />
              <stop offset=".35" stopColor="#6fd7ff" />
              <stop offset=".5" stopColor="#fff" />
              <stop offset=".72" stopColor="#ff7dbd" />
              <stop offset="1" stopColor="#ffe66b" />
            </linearGradient>
          </defs>
          <polygon points={RING} stroke="url(#a-rim)" />
        </svg>
      </div>
      <div className="a-lens-bar">
        <div role="group" aria-label="Choose a photo">
          {views.map((item, i) => (
            <button key={item.image} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
              {item.name}
            </button>
          ))}
        </div>
        <button type="button" className="a-all" aria-pressed={all} onClick={() => setAll(!all)}>
          <span className="star-mask" aria-hidden="true" />
          {all ? "Back to the lens" : "See it all as Prismo"}
        </button>
      </div>
    </div>
  );
}

const RING = starPolygon(0, 0, 100)
  .slice(8, -1)
  .split(",")
  .map((pair) => pair.trim().split(" ").map(parseFloat).join(","))
  .join(" ");
