import { setMotion } from "../lib/motion";

/** Turns the animations on or off (see motion.css). */
export function MotionButton({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      className={`m-button ${className}`}
      onClick={() => setMotion(!document.documentElement.hasAttribute("data-motion"))}
    >
      <span className="star-mask" aria-hidden="true" />
      <span className="m-play">Play animations</span>
      <span className="m-stop">Turn off animations</span>
    </button>
  );
}
