/*
 * Serial console of the SFP sticks: pins of the SFP connector, and which stick uses which ones. Only what is written in
 * the pages of the sticks, except for `reported`.
 */

export const sfpPins = [
  ['VeeT', 'ground'],
  ['TX_Fault', 'signal'],
  ['TX_Disable', 'signal'],
  ['SDA', 'signal'],
  ['SCL', 'signal'],
  ['MOD_ABS', 'signal'],
  ['RS0', 'signal'],
  ['RX_LOS', 'signal'],
  ['RS1', 'signal'],
  ['VeeR', 'ground'],
  ['VeeR', 'ground'],
  ['RD-', 'data'],
  ['RD+', 'data'],
  ['VeeR', 'ground'],
  ['VccR', 'power'],
  ['VccT', 'power'],
  ['VeeT', 'ground'],
  ['TD+', 'data'],
  ['TD-', 'data'],
  ['VeeT', 'ground']
].map(([name, type], i) => ({ number: i + 1, name, type }))

export const powerPins = [15, 16]
export const groundPins = [10, 14]

const pins27 = { rx: 2, tx: 7 }
const pins36 = { rx: 3, tx: 6, unsure: true }

/**
 * `rx` and `tx` are the pins where the RX and the TX of the adapter go; `unsure` when the direction is not known.
 * `table` when the page of the stick has its own table, where RX and TX can be named the other way around.
 * `access` is `pins`, `bridge` (two points of the PCB to be soldered before) or `pads` (only on the PCB).
 */
export const serialSticks = [
  { name: 'BFW Solutions WAS-110', link: '/xgs/ont-bfw-solutions-was-110', access: 'pins', ...pins27 },
  { name: 'CIG XE-99S', link: '/epon/CIG_XE-99S', access: 'bridge', ...pins27 },
  { name: 'FS.com GPON-ONU-34-20BI', link: '/ont-fs-com-gpon-onu-stick-with-mac', access: 'pins', table: true, ...pins27 },
  { name: 'FS.com XGS-ONU-25-20NI', link: '/xgs/ont-fs-XGS-ONU-25-20NI', access: 'bridge', ...pins27 },
  { name: 'HiSense LTF7263-BH+', link: '/epon/LTF7263-BH+', access: 'pads' },
  { name: 'HiSense LTF7267-BHA+', link: '/xgs/ont-hisense-ltf7267-bha+', access: 'pads' },
  { name: 'Huawei MA5671A', link: '/ont-huawei-ma5671a', access: 'pins', table: true, ...pins27 },
  { name: 'LEOX LXT-010S-H', link: '/ont-leox-lxt-010s-h', access: 'pads' },
  { name: 'Nokia G-010S-A', link: '/ont-nokia-g-010s-a', access: 'pins', table: true, ...pins36 },
  { name: 'Nokia G-010S-B', link: '/ont-nokia-g-010s-b', access: 'pins', table: true, ...pins36 },
  { name: 'Nokia G-010S-P', link: '/ont-nokia-g-010s-p', access: 'pins', table: true, ...pins27 },
  { name: 'ODI DFP-34X-2C2', link: '/ont-odi-realtek-dfp-34x-2c2', access: 'pads', reported: true },
  { name: 'Potron X-ONU-SFPP', link: '/xgs/ont-potron-technology-x-onu-sfpp', access: 'pins', ...pins27 },
  { name: 'Sercomm FGS202', link: '/ont-sercomm-fgs202', access: 'pins', table: true, ...pins36 },
  { name: 'SourcePhotonics SPS-34-24T-HP-TDFM', link: '/ont-sourcephotonics-sps-34-24t-hp-tdfm', access: 'pins', ...pins27 },
  { name: 'T&W TWC GPON657', link: '/ont-t-w-twcgpon657', access: 'pins', reported: true, ...pins27 },
  { name: 'UFiber UF-Instant', link: '/ont-ufiber-uf-instant', access: 'pads', reported: true },
  { name: 'V-SOL V2801F', link: '/ont-vsol-v2801f', access: 'pins', reported: true, ...pins27 },
  { name: 'Vantiva AFM0002', link: '/ont-technicolor-afm0002', access: 'pads' },
  { name: 'Vantiva AFM0003', link: '/ont-technicolor-afm0003', access: 'pads' },
  { name: 'Wintop WT-ONU-STICK', link: '/xgs/ont-wintop-optical-technology-wt-onu-stick', access: 'pins', ...pins27 },
  { name: 'Zyxel PMG3000-D20B', link: '/ont-zyxel-pmg3000-d20b', access: 'pads' },
  { name: 'Zisa OP151s', link: '/ont-zisa-op151s', access: 'pads' }
]

/**
 * Sticks of the drawing with the Molex board. `lines` is the name as it is written on the drawing, `same` is the stick of
 * `serialSticks` with the same hardware, when it has no page of its own.
 */
export const molexSticks = [
  { name: 'Huawei MA5671A', lines: ['Huawei', 'MA5671A'] },
  { name: 'Nokia G-010S-P', lines: ['Nokia', 'G-010S-P'] },
  { name: 'Nokia G-010S-A', lines: ['Nokia', 'G-010S-A'] },
  { name: 'Nokia G-010S-B', lines: ['Nokia', 'G-010S-B'] },
  { name: 'FS.com GPON-ONU-34-20BI', lines: ['FS.com', 'GPON-ONU-34-20BI'] },
  { name: 'FS.com GPON-SFP-ONT-MAC-I (SKU 133619)', lines: ['FS.com', 'GPON-SFP-ONT-MAC-I', 'SKU 133619'], same: 'FS.com GPON-ONU-34-20BI' },
  { name: 'SourcePhotonics SPS-34-24T-HP-TDFO', lines: ['SourcePhotonics', 'SPS-34-24T-HP-TDFO'], same: 'FS.com GPON-ONU-34-20BI' },
  { name: 'SourcePhotonics SPS-34-24T-HP-TDFM', lines: ['SourcePhotonics', 'SPS-34-24T-HP-TDFM'] },
  { name: 'BFW Solutions WAS-110', lines: ['BFW Solutions', 'WAS-110'], xgs: true },
  { name: 'Potron X-ONU-SFPP', lines: ['Potron', 'X-ONU-SFPP'], xgs: true },
  { name: 'Wintop WT-ONU-STICK', lines: ['Wintop', 'WT-ONU-STICK'], xgs: true }
].map((s) => {
  const { rx, tx, table = false } = serialSticks.find((o) => o.name === (s.same ?? s.name))
  return { xgs: false, ...s, rx, tx, table }
})

/** Where each wire goes. */
export function serialWires(stick) {
  const list = (pins) => pins.join(' or ')
  const onPins = stick.access !== 'pads'
  return [
    { from: 'RX of the adapter', to: onPins ? `pin ${stick.rx}` : 'TX pad', type: 'rx' },
    { from: 'TX of the adapter', to: onPins ? `pin ${stick.tx}` : 'RX pad', type: 'tx' },
    { from: 'GND of the adapter and of the power supply', to: `pin ${list(groundPins)}`, type: 'ground' },
    { from: '+3.3 V of the power supply', to: `pins ${powerPins.join(' and ')}`, type: 'power' }
  ]
}

/** What a pin is used for with a stick, `undefined` when it is not connected. */
export function pinUse(stick, number) {
  if (powerPins.includes(number)) return 'power'
  if (groundPins.includes(number)) return 'ground'
  if (stick.access === 'pads') return undefined
  return number === stick.rx ? 'rx' : number === stick.tx ? 'tx' : undefined
}
