import { useEffect, useRef, useState } from "react";
import { starPoints } from "../lib/star";

// Long enough for the light to go around the star once, and never much longer.
const SHORTEST = 1350;
const LONGEST = 2400;
const OPENING = 850;

const colours = ["#6fd7ff", "#91f27c", "#ffe66b", "#ffb04d", "#ff7dbd", "#ab90ff"];

/** Everything except a star-shaped hole in the middle. */
function hole(radius: number, turn: number) {
  const star = starPoints(innerWidth / 2, innerHeight / 2, radius, turn);
  const px = (value: number) => `${value.toFixed(1)}px`;
  const points = [...star, star[0]].map(([x, y]) => `${px(x)} ${px(y)}`);
  return `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${points.join(", ")}, 0 0)`;
}

export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const timers: number[] = [];
    let left = false;
    // The light starts with the page, before this script runs.
    const wait = (until: number) => Math.max(0, until - performance.now());

    const leave = () => {
      if (left) return;
      left = true;
      setLeaving(true);
      if (document.documentElement.hasAttribute("data-motion")) {
        const full = Math.hypot(innerWidth, innerHeight) * 1.3;
        root.current?.animate([{ clipPath: hole(36, 0) }, { clipPath: hole(full, 0.6) }], {
          duration: OPENING,
          easing: "cubic-bezier(0.7, 0, 0.3, 1)",
          fill: "forwards",
        });
      }
      timers.push(window.setTimeout(() => setVisible(false), OPENING));
    };
    const loaded = () => timers.push(window.setTimeout(leave, wait(SHORTEST)));

    timers.push(window.setTimeout(leave, Math.max(200, wait(LONGEST))));
    if (document.readyState === "complete") loaded();
    else window.addEventListener("load", loaded, { once: true });

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener("load", loaded);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      ref={root}
      className={`preloader ${leaving ? "preloader-leaving" : ""}`}
      aria-hidden="true"
    >
      <span className="preloader-ray" />
      <div className="preloader-mark">
        <svg viewBox="0 0 128 128">
          <linearGradient id="preloader-colours" x1="0" y1="0" x2="1" y2="1">
            {colours.map((colour, i) => (
              <stop key={colour} offset={i / (colours.length - 1)} stopColor={colour} />
            ))}
          </linearGradient>
          <circle cx="64" cy="64" r="62" />
          <circle className="preloader-ring" cx="64" cy="64" r="62" pathLength="100" />
        </svg>
        <span className="star-mask preloader-symbol" />
      </div>
    </div>
  );
}
