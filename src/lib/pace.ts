// How long a mouse wheel rests on each new thing, arriving included.
const REST = 750;

type Options = {
  live: () => boolean;
  wake: () => void;
  /** Further than this many screens to the next stop, a swipe scrolls freely. */
  reach?: number;
};

/** Makes the scroll rest on each new thing instead of flying past it. */
export function createPace(root: HTMLElement, { live, wake, reach = Infinity }: Options) {
  const coarse = matchMedia("(pointer: coarse)").matches;
  const html = document.documentElement;
  const marks = document.createElement("div");
  marks.setAttribute("aria-hidden", "true");
  root.append(marks);

  let stops: number[] = [];
  let goal: number | null = null;
  let glide = 0;
  let holdUntil = 0;
  let heading = 0;
  let finger = 0;

  const last = () => stops[stops.length - 1] ?? 0;
  const inMenu = (e: Event) => (e.target as Element).closest?.(".n-bar, .n-menu");

  function setStops(next: number[]) {
    stops = next.map(Math.round);
    if (!coarse) return;
    const offset = root.getBoundingClientRect().top + window.scrollY;
    marks.replaceChildren(
      ...stops.map((top) => {
        const mark = document.createElement("i");
        mark.className = "j-stop";
        mark.style.top = `${top - offset}px`;
        return mark;
      }),
    );
  }

  // Fingers: only the marks ahead of the swipe count, so it always moves on to
  // the next thing, never past it and never back. After the last one it is free.
  function lead(way: number) {
    const y = window.scrollY;
    heading = way;
    if (!way || !live() || (way > 0 && y >= last() - 8)) {
      html.removeAttribute("data-stops");
      return;
    }
    const isAhead = (stop: number) => (way > 0 ? stop > y + 8 : stop < y - 8);
    Array.from(marks.children).forEach((mark, i) => {
      (mark as HTMLElement).style.scrollSnapAlign = isAhead(stops[i]) ? "" : "none";
    });
    const gap = Math.min(...stops.filter(isAhead).map((stop) => Math.abs(stop - y)));
    const free = y > last() + 60 || gap > reach * innerHeight;
    html.dataset.stops = free ? "near" : "next";
  }
  function onTouchStart(e: TouchEvent) {
    lead(0);
    finger = e.touches[0].clientY;
  }
  function onTouchMove(e: TouchEvent) {
    if (!coarse || inMenu(e)) return;
    if (e.touches.length > 1) return lead(0);
    const y = e.touches[0].clientY;
    const way = Math.sign(finger - y);
    if (way !== heading) {
      if (Math.abs(finger - y) < (heading ? 24 : 6)) return;
      lead(way);
    }
    finger = y;
  }

  // Mouse wheels and trackpads: scroll freely, but never past the next thing,
  // and rest there for a moment.
  function onWheel(e: WheelEvent) {
    if (!live() || !stops.length || coarse || e.ctrlKey || e.defaultPrevented) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY || inMenu(e)) return;
    const from = goal ?? window.scrollY;
    const now = performance.now();
    if (e.deltaY > 0 ? from >= last() - 1 : from > last() + innerHeight) {
      goal = null;
      if (now < holdUntil) e.preventDefault();
      return;
    }
    e.preventDefault();
    if (now < holdUntil) return;
    const unit = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1;
    const next =
      e.deltaY > 0
        ? stops.find((stop) => stop > from + 2)!
        : Math.max(0, ...stops.filter((stop) => stop < from - 2));
    const to = from + e.deltaY * unit;
    const reached = e.deltaY > 0 ? to >= next : to <= next;
    if (goal === null) glide = window.scrollY;
    goal = reached ? next : to;
    if (reached) holdUntil = now + REST;
    wake();
  }

  /** Call every frame, before reading the scroll. True while it is still gliding. */
  function step(gap: number) {
    if (goal === null) return false;
    glide += (goal - glide) * (1 - Math.exp(-13 * Math.min(0.25, gap)));
    const there = Math.abs(goal - glide) < 0.6;
    window.scrollTo({ top: there ? goal : glide, behavior: "instant" });
    if (there) goal = null;
    return !there;
  }

  function release() {
    goal = null;
  }
  function free() {
    release();
    lead(0);
  }
  const rest = () => lead(0);

  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("touchstart", onTouchStart, { passive: true });
  window.addEventListener("touchmove", onTouchMove, { passive: true });
  document.addEventListener("scrollend", rest);
  window.addEventListener("pointerdown", release);
  window.addEventListener("keydown", release);

  return {
    setStops,
    step,
    free,
    /** The first stop at or after a position. */
    from: (top: number) => stops.find((stop) => stop >= top - 2) ?? top,
    destroy() {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("scrollend", rest);
      window.removeEventListener("pointerdown", release);
      window.removeEventListener("keydown", release);
      html.removeAttribute("data-stops");
      marks.remove();
    },
  };
}
