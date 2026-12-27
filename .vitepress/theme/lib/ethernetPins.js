/*
 * What goes through the wires of an Ethernet cable and the pins of a SFP at each speed.
 * speed = lanes per direction x bits per hertz x spectral bandwidth (Nyquist, in MHz).
 */
import { sfpPins } from './sfpSerial.js'

/** @typedef {{ id: string, mbps: number, lanes: number, bits: number, mhz: number, symbols: string, coding: string, medium: string, color: string }} Speed */

/** @type {Speed[]} */
export const copperSpeeds = [
  { id: '10BASE-T', mbps: 10, lanes: 1, bits: 1, mhz: 10, symbols: '10 MBd', coding: 'Manchester, 2 levels', medium: 'Cat 3, 100 m', color: '#e8930c' },
  { id: '100BASE-TX', mbps: 100, lanes: 1, bits: 3.2, mhz: 31.25, symbols: '125 MBd', coding: '4B/5B, MLT-3 with 3 levels', medium: 'Cat 5, 100 m', color: '#e5c100' },
  { id: '1000BASE-T', mbps: 1000, lanes: 4, bits: 4, mhz: 62.5, symbols: '125 MBd', coding: 'PAM-5, 5 levels', medium: 'Cat 5e, 100 m', color: '#8fb81f' },
  { id: '2.5GBASE-T', mbps: 2500, lanes: 4, bits: 6.25, mhz: 100, symbols: '200 MBd', coding: '64B/65B, PAM-16 with 16 levels', medium: 'Cat 5e, 100 m', color: '#4d9a3a' },
  { id: '5GBASE-T', mbps: 5000, lanes: 4, bits: 6.25, mhz: 200, symbols: '400 MBd', coding: '64B/65B, PAM-16 with 16 levels', medium: 'Cat 6, 100 m', color: '#2b9a83' },
  { id: '10GBASE-T', mbps: 10000, lanes: 4, bits: 6.25, mhz: 400, symbols: '800 MBd', coding: '64B/65B, PAM-16 with 16 levels', medium: 'Cat 6A, 100 m; Cat 6 up to 55 m', color: '#2f8fd0' }
]

const single = (id, mbps, mhz, symbols, coding, medium, color) => ({ id, mbps, lanes: 1, bits: mbps / mhz, mhz, symbols: `${symbols} MBd`, coding, medium, color })

/** Single Pair Ethernet, @type {Speed[]} */
export const singlePairSpeeds = [
  single('10BASE-T1L', 10, 3.75, 7.5, '4B3T, PAM-3 with 3 levels', 'One pair, 1000 m', '#d9534f'),
  { ...single('10BASE-T1S', 10, 12.5, 25, '4B/5B, DME with 2 levels', 'One pair, 15 m, or 25 m with more devices', '#e8930c'), shared: true },
  single('100BASE-T1', 100, 100 / 3, 66.67, '3B2T, PAM-3 with 3 levels', 'One pair, 15 m', '#e5c100'),
  single('1000BASE-T1', 1000, 375, 750, '80B/81B, PAM-3 with 3 levels', 'One pair, up to 40 m', '#8fb81f'),
  single('2.5GBASE-T1', 2500, 703.125, 1406.25, '64B/65B, PAM-4 with 4 levels', 'One pair, 15 m', '#4d9a3a'),
  single('5GBASE-T1', 5000, 1406.25, 2812.5, '64B/65B, PAM-4 with 4 levels', 'One pair, 15 m', '#2b9a83'),
  single('10GBASE-T1', 10000, 2812.5, 5625, '64B/65B, PAM-4 with 4 levels', 'One pair, 15 m', '#2f8fd0')
]

/** The two wires of the single pair: there is no standard color. */
export function singlePairPins(speed) {
  const text = speed.shared
    ? `Data, ${formatSpeed(speed.mbps)}: with more devices on the pair they send one at a time`
    : `Data, ${formatSpeed(speed.mbps)} per direction on the same pair`
  return ['+', '-'].map((sign, i) => ({ number: i + 1, name: `DATA${sign}`, type: 'data', direction: 'both', text }))
}

/** Bandwidth in MHz of the cable categories. */
export const cableCategories = [
  { name: 'Cat 3', mhz: 16 },
  { name: 'Cat 5e', mhz: 100 },
  { name: 'Cat 6', mhz: 250 },
  { name: 'Cat 6A', mhz: 500 }
]

const serial = (id, mbps, gbd, coding, medium, color) => ({
  id,
  mbps,
  lanes: 1,
  bits: mbps / (gbd * 500),
  mhz: gbd * 500,
  symbols: `${gbd} GBd`,
  coding: `${coding}, NRZ with 2 levels`,
  medium,
  color
})

/** @type {Speed[]} */
export const sfpSpeeds = [
  serial('SGMII / 1000BASE-X', 1000, 1.25, '8B/10B', 'SFP cage', '#8fb81f'),
  serial('HSGMII / 2500BASE-X', 2500, 3.125, '8B/10B', 'SFP cage with 2.5 Gbps support', '#4d9a3a'),
  serial('5GBASE-R', 5000, 5.15625, '64B/66B', 'SFP+ cage with 5 Gbps support', '#2b9a83'),
  serial('10GBASE-R / USXGMII', 10000, 10.3125, '64B/66B', 'SFP+ cage', '#2f8fd0')
]

export const formatSpeed = (mbps) => (mbps >= 1000 ? `${mbps / 1000} Gbps` : `${mbps} Mbps`)

const orange = '#e8730c'
const green = '#2e9e4f'
const blue = '#2f6fd0'
const brown = '#8a5a2b'
/** Colors of T568B; in T568A the orange and the green pairs are swapped. */
const wireColors = [
  ['white-orange', orange],
  ['orange', orange],
  ['white-green', green],
  ['blue', blue],
  ['white-blue', blue],
  ['green', green],
  ['white-brown', brown],
  ['brown', brown]
]
const pairs = ['A', 'A', 'B', 'C', 'C', 'B', 'D', 'D']
const signs = ['+', '-', '+', '+', '-', '-', '+', '-']

/**
 * Pins of the RJ45, seen from a computer or a router: `direction` is `out`, `in`, `both` or `none`.
 */
export function rj45Pins(speed, wiring = 'T568B') {
  const swap = [2, 5, 0, 3, 4, 1, 6, 7]
  return pairs.map((pair, i) => {
    const [wire, color] = wireColors[wiring === 'T568A' ? swap[i] : i]
    const common = { number: i + 1, wire, color, striped: wire.startsWith('white') }
    if (speed.lanes === 4) {
      return { ...common, name: `BI_D${pair}${signs[i]}`, direction: 'both', text: `Data, ${formatSpeed(speed.mbps / 4)} per direction on the pair` }
    }
    if (pair === 'A') return { ...common, name: `TX${signs[i]}`, direction: 'out', text: `Data sent, ${formatSpeed(speed.mbps)}` }
    if (pair === 'B') return { ...common, name: `RX${signs[i]}`, direction: 'in', text: `Data received, ${formatSpeed(speed.mbps)}` }
    return { ...common, name: 'Not used', direction: 'none', text: 'No data, some PoE systems use it for the power' }
  })
}

const sfpUse = {
  TX_Fault: ['in', 'On or off: the transmitter has a fault. Serial console on many sticks'],
  TX_Disable: ['out', 'On or off: turns off the transmitter'],
  SDA: ['both', 'I2C data: EEPROM and diagnostics, usually at 100 kHz'],
  SCL: ['out', 'I2C clock, usually at 100 kHz'],
  MOD_ABS: ['in', 'Connected to ground by the module: tells the host that it is inserted'],
  RS0: ['out', 'On or off: rate select of the receiver. Serial console on many sticks'],
  RX_LOS: ['in', 'On or off: the module does not receive the signal'],
  RS1: ['out', 'On or off: rate select of the transmitter on SFP+, ground on the first SFPs'],
  VccR: ['out', '3.3 V, power of the receiver'],
  VccT: ['out', '3.3 V, power of the transmitter']
}

/** Pins of the SFP, seen from the host. */
export function sfpPinUses(speed) {
  return sfpPins.map(({ number, name, type }) => {
    if (type === 'data') {
      const out = name.startsWith('TD')
      return { number, name, type, direction: out ? 'out' : 'in', text: `Data ${out ? 'sent to' : 'received from'} the module, ${formatSpeed(speed.mbps)} at ${speed.symbols}` }
    }
    const [direction, text] = sfpUse[name] ?? ['none', 'Ground']
    return { number, name, type, direction, text }
  })
}

/*
 * Drawing of the volumes, in perspective. The camera is in front of the corner where the three axes start: each volume
 * is only its three faces on that corner, so the small ones are drawn over the big ones.
 */
const camera = { yaw: 0.98, pitch: 0.42, distance: 2.9 }

/** Point of the drawing for `bits`, `lanes`, `mhz` as fractions of the axes. The sizes of the axes are in `size`. */
export function project(size, bits, lanes, mhz) {
  const x = -bits * size.bits
  const y = lanes * size.lanes
  const z = mhz * size.mhz
  // the bandwidth goes to the right and far away, the bits to the left and far away
  const right = x * Math.sin(camera.yaw) + z * Math.cos(camera.yaw)
  const away = -x * Math.cos(camera.yaw) + z * Math.sin(camera.yaw)
  const down = y * Math.cos(camera.pitch) - away * Math.sin(camera.pitch)
  const depth = camera.distance + away * Math.cos(camera.pitch) + y * Math.sin(camera.pitch)
  return [right / depth, down / depth]
}
