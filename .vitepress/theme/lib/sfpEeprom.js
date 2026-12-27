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
  if (/^\s*Identifier\s*:/m.test(text)) {
    throw new Error('This is the decoded output of ethtool: add "hex on" to the command, ethtool -m <interface> hex on.')
  }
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

/** Lowest byte of the sum of the bytes from `from` to the one before the checksum. */
export const checksumOk = (bytes, from, checksum) =>
  bytes.length > checksum && (bytes.slice(from, checksum).reduce((sum, b) => sum + b, 0) & 0xff) === bytes[checksum]

/** True for the dumps of the diagnostics, 0xA2: `ethtool -e` in the command of the first line. */
export const isDiagnosticsDump = (text) => /\bethtool\s+(-e|--eeprom-dump)\b/.test(text.trimStart().split('\n')[0])

const fromHex = (value = '') => (value.match(/../g) ?? []).map((b) => parseInt(b, 16))
const word = ([high, low]) => (high << 8) | low
const flags = (value, names) => names.filter((_, i) => (value >> i) & 1).filter(Boolean)

/*
 * Decoders of the fields of SFF-8472, from the hexadecimal value of the field to a text. `''` when there is no value.
 */
const decoder = (decode) => (value) => (value ? decode(fromHex(value)) : '')

/** Signed, in units of 1/256 °C. */
export const decodeTemperature = decoder((b) => `${+(((word(b) << 16) >> 16) / 256).toFixed(2)} °C`)
/** Units of 100 µV. */
export const decodeVoltage = decoder((b) => `${+(word(b) / 10000).toFixed(3)} V`)
/** Units of 2 µA. */
export const decodeBias = decoder((b) => `${+(word(b) / 500).toFixed(3)} mA`)
/** Units of 0.1 µW. */
export const decodePower = decoder((b) =>
  word(b) ? `${(10 * Math.log10(word(b) / 10000)).toFixed(2)} dBm / ${+(word(b) / 10000).toFixed(4)} mW` : '0 mW'
)

/** ASCII, padded with spaces or zeros; empty for the binary data. */
export const decodeText = decoder((b) => (b.every((c) => !c || (c >= 0x20 && c < 0x7f)) ? ascii(b, 0, b.length) : ''))

export const decodeTransceiver = decoder((b) => {
  const codes = [
    ...flags(b[0], ['1X Copper Passive', '1X Copper Active', '1X LX', '1X SX', '10GBASE-SR', '10GBASE-LR', '10GBASE-LRM', '10GBASE-ER']),
    ...flags(b[3], ['1000BASE-SX', '1000BASE-LX', '1000BASE-CX', '1000BASE-T', '100BASE-LX/LX10', '100BASE-FX', 'BASE-BX10', 'BASE-PX']),
    ...flags(b[5], ['', '', 'Passive cable', 'Active cable']),
    ...flags(b[7], ['100 MB/s', '', '200 MB/s', '3200 MB/s', '400 MB/s', '1600 MB/s', '800 MB/s', '1200 MB/s']).map((s) => `Fibre Channel ${s}`)
  ]
  return codes.join(', ') || (b.some(Boolean) ? 'Other codes' : 'No code')
})

export const decodeOptions = decoder((b) =>
  flags(word(b), [
    '',
    'RX LOS',
    'RX LOS inverted',
    'TX FAULT',
    'TX DISABLE',
    'RATE SELECT',
    'Tunable transmitter',
    'RX decision threshold',
    'Linear receiver output',
    'Power level 2',
    'Cooled transmitter',
    'Retimer or CDR',
    'Paged A2',
    'Power level 3'
  ]).join(', ')
)

export const decodeDate = decoder((b) => {
  const [, year, month, day, lot] = /^(\d\d)(\d\d)(\d\d)(.*)$/.exec(String.fromCharCode(...b)) ?? []
  return year ? `20${year}-${month}-${day}${lot.trim() ? `, lot ${lot.trim()}` : ''}` : ascii(b, 0, b.length)
})

/** Value of the fields that cannot be published as they are, by name. */
const personalFields = [
  [/^(Vendor SN|Date code|MAC address|GPON SN)/, 'Unique in each SFP'],
  [/LOID|PLOAM|LPWD/, 'Depends on the configuration of the SFP'],
  [/^(Reserved|Vendor data|Vendor Specific|Vendor Control|Unknown vendor specific)$/i, "Not sure if it's unique or not"]
]
/** Checksums and readings of the moment: they say nothing about the model. */
const variableFields = /^(CC_\w+|Temperature|Vcc|TX Bias|TX Power|RX Power|Status\/Control|Alarm Flags|Warning Flags)$/
const subunit = /^Value expressed in (volt|milliampere|watts) subunits$/

/**
 * Hexadecimal content of the U-Boot variables of the Lantiq sticks, `{ A0, A2 }`: also both of them together, with or
 * without the name of `fw_printenv`. A value without the name of the variable goes to `fallback`.
 */
export function parseLantiq(text, fallback = 'A0') {
  const areas = {}
  for (const block of text.replace(/\s+/g, ' ').split(/(?=begin-base64)/)) {
    const [header, ...lines] = block.split('@')
    const data = lines.slice(0, lines.findIndex((l) => l.trim() === '====') >>> 0)
    if (!data.length) continue
    const area = header.includes('sfp_a2_info') ? 'A2' : header.includes('sfp_a0_low_128') ? 'A0' : fallback
    try {
      areas[area] ??= data.map((l) => [...atob(l.trim())].map((c) => hex(c.charCodeAt(0))).join('')).join('')
    } catch {
      throw new Error(`The value of ${area} is not complete: a line is not valid base64.`)
    }
  }
  return areas
}

/** Text of a cell of a Markdown table: the EEPROM can have any character, also the ones of HTML and of Vue. */
const markdownCell = (value) =>
  String(value ?? '')
    .replace(/[^\x20-\x7e\u00a0-\uffff]+/g, ' ')
    .replace(/[&<>{}|`[\]\\]/g, (c) => `&#${c.charCodeAt(0)};`)
    .replace(/\s+/g, ' ')
    .trim()

const uniform = (bytes) => bytes.every((b) => b === bytes[0])

/** The long areas with always the same byte, e.g. the reserved ones, are written as `00 × 128`. */
export function shortHex(value) {
  const bytes = value.toUpperCase().match(/../g) ?? []
  return bytes.length > 16 && uniform(bytes) ? `${bytes[0]} × ${bytes.length}` : bytes.join(' ')
}

function markdownValue({ name, value, human }, hidePersonal) {
  const bytes = (value ?? '').toUpperCase().match(/../g) ?? []
  if (!bytes.length || variableFields.test(name)) return ''
  const same = bytes.length > 4 && uniform(bytes)
  const hidden = hidePersonal && personalFields.find(([names]) => names.test(name))
  if (hidden && !(uniform(bytes) && !hidden[1].startsWith('Depends'))) return hidden[1]
  const hex = same && bytes.length > 8 ? `${Array(3).fill(`0x${bytes[0]}`).join(' ')}...` : bytes.map((b) => `0x${b}`).join(' ')
  const text = markdownCell(human)
  return `\`${hex}\`${text ? ` (${text})` : ''}`
}

/**
 * "EEPROM layout" section of the pages of the ONTs. `fields` are the ones of the table of the decoder: `address`,
 * `size`, `name`, `description`, `value` (hexadecimal) and `human`; the ones without address are the titles. With
 * `hidePersonal` the serial numbers, the MAC addresses, the passwords and the areas with unknown content are left out.
 */
export function eepromMarkdown(area, fields, { hidePersonal = true, revision = 'SFF-8472' } = {}) {
  const row = (...cells) => `| ${cells.join(' | ')} |`.replace(/ {2,}/g, ' ')
  const text = (s) => (s ?? '').replaceAll('|', '\\|')
  const rows = fields.flatMap((f) => {
    if (!f.address) return row('', '', text(f.name), '', text(f.description))
    const [first, last] = f.address.split('-')
    // in the pages the readings are on two rows
    if (f.size === '2' && variableFields.test(f.name) && !/Flags/.test(f.name)) {
      return [row(first, 1, `${f.name} MSB`, '', text(f.description)), row(last, 1, `${f.name} LSB`, '', '')]
    }
    const description = text(f.description) + (subunit.test(f.description) ? '[^subunit]' : '')
    return row(f.address, f.size, text(f.name), markdownValue(f, hidePersonal), description)
  })
  const lines = [
    `## EEPROM${area === 'A2' ? 1 : 0} layout`,
    '',
    row('address', 'size', 'name', 'default value', 'description'),
    row('---', '---', '---', '---', '---'),
    ...rows,
    '',
    '::: info Info',
    `For more information, see the ${revision} specification.`,
    ':::',
    '',
    ...(rows.some((r) => r.includes('[^subunit]')) ? ['[^subunit]: The subunits are 10000 times smaller than the specified unit', ''] : [])
  ]
  return lines.join('\n')
}

/** Checksums of each area, `[first byte, address of the checksum]`. */
const checksums = { A0: [[0, 63], [64, 95]], A2: [[0, 95]] }

/** Copy of an area, in hexadecimal, with a new value at `address`: the checksum of the changed bytes is computed again. */
export function writeField(areaHex, area, address, value) {
  const bytes = fromHex(areaHex)
  const written = fromHex(value)
  if (address + written.length > bytes.length) throw new Error('The value is outside the EEPROM.')
  bytes.splice(address, written.length, ...written)
  for (const [from, checksum] of checksums[area]) {
    if (address > checksum || address + written.length <= from) continue
    bytes[checksum] = bytes.slice(from, checksum).reduce((sum, b) => sum + b, 0) & 0xff
  }
  return bytes.map(hex).join('')
}

/** Hexadecimal value of what is written in a field: `kind` is `hex`, `text`, `serial` (GPON S/N) or `mac`. */
export function parseField(input, kind, size, padding = 0) {
  const toHex = (text) => [...text].map((c) => hex(c.charCodeAt(0))).join('')
  if (kind === 'text') {
    if (!/^[\x20-\x7e]*$/.test(input)) throw new Error('Only ASCII characters can be used.')
    if (input.length > size) throw new Error(`At most ${size} characters.`)
    return toHex(input) + hex(padding).repeat(size - input.length)
  }
  let value = input.replace(/0x/gi, '').replace(/[\s:.-]/g, '')
  if (kind === 'serial' && /^[\x21-\x7e]{4}[0-9a-f]{8}$/i.test(value)) value = toHex(value.slice(0, 4)) + value.slice(4)
  if (!/^[0-9a-f]*$/i.test(value) || value.length !== size * 2) {
    if (kind === 'serial') throw new Error('Write 4 letters and 8 hexadecimal digits, e.g. HWTC12345678.')
    throw new Error(`Write ${size} hexadecimal ${size === 1 ? 'byte' : 'bytes'}.`)
  }
  return value.toUpperCase()
}

/** Lines of the U-Boot variable of an area, in the format of the stick: 45 bytes on each one. */
function lantiqLines(area, areaHex) {
  const lines = areaHex.match(/.{1,90}/g).map((l) => btoa(String.fromCharCode(...fromHex(l))))
  return [`begin-base64 644 ${lantiqVariables[area]} `, ...lines, '====']
}

export const lantiqVariables = { A0: 'sfp_a0_low_128', A2: 'sfp_a2_info' }

/** Value of the U-Boot variable of an area. */
export const formatLantiq = (area, areaHex) => lantiqLines(area, areaHex).join('@') + '@'

/** Commands to save an area on the stick. The value is written on short lines: the shell of the stick may cut the long ones. */
export function lantiqCommands(area, areaHex) {
  const name = lantiqVariables[area]
  return [
    `cat > /tmp/${name}.txt << 'EOF'`,
    ...lantiqLines(area, areaHex),
    'EOF',
    `fw_setenv ${name} "$(tr '\\n' '@' < /tmp/${name}.txt)"`,
    `fw_printenv ${name}`
  ].join('\n')
}
