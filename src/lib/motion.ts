// One place decides whether the site moves: <html data-motion>. It is on unless
// the device asks for less motion. What the visitor chooses with the switch always wins.
const KEY = "prismo-motion";
const EVENT = "prismo-motion";
const REDUCED = "(prefers-reduced-motion: reduce)";

/** Runs in <head> before the first paint, so the right version shows at once. */
export const motionScript = `(function(d){var r=matchMedia("${REDUCED}").matches,c;try{c=localStorage.getItem("${KEY}")}catch(e){}d.toggleAttribute("data-reduced",r);d.toggleAttribute("data-motion",c?c==="on":!r)})(document.documentElement)`;

const moving = () => document.documentElement.hasAttribute("data-motion");

function apply(on: boolean) {
  document.documentElement.toggleAttribute("data-motion", on);
  window.dispatchEvent(new Event(EVENT));
}

/** The pages change length with the switch, so stay at the part that was being read. */
function keepPlace(change: () => void) {
  const middle = innerHeight / 2;
  const here = Array.from(document.querySelectorAll("main section, main header, footer"))
    .filter((el) => {
      const { top, bottom } = el.getBoundingClientRect();
      return top <= middle && bottom >= middle;
    })
    .pop();
  const before = here?.getBoundingClientRect();
  const atTop = scrollY < 80;
  change();
  if (atTop || !here || !before) return;
  const part = (middle - before.top) / before.height;
  requestAnimationFrame(() => {
    const { top, height } = here.getBoundingClientRect();
    scrollTo({ top: scrollY + top + height * part - middle, behavior: "instant" });
  });
}

export function setMotion(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Private mode: the choice lasts until the page is closed.
  }
  keepPlace(() => apply(on));
}

if (typeof window !== "undefined") {
  matchMedia(REDUCED).addEventListener("change", (e) => {
    document.documentElement.toggleAttribute("data-reduced", e.matches);
    let chosen: string | null = null;
    try {
      chosen = localStorage.getItem(KEY);
    } catch {
      // Nothing saved.
    }
    apply(chosen ? chosen === "on" : !e.matches);
  });
}

/** For React: is the site moving right now? */
export function watchMotion(run: () => void) {
  window.addEventListener(EVENT, run);
  return () => window.removeEventListener(EVENT, run);
}
export const isMoving = moving;

type Watch = {
  readonly matches: boolean;
  addEventListener(type: "change", run: () => void): void;
  removeEventListener(type: "change", run: () => void): void;
};

/** True while the site should stay still. Used like a media query. */
export function calmQuery(): Watch {
  return {
    get matches() {
      return !moving();
    },
    addEventListener: (_, run) => window.addEventListener(EVENT, run),
    removeEventListener: (_, run) => window.removeEventListener(EVENT, run),
  };
}

/** True while the scroll scenes run. Keep the height in step with journey.css and footer.css. */
export function liveQuery(): Watch {
  const tall = matchMedia("(min-height: 480px)");
  return {
    get matches() {
      return tall.matches && moving();
    },
    addEventListener(_, run) {
      tall.addEventListener("change", run);
      window.addEventListener(EVENT, run);
    },
    removeEventListener(_, run) {
      tall.removeEventListener("change", run);
      window.removeEventListener(EVENT, run);
    },
  };
}
