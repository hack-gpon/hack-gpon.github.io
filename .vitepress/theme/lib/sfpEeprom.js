/*
 * Serial ID EEPROM of the SFP modules (SFF-8472, I2C address 0x50): dump parser, values of each speed and the
 * commands to write them. The speeds are the ones recognized by Linux (`drivers/net/phy/sfp-bus.c`).
 */

export const sfpFields = [
  { address: 0x03, name: '10G Ethernet' },
  { address: 0x06, name: '1G Ethernet' },
  { address: 0x0a, name: 'Fibre Channel speed' },
  { address: 0x0b, name: 'Encoding' },
  { address: 0x0c, name: 'Nominal rate' },
  { address: 0x24, name: 'Extended compliance' }
]

export const checksumAddress = 0x3f

const optical = (id, tenG, oneG, fc, encoding, rate) => ({ id, group: 'Optical modules and sticks', values: [tenG, oneG, fc, encoding, rate, 0] })
const copper = (id, oneG, encoding, rate, extended) => ({ id, group: 'Copper modules, with a PHY inside', values: [0, oneG, 0, encoding, rate, extended] })

/** `values` follow the order of `sfpFields`. */
export const sfpSpeeds = [
  optical('1000BASE-X (LX)', 0, 0x02, 0, 1, 0x0d),
  optical('2500BASE-X', 0, 0, 0x05, 1, 0x1f),
  optical('10GBASE-SR', 0x10, 0, 0, 6, 0x67),
  optical('10GBASE-LR', 0x20, 0, 0, 6, 0x67),
  optical('10GBASE-LRM', 0x40, 0, 0, 6, 0x67),
  optical('10GBASE-ER', 0x80, 0, 0, 6, 0x67),
  copper('1000BASE-T (SGMII)', 0x08, 1, 0x0d, 0),
  copper('2.5GBASE-T', 0, 1, 0x1f, 0x1e),
  copper('5GBASE-T', 0, 6, 0x34, 0x1d),
  copper('10GBASE-T', 0, 6, 0x67, 0x16),
  copper('10GBASE-T (30 m)', 0, 6, 0x67, 0x1c)
]

export const hex = (n) => n.toString(16).toUpperCase().padStart(2, '0')

/** Lowest byte of the sum of the bytes of the base fields, 0x00 - 0x3E. */
export const baseChecksum = (bytes) => bytes.slice(0, checksumAddress).reduce((sum, b) => sum + b, 0) & 0xff

/**
 * Bytes of a dump: `ethtool -m <if> hex on`, `i2cdump`, `hexdump -C`, `xxd` or plain hexadecimal bytes.
 * Throws when the first 64 bytes are not all there.
 */
export function parseDump(text) {
  const bytes = []
  let previous
  let repeat = false
  for (const line of text.split(/\r?\n/)) {
    if (line.trim() === '*') repeat = true
    const m = /^\s*(?:0x)?([0-9a-f]{2,8}):\s*(.*)$/i.exec(line) ?? /^\s*([0-9a-f]{7,8})\s+(.*)$/i.exec(line)
    if (!m) continue
    const start = parseInt(m[1], 16)
    const row = []
    for (const token of m[2].split('|')[0].trim().split(/\s+/)) {
      if (!/^([0-9a-f]{2}){1,8}$/i.test(token) || row.length >= 16) break
      row.push(...token.match(/../g).map((b) => parseInt(b, 16)))
    }
    if (repeat && previous) for (let a = previous.end; a < start; a++) bytes[a] = previous.row[a % previous.row.length]
    repeat = false
    row.slice(0, 16).forEach((b, i) => (bytes[start + i] = b))
    if (row.length) previous = { row, end: start + row.length }
  }
  if (!bytes.length) {
    const plain = text.replace(/0x/gi, '').replace(/[\s,:;-]+/g, '')
    if (plain.length % 2 || !/^[0-9a-f]*$/i.test(plain)) throw new Error('This is not a dump in a known format.')
    bytes.push(...(plain.match(/../g) ?? []).map((b) => parseInt(b, 16)))
  }
  for (let i = 0; i <= checksumAddress; i++) {
    if (bytes[i] === undefined) throw new Error(`The dump is incomplete: the byte 0x${hex(i)} is missing, at least 0x00 - 0x3F are needed.`)
  }
  // the bytes after a hole are not reliable
  const hole = Array.from(bytes).findIndex((b) => b === undefined)
  return hole < 0 ? bytes : bytes.slice(0, hole)
}

/** Copy of the EEPROM with the values of a speed and the right checksum. */
export function applySpeed(bytes, speed) {
  const patched = [...bytes]
  sfpFields.forEach(({ address }, i) => (patched[address] = speed.values[i]))
  patched[checksumAddress] = baseChecksum(patched)
  return patched
}

const ascii = (bytes, from, to) =>
  bytes.slice(from, to).map((b) => (b >= 0x20 && b < 0x7f ? String.fromCharCode(b) : ' ')).join('').trim()

export function describeModule(bytes) {
  return { vendor: ascii(bytes, 20, 36), model: ascii(bytes, 40, 56), revision: ascii(bytes, 56, 60) }
}

/** Link modes that Linux enables for a module, as `sfp_module_parse_support()` does (without the quirks and 25G or more). */
export function linuxModes(bytes) {
  const modes = new Set()
  const bit = (address, n) => (bytes[address] >> n) & 1
  const nominal = bytes[0x0c]
  const max = bytes[66] ?? 0
  const min = bytes[67] ?? 0
  let rate = nominal * 100
  let low = rate - nominal * min
  let high = rate + nominal * max
  if (nominal === 255) {
    rate = 250 * max
    low = rate - (rate * min) / 100
    high = rate + (rate * min) / 100
  }
  const passive = bit(8, 2)
  const active = bit(8, 3)
  if (low === high && passive) low = 0

  if (bit(3, 4)) modes.add('10000baseSR')
  if (bit(3, 5)) modes.add('10000baseLR')
  if (bit(3, 6)) modes.add('10000baseLRM')
  if (bit(3, 7)) modes.add('10000baseER')
  if (bytes[6] & 0b111) modes.add('1000baseX')
  if (bit(6, 3)) modes.add('1000baseT')
  const bidi = bit(6, 6) || bit(6, 7)
  if (bidi && low <= 1300 && high >= 1200) modes.add('1000baseX')
  if (bit(6, 4) || bit(6, 5) || (bidi && rate === 100)) modes.add('100baseFX')
  if ((passive || active) && rate) {
    if (low <= 12000 && high >= 10300) modes.add('10000baseCR')
    if (low <= 3200 && high >= 3100) modes.add('2500baseX')
    if (low <= 1300 && high >= 1200) modes.add('1000baseX')
  }
  if ((passive && bytes[60] & 1) || (active && bytes[60] & 0b101)) modes.add('10000baseCR')
  const extended = { 0x16: '10000baseT', 0x1c: '10000baseT', 0x1d: '5000baseT', 0x1e: '2500baseT' }[bytes[0x24]]
  if (extended) modes.add(extended)
  // 100, 200 or 400 MB/s Fibre Channel
  if (bytes[0x0a] & 0b10101) {
    if (nominal >= 31) modes.add('2500baseX')
    if (nominal >= 12) modes.add('1000baseX')
  }
  if (!modes.size && rate) {
    if (low <= 1300 && high >= 1200) modes.add('1000baseX')
    if (low <= 3200 && high >= 2500) modes.add('2500baseX')
  }
  return [...modes]
}

/** `i2cset` commands: only the changed bytes with a dump, otherwise all of them and the checksum is computed on the host. */
export function i2cCommands(speed, bus, bytes) {
  const set = (address, value) => `i2cset -y ${bus} 0x50 0x${hex(address)} 0x${hex(value)}`
  if (bytes) {
    const patched = applySpeed(bytes, speed)
    return patched.flatMap((b, address) => (b === bytes[address] ? [] : [set(address, b)]))
  }
  return [
    ...sfpFields.map(({ address }, i) => set(address, speed.values[i])),
    `s=0; for r in $(seq 0 62); do s=$((s + $(i2cget -y ${bus} 0x50 $r))); done`,
    `i2cset -y ${bus} 0x50 0x3F $((s & 255))`
  ]
}
