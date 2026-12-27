/*
 * Link speed of a Wi-Fi radio, from Wi-Fi 4 to Wi-Fi 7:
 *
 *   data subcarriers × bits of the modulation × encoding × streams ÷ time of a symbol
 *
 * The time of a symbol has the shortest guard interval: 0.4 µs up to Wi-Fi 5, 0.8 µs from Wi-Fi 6.
 */

/** Widest channel of each band, in MHz. */
export const standards = {
  4: { name: 'Wi-Fi 4', code: '802.11n', bands: { '2.4': 40, 5: 40 }, mcs: 8, streams: 4, symbol: 3.6 },
  5: { name: 'Wi-Fi 5', code: '802.11ac', bands: { 5: 160 }, mcs: 10, streams: 8, symbol: 3.6 },
  6: { name: 'Wi-Fi 6', code: '802.11ax', bands: { '2.4': 40, 5: 160, 6: 160 }, mcs: 12, streams: 8, symbol: 13.6 },
  7: { name: 'Wi-Fi 7', code: '802.11be', bands: { '2.4': 40, 5: 160, 6: 320 }, mcs: 14, streams: 8, symbol: 13.6 }
}
export const bands = ['2.4', '5', '6']
export const widths = [20, 40, 80, 160, 320]

/** Bits of the modulation and encoding of each MCS. */
export const mcsTable = [
  [1, 1, 2], [2, 1, 2], [2, 3, 4], [4, 1, 2], [4, 3, 4], [6, 2, 3], [6, 3, 4],
  [6, 5, 6], [8, 3, 4], [8, 5, 6], [10, 3, 4], [10, 5, 6], [12, 3, 4], [12, 5, 6]
].map(([bits, useful, total]) => ({ bits, useful, total }))

/** Modulations, with the first of these standards that has them. */
export const modulations = [1, 2, 4, 6, 8, 10, 12].map((bits) => ({ bits, name: modulationName(bits), since: bits <= 6 ? 4 : bits / 2 + 1 }))

export function modulationName(bits) {
  return bits === 1 ? 'BPSK' : bits === 2 ? 'QPSK' : `${2 ** bits}-QAM`
}

const tones = {
  old: { 20: 52, 40: 108, 80: 234, 160: 468 },
  new: { 20: 234, 40: 468, 80: 980, 160: 1960, 320: 3920 }
}

/** Data subcarriers of a channel. From Wi-Fi 6 they are four times as many, and each symbol lasts four times as long. */
export function subcarriers({ std, width }) {
  return tones[std < 6 ? 'old' : 'new'][width]
}

/** Channel widths of a standard in a band. */
export function bandWidths(std, band) {
  return widths.filter((w) => w <= (standards[std].bands[band] ?? 0))
}

/** Whether the standard has the combination. 802.11ac leaves out the ones without a whole number of bits. */
export function isValid({ std, band, width, streams, mcs }) {
  const s = standards[std]
  if (!bandWidths(std, band).includes(width) || streams > s.streams || mcs < 0 || mcs >= s.mcs) return false
  if (std !== 5) return true
  if (width === 20) return mcs !== 9 || streams === 3 || streams === 6
  if (width === 80) return !(mcs === 6 && (streams === 3 || streams === 7)) && !(mcs === 9 && streams === 6)
  return !(width === 160 && mcs === 9 && streams === 3)
}

/** Speed of a link in Mbps. */
export function linkRate(link) {
  const { bits, useful, total } = mcsTable[link.mcs]
  return (subcarriers(link) * bits * useful * link.streams) / total / standards[link.std].symbol
}

/** Speed with the MLO of Wi-Fi 7: the sum of the links used together, or the fastest one when they are used in turn. */
export function mloRate(links, together) {
  const rates = links.map(linkRate)
  return together ? rates.reduce((a, b) => a + b, 0) : Math.max(...rates)
}

/** The nearest combination that the standard has: narrower channel, fewer streams, lower MCS. */
export function fitLink(link) {
  const s = standards[link.std]
  const band = s.bands[link.band] ? link.band : '5'
  const allowed = bandWidths(link.std, band)
  const width = allowed.filter((w) => w <= link.width).pop() ?? allowed[0]
  const fit = { ...link, band, width, streams: Math.min(link.streams, s.streams), mcs: Math.min(link.mcs, s.mcs - 1) }
  while (!isValid(fit)) fit.mcs--
  return fit
}

/** Combination of a row of the "Wi-Fi" tables, e.g. 2402 Mbps with two streams. The data sheets round the values. */
export function findLink(std, band, streams, rate) {
  if (!standards[std]?.bands[band]) return undefined
  for (let mcs = standards[std].mcs - 1; mcs >= 0; mcs--) {
    for (const width of bandWidths(std, band)) {
      const link = { std, band, width, streams, mcs }
      if (isValid(link) && Math.abs(linkRate(link) / rate - 1) < 0.002) return link
    }
  }
  return undefined
}

const keys = ['std', 'band', 'width', 'streams', 'mcs']

export function toQuery(link) {
  return keys.map((k) => `${k}=${link[k]}`).join('&')
}

/** Link of an address, `undefined` when something is missing or not valid. */
export function fromQuery(query) {
  const p = new URLSearchParams(query)
  if (!keys.every((k) => /^\d+(\.\d)?$/.test(p.get(k) ?? ''))) return undefined
  const link = { std: +p.get('std'), band: p.get('band'), width: +p.get('width'), streams: +p.get('streams'), mcs: +p.get('mcs') }
  return standards[link.std] && link.streams >= 1 && Number.isInteger(link.streams) && Number.isInteger(link.mcs) && isValid(link) ? link : undefined
}
