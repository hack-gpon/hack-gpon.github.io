/** Upload through an ONT with a small buffer: sizes in bytes, speeds in Mbps, latency in ms. */

/** Data that TCP must keep in flight to fill a line of this speed. */
export const inFlight = (speed, latency) => (speed * latency * 1000) / 8

/** What is left in the ONT at the end of a burst that arrives at `link` and leaves at `line`. */
export const queued = (burst, link, line) => (link > line ? burst * (1 - line / link) : 0)

/** The worst case: all the data in flight arrive at the ONT in one burst. */
export function uploadBurst({ link, line, latency, buffer }) {
  const burst = inFlight(line, latency)
  const queue = queued(burst, link, line)
  return { burst, queue, kept: Math.min(queue, buffer), lost: Math.max(0, queue - buffer) }
}
