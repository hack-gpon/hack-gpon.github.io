/**
 * Position of the packets in the animated drawings of the GPON page, as a function of the time in seconds.
 * The functions are periodic: the drawing never needs to restart.
 */
const mod = (a, b) => ((a % b) + b) % b

/** Packets sent by the OLT, in order: the number is the ONU. */
export const downstreamOrder = [1, 2, 3, 1]
const gap = 0.85
const down = { trunk: 2.2, branch: 3.3, out: 1.2 }

/**
 * Downstream. `part` is where the packet is: `trunk` (OLT - splitter), `branch` (splitter - ONU `to`) or `out`
 * (after the ONU); `at` goes from 0 to 1.
 */
export function downstreamPackets(time) {
  const packets = []
  const life = down.trunk + down.branch + down.out
  for (let k = Math.floor(time / gap); k > (time - life) / gap; k--) {
    const onu = downstreamOrder[mod(k, downstreamOrder.length)]
    const age = Math.max(0, time - k * gap)
    if (age < down.trunk) packets.push({ key: `${k}`, onu, part: 'trunk', at: age / down.trunk, mine: true })
    else if (age < down.trunk + down.branch) {
      const at = (age - down.trunk) / down.branch
      for (const to of [1, 2, 3]) packets.push({ key: `${k}-${to}`, onu, to, part: 'branch', at, mine: onu === to })
    } else packets.push({ key: `${k}-${onu}`, onu, to: onu, part: 'out', at: Math.min(1, (age - down.trunk - down.branch) / down.out), mine: true })
  }
  return packets
}

/** Turns of the upstream: when each ONU starts to send, and how many packets it has. */
export const upstreamTurns = [
  { onu: 1, start: 0, packets: 2 },
  { onu: 2, start: 2.1, packets: 1 },
  { onu: 3, start: 3.4, packets: 2 }
]
export const upstreamPeriod = 5.6
const up = { branch: 2.6, trunk: 2.2, gap: 0.75 }

/** Upstream: `part` is `queue` (waiting in the ONU, `at` is the place), `branch` or `trunk`; `at` goes from 0 to 1. */
export function upstreamPackets(time) {
  const packets = []
  for (const { onu, start, packets: count } of upstreamTurns) {
    for (let i = 0; i < count; i++) {
      const age = mod(time - start - i * up.gap, upstreamPeriod)
      const key = `${onu}-${i}`
      if (age < up.branch) packets.push({ key, onu, part: 'branch', at: age / up.branch })
      else if (age < up.branch + up.trunk) packets.push({ key, onu, part: 'trunk', at: (age - up.branch) / up.trunk })
      // the next packet of the user, waiting for the turn
      if (age > 1.5) packets.push({ key: `${key}-queue`, onu, part: 'queue', at: i })
    }
  }
  return packets
}

/** ONU with the laser on, or undefined in the pause between two turns. */
export function upstreamSender(time) {
  const now = mod(time, upstreamPeriod)
  return upstreamTurns.find((t) => now >= t.start && now < t.start + t.packets * up.gap)?.onu
}

/** T-CONTs of the DBA drawing: data waiting, and data that the OLT lets them send in this turn. */
export const dbaQueues = [
  { id: 'A', onu: '1', waiting: 4, granted: 2 },
  { id: 'C', onu: '1', waiting: 1, granted: 1 },
  { id: 'X', onu: 'N', waiting: 2, granted: 2 },
  { id: 'Z', onu: 'N', waiting: 4, granted: 3 }
]
export const dbaPeriod = 11
const dba = { report: 2.5, map: 5, travel: 1.8, gap: 0.45 }

/** State of the DBA drawing: the step (0 report, 1 BWmap, 2 data), what moves and what is still waiting. */
export function dbaState(time) {
  const now = mod(time, dbaPeriod)
  const step = now < dba.report ? 0 : now < dba.map ? 1 : 2
  const moving = []
  const left = dbaQueues.map((q) => q.waiting)
  if (step < 2) {
    const at = Math.min(1, (step === 0 ? now / dba.report : (now - dba.report) / (dba.map - dba.report)) * 1.1)
    dbaQueues.forEach((q, queue) => moving.push({ key: `${step}${q.id}`, queue, kind: step === 0 ? 'report' : 'map', at }))
  } else {
    let n = 0
    dbaQueues.forEach((q, queue) => {
      for (let i = 0; i < q.granted; i++, n++) {
        const at = (now - dba.map - n * dba.gap) / dba.travel
        if (at >= 0) left[queue]--
        if (at >= 0 && at <= 1) moving.push({ key: `${q.id}${i}`, queue, kind: 'data', at })
      }
    })
  }
  return { step, moving, left }
}

/**
 * Bandwidth of a T-CONT during the time, in units of the drawing: what it asks for and what the DBA gives it.
 * Same example of "GPON E2E Fundamentals", Zyxel 2018.
 */
export const dbaExample = {
  fixed: 2,
  assured: 11,
  maximum: 15,
  asked: [4, 7, 6, 5, 11, 7, 1, 13, 9, 8, 12, 13, 11, 13, 14, 15, 15, 12, 9, 8],
  given: [4, 7, 6, 5, 11, 7, 2, 13, 9, 8, 11, 12, 11, 12, 14, 14, 15, 11, 9, 8]
}

/** Explanation of one moment of the example. */
export function dbaMoment(i) {
  const { fixed, assured } = dbaExample
  const asked = dbaExample.asked[i]
  const given = dbaExample.given[i]
  if (asked < fixed) return 'It asks for less than the fixed bandwidth, that is reserved for it anyway.'
  if (asked <= assured) return 'It asks for less than the assured bandwidth, or the same: it gets everything.'
  if (given < asked) return 'It asks for more than the assured bandwidth, but the PON does not have enough free: it gets only a part.'
  return 'It asks for more than the assured bandwidth, and the PON has some free: it gets everything.'
}
