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

/** With the pause frames the ONT stops the router a little before its buffer is full. */
const pauseAt = 0.8

/** Seconds that each step takes in the drawing: the real ones are a few ms, and very different from each other. */
const seconds = { fill: 3, drop: 3, hold: 3, drain: 3, end: 1.5 }

/** Milliseconds to send some bytes at this speed. */
const sendTime = (bytes, mbps) => (bytes * 8) / (mbps * 1000)

/**
 * The burst during the time. Each point is the end of a step: `time` in seconds of the drawing, `ms` in the reality,
 * `left` what the router still has to send, `level` what waits in the ONT, `lost` what was dropped. Between two points
 * everything changes at a constant speed. `peak` is the moment to show without the animation: all the burst has left
 * the router, or half of the rest is still waiting there because of the pause frames.
 * The steps are `fill`, then `drop` (buffer full) or `hold` (router stopped by the pause frames), then `drain`.
 */
export function uploadTimeline({ link, line, latency, buffer, pause = false }) {
  const { burst, queue, kept, lost } = uploadBurst({ link, line, latency, buffer })
  const points = [{ step: 'start', time: 0, ms: 0, left: burst, level: 0, lost: 0 }]
  const add = (step, ms, values) => {
    const last = points.at(-1)
    points.push({ ...last, ...values, step, time: last.time + seconds[step], ms: last.ms + ms })
  }
  const limit = pause ? buffer * pauseAt : buffer
  if (queue <= limit) add('fill', sendTime(burst, link), { left: 0, level: queue })
  else {
    const arrived = limit / (1 - line / link)
    add('fill', sendTime(arrived, link), { left: burst - arrived, level: limit })
    if (pause) add('hold', sendTime(burst - arrived, line), { left: 0 })
    else add('drop', sendTime(burst - arrived, link), { left: 0, level: kept, lost })
  }
  const top = points.at(-1)
  const peak = top.step === 'hold' ? top.time - seconds.hold / 2 : top.time
  if (queue) add('drain', sendTime(points.at(-1).level, line), { level: 0 })
  add('end', 0, {})
  return { points, peak }
}

/** Moment of the drawing inside its period. The end of a step still belongs to it. */
const inPeriod = (points, time) => (time > points.at(-1).time ? time % points.at(-1).time : time)

/** What the drawing shows at this time. */
export function uploadState(points, time) {
  const now = inPeriod(points, time)
  const i = Math.max(1, points.findIndex((p) => now <= p.time))
  const [from, to] = [points[i - 1], points[i]]
  const at = (now - from.time) / (to.time - from.time)
  const value = (key) => from[key] + (to[key] - from[key]) * at
  return { step: to.step, ms: value('ms'), left: value('left'), level: value('level'), lost: value('lost') }
}

/** Seconds between two packets at the speed of the link, and seconds that a packet needs to cross a cable or to fall. */
const dotGap = 0.2
const dotTravel = 1.2
const dotFall = 0.7

/**
 * Packets that move in the drawing. `part` is `link` (router - ONT), `line` (ONT - OLT) or `lost` (they fall), `at` goes
 * from 0 to 1. The distance between them follows the speed, up to a limit, otherwise a slow line would look empty.
 */
export function uploadDots(points, { link, line }, time) {
  const now = inPeriod(points, time)
  const slow = Math.min(1.1, dotGap * Math.max(1, link / line))
  const dots = []
  const add = (part, from, to, gap, travel) => {
    for (let k = Math.max(0, Math.ceil((now - travel - from) / gap)); from + k * gap <= Math.min(now, to - 0.01); k++) {
      const at = (now - from - k * gap) / travel
      if (at <= 1) dots.push({ key: `${part}-${from}-${k}`, part, at })
    }
  }
  points.slice(1).forEach(({ step, time: to }, i) => {
    const from = points[i].time
    if (step === 'fill' || step === 'drop') add('link', from, to, dotGap, dotTravel)
    if (step === 'hold') add('link', from, to, slow, dotTravel)
    if (step === 'drop') add('lost', from, to, dotGap * 2, dotFall)
  })
  add('line', 0, points.at(-2).time, slow, dotTravel)
  return dots
}
