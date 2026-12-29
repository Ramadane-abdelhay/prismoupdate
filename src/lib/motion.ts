// One place decides whether the site moves: <html data-motion>. It is on unless
// the device asks for less motion, and the visitor can still choose to turn it on.
const KEY = "prismo-motion";
const EVENT = "prismo-motion";
const REDUCED = "(prefers-reduced-motion: reduce)";

/** Runs in <head> before the first paint, so the right version shows at once. */
export const motionScript = `(function(d){var r=matchMedia("${REDUCED}").matches,on=!r;try{on=on||localStorage.getItem("${KEY}")==="on"}catch(e){}d.toggleAttribute("data-reduced",r);d.toggleAttribute("data-motion",on)})(document.documentElement)`;

const moving = () => document.documentElement.hasAttribute("data-motion");

function apply(reduced: boolean, chosen: boolean) {
  document.documentElement.toggleAttribute("data-reduced", reduced);
  document.documentElement.toggleAttribute("data-motion", !reduced || chosen);
  window.dispatchEvent(new Event(EVENT));
}

export function setMotion(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Private mode: the choice lasts until the page is closed.
  }
  apply(matchMedia(REDUCED).matches, on);
}

if (typeof window !== "undefined") {
  matchMedia(REDUCED).addEventListener("change", (e) => {
    let chosen = false;
    try {
      chosen = localStorage.getItem(KEY) === "on";
    } catch {
      // Nothing saved.
    }
    apply(e.matches, chosen);
  });
}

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
