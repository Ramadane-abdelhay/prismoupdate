// The page itself always scrolls normally. Only the scenes are paced: they slow
// down as each new thing arrives, linger a moment, then pick up speed again.

/** Speed of a scene at a resting point: 1 is normal, 0 would be a full stop. */
const LINGER = 0.12;

/** Bends progress (0 to 1) so that it lingers around each of the `stops`. */
export function linger(p: number, stops: number[]) {
  if (p <= 0 || p >= 1) return p;
  let from = 0;
  let to = 1;
  for (const stop of stops) {
    if (stop <= p) from = Math.max(from, stop);
    else to = Math.min(to, stop);
  }
  const speed = (at: number) => (stops.includes(at) ? LINGER : 1);
  const t = (p - from) / (to - from);
  // A smooth curve from `from` to `to` with the chosen speed at both ends.
  const eased =
    (t ** 3 - 2 * t ** 2 + t) * speed(from) +
    (3 * t ** 2 - 2 * t ** 3) +
    (t ** 3 - t ** 2) * speed(to);
  return from + eased * (to - from);
}
