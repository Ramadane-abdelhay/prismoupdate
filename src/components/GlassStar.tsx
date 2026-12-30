import { calmQuery } from "../lib/motion";
import { useEffect, useRef } from "react";
import { loadStarPath } from "../lib/star";

type Fill = [number, number, number, number];

/** The glass star from the home page. Each `true` lights one colour inside it. */
export function GlassStar({
  colors,
  burst,
  push,
}: {
  colors: boolean[];
  burst: boolean;
  /** Turns it from outside: what is added here is used up as speed. */
  push?: { current: number };
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const input = useRef({ colors, burst, wake: () => {} });

  useEffect(() => {
    input.current.colors = colors;
    input.current.burst = burst;
    input.current.wake();
  });

  useEffect(() => {
    const el = canvas.current!;
    const live = input.current;
    const box = el.parentElement!;
    const calm = calmQuery();
    const fill: Fill = [0, 0, 0, 0];
    let stage: ReturnType<typeof import("./journey/stage").createStage> = null;
    let frame = 0;
    let last = 0;
    let time = 0;
    let visible = false;
    let disposed = false;
    let spin = 0;
    let speed = 0;
    let lit = live.colors.filter(Boolean).length;
    let bursting = false;
    let tiltX = 0;
    let tiltY = 0;
    let aimX = 0;
    let aimY = 0;
    // Measured only when they change: asking on every frame is slow on an old phone.
    let canvasSize = 0;
    let boxSize = 0;
    let slow = 0;
    let light = false;
    let skip = false;

    function draw(now: number) {
      frame = 0;
      if (!stage || disposed) return;
      const still = calm.matches;
      // A device that cannot keep up gets a smaller star picture, drawn every other frame.
      if (!light && last) {
        const late = now - last;
        slow = late > 26 && late < 400 ? slow + 1 : Math.max(0, slow - 0.5);
        if (slow > 20) {
          light = true;
          stage.resize(0.6);
          // The page leaves out its slow colour fades too.
          document.documentElement.dataset.slow = "";
        }
      }
      if (light && !still && (skip = !skip)) return wake();
      const gap = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += gap;

      // Every new answer gives the star a push, and sending gives it a big one.
      const count = live.colors.filter(Boolean).length;
      if (count > lit) speed += 5;
      lit = count;
      if (live.burst && !bursting) speed += 16;
      if (push?.current) {
        speed = Math.max(speed, Math.min(6.5, speed + push.current));
        push.current = 0;
      }
      bursting = live.burst;

      speed *= Math.exp(-1.9 * gap);
      spin += speed * gap;
      // Once the push fades, settle facing the visitor.
      const home = Math.round(spin / (Math.PI * 2)) * Math.PI * 2;
      if (speed < (push ? 3 : 1.5))
        spin += (home - spin) * (1 - Math.exp((push ? -6 : -2.5) * gap));

      const ease = still ? 1 : 1 - Math.exp(-4 * gap);
      fill.forEach((value, i) => {
        fill[i] = value + (Number(live.colors[i] ?? false) - value) * ease;
      });
      tiltX += (aimX - tiltX) * ease;
      tiltY += (aimY - tiltY) * ease;

      const size = canvasSize;
      stage.render({
        time,
        light: Number(document.documentElement.classList.contains("light")),
        star: {
          x: size / 2,
          y: size / 2,
          size: boxSize * 1.08,
          alpha: 1,
          angle: still
            ? [0.12, -0.3, 0]
            : [
                0.12 + Math.sin(time * 0.7) * 0.1 + tiltY * 0.35,
                -0.2 + Math.sin(time * 0.5) * 0.28 + tiltX * 0.5 + spin,
                Math.sin(time * 0.35) * 0.08,
              ],
          fill,
        },
        tunnel: null,
        particles: null,
      });
      if (!still) wake();
    }

    function measure() {
      canvasSize = el.clientWidth;
      boxSize = box.clientWidth;
    }

    function wake() {
      if (!frame && stage && visible && !disposed) frame = requestAnimationFrame(draw);
    }
    live.wake = wake;

    function onMove(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      const rect = box.getBoundingClientRect();
      aimX = Math.max(-1, Math.min(1, (event.clientX - rect.left - rect.width / 2) / 600));
      aimY = Math.max(-1, Math.min(1, (event.clientY - rect.top - rect.height / 2) / 400));
    }
    // Without WebGL the flat star underneath simply stays.
    const onLost = () => {
      stage = null;
      delete box.dataset.ready;
    };

    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    const size = new ResizeObserver(() => {
      measure();
      stage?.resize(light ? 0.6 : 1);
      wake();
    });
    const theme = new MutationObserver(wake);
    calm.addEventListener("change", wake);
    window.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("webglcontextlost", onLost);

    Promise.all([import("./journey/stage"), loadStarPath()])
      .then(([{ createStage }, path]) => {
        if (disposed || !path) return;
        stage = createStage(el, path, innerWidth < 768, true);
        if (!stage) return;
        measure();
        stage.resize(1);
        box.dataset.ready = "";
        watcher.observe(box);
        size.observe(el);
        theme.observe(document.documentElement, { attributeFilter: ["class"] });
      })
      .catch(onLost);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      live.wake = () => {};
      delete box.dataset.ready;
      watcher.disconnect();
      size.disconnect();
      theme.disconnect();
      calm.removeEventListener("change", wake);
      window.removeEventListener("pointermove", onMove);
      el.removeEventListener("webglcontextlost", onLost);
    };
  }, [push]);

  return (
    <div className="s-glass">
      <div className="s-star">
        {colors.map((on, i) => (
          <span key={i} data-on={on || undefined} />
        ))}
      </div>
      <canvas ref={canvas} />
    </div>
  );
}
