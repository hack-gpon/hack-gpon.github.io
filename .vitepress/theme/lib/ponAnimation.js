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
 * Bandwidth of a T-CONT during the time, in units of the drawing: the desired one (`asked`) and the actual one, that
 * is the one allocated by the DBA (`given`). `curve` is the actual one as it is drawn, it needs some time to change.
 * Same example of "GPON E2E Fundamentals", Zyxel 2018.
 */
export const dbaExample = {
  fixed: 2,
  assured: 11,
  maximum: 15,
  asked: [4, 7, 6, 5, 11, 7, 1, 13, 9, 8, 12, 13, 11, 13, 14, 15, 15, 12, 9, 8],
  given: [4, 7, 6, 5, 11, 7, 2, 12.8, 9, 8, 11.2, 12.6, 11, 12.8, 13.9, 14.7, 14.8, 11.5, 9, 8],
  curve:
    'M0 4H1V7H2V6H3V5H4V11H5V7H6V2H7V12.3Q7.1 12.85 7.5 12.85Q7.95 12.85 8 12V9H9V8H10V11C10.6 11.1 11 11.3 11.1 11.8' +
    'C11.2 12.6 11.4 12.7 11.6 12.6C11.9 12.4 12 12 12.05 11H13V12L13.15 11.7L13.3 11.6L13.5 13H14C14.1 13 14.2 13.9 14.3 14H15V14.5' +
    'C15.2 14.7 16 14.6 16.4 14.95C16.8 14.3 16.95 14 17 12C17.2 11.4 17.9 11.6 18 11V9H19V8H20'
}

/** Explanation of one moment of the example. */
export function dbaMoment(i) {
  const { fixed, assured, asked } = dbaExample
  if (asked[i] < fixed) return 'The T-CONT desires less than the fixed bandwidth, but the DBA allocates it anyway: a part is allocated and not used.'
  if (asked[i] <= assured) return 'The T-CONT desires less than the assured bandwidth, or the same: the actual bandwidth is all the desired one.'
  return 'The T-CONT desires more than the assured bandwidth: the part above depends on how much is free on the PON, so the actual bandwidth is lower than the desired one.'
}
