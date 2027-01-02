/*
 * Drawings of the ONTs: the case from the top and, when it is known, the side of the ports. A case is used by all the
 * devices that have it. The drawings follow photos and datasheets, but the sizes are not exact.
 */
import { deviceColors, escape } from './sfpDrawings.js'

const rect = (x, y, w, h, c = '', rx = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${c}"/>`
const path = (d, c = '') => `<path d="${d}" class="${c}"/>`
const circle = (x, y, r, c = '') => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`
const write = (x, y, size, text, c = '') => `<text x="${x}" y="${y}" font-size="${size}" class="${c}">${escape(text)}</text>`
const times = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')
/** A grid of things that starts at x, y. */
const grid = (x, y, columns, rows, dx, dy, draw) => times(rows, (j) => times(columns, (i) => draw(x + i * dx, y + j * dy, i, j)))
const dots = (x, y, columns, rows, d = 14, r = 3) => grid(x, y, columns, rows, d, d, (a, b) => circle(a, b, r, 'ink'))

// ---- ports: width, and drawing in a space that starts at 0 and has its centre at y = 0
const rj = (color = 'metal', label = 'LAN') => ({ w: 54, label, svg: rect(0, -20, 54, 40, color) + path('M8 13V-5H17V-12H37V-5H46V13z', 'hole') })
const rj11 = (label) => ({ w: 40, label, svg: rect(0, -17, 40, 34, 'metal') + path('M7 10V-4H14V-10H26V-4H33V10z', 'hole') })
/** SC connector, vertical or horizontal. */
const pon = (color = 'green', upright = false) =>
  upright ? { w: 38, label: 'PON', svg: rect(0, -22, 38, 44, color) + rect(9, -13, 20, 26, 'metal', 2) } : { w: 48, label: 'PON', svg: rect(0, -18, 48, 36, color) + rect(11, -10, 26, 20, 'metal', 2) }
const power = (label = 'Power') => ({ w: 34, label, svg: rect(0, -17, 34, 34, 'metal') + circle(17, 0, 5, 'ink') })
/** Power connector with 8 pins. */
const power8 = { w: 46, label: 'Power', svg: rect(2, -15, 42, 30, 'hole') + path('M2 0H44M16 -15V15M30 -15V15') }
/** Opening for the fibre, when the connector is inside the case. */
const slot = { w: 40, label: 'PON', svg: path('M40 -8H14a9 9 0 1 0 0 16H24L40 2', 'hole') }
const button = (color = 'metal') => ({ w: 30, label: 'On/Off', svg: circle(15, 0, 14, color) + circle(15, 0, 8) })
const reset = { w: 10, label: '', svg: circle(5, 0, 4, 'ink') }
/** Empty cage for an SFP. */
const sfp = (label) => ({ w: 62, label, svg: rect(0, -16, 62, 32, 'metal') + rect(7, -9, 48, 18, 'hole', 2) })
const usb = { w: 32, label: 'Power', svg: rect(0, -7, 32, 14, 'metal', 6) + path('M8 0H24') }
/** Ports one next to the other, with one label. */
const row = (label, ...ports) => {
  let w = 0
  const svg = ports.map((p) => `<g transform="translate(${(w += p.w) - p.w} 0)">${p.svg}</g>`).join('')
  return { w, label, svg }
}
const space = (w) => ({ w, label: '', svg: '' })

const PON4 = ['Power', 'Alarm', 'PON', 'LAN']
const CALIX4 = ['Power', 'Broadband', 'Service', 'Ethernet']
const LOS4 = ['Power', 'PON', 'LOS', 'LAN']

const rounded = (rx) => (w, h) => rect(0, 0, w, h, 'head', rx)
const zyxelT0 = (w, h) =>
  path(`M36 0H${w - 36}Q${w - 16} 0 ${w - 13} 18L${w} ${h * 0.48}L${w - 6} ${h - 26}Q${w - 8} ${h} ${w - 34} ${h}H34Q8 ${h} 6 ${h - 26}L0 ${h * 0.48}L13 18Q16 0 36 0z`, 'head') +
  path(`M46 14H${w - 46}Q${w - 30} 14 ${w - 28} 30L${w - 16} ${h * 0.48}L${w - 20} ${h - 32}Q${w - 22} ${h - 14} ${w - 42} ${h - 14}H42Q22 ${h - 14} 20 ${h - 32}L16 ${h * 0.48}L28 30Q30 14 46 14z`, 'metal')
const tplink = (w, h) => rect(0, 0, w, h, 'head', 10) + path(`M40 4L4 ${h - 30}M${w - 40} 4L${w - 4} ${h - 30}M4 ${h - 30}H${w - 4}`)

/** The cross and the lines that are only on the V-SOL. */
const cross = times(7, (i) => [0, 14].map((o) => [1, -1].map((s) => circle(150 + s * (62 + i * 12), 128 - i * 13 + o, 2.6, 'ink') + circle(150 + s * (62 + i * 12), 156 + i * 9 + o, 2.6, 'ink')).join('')).join(''))

/** Buttons and lights on the black cover of Ubiquiti. */
const ubiquiti = path('M137 52V72a13 13 0 0 0 26 0V52', 'wave') + path('M136 156H164M142 150L136 156L142 162M158 150L164 156L158 162') + times(4, (i) => path(`M140 ${182 + i * 12}H160`)) + path('M143 245a10 10 0 1 0 14 0M150 238V250')

/**
 * `w` and `h` are the size from the top (at most 400 wide), `top` draws the case and `extra` what is on it. `leds` are
 * the names of the lights and `at` is where they are: [side, distance from the edge]. `ports` are in the order that is
 * seen looking at them, and `side` is the height of that side.
 */
const cases = {
  nokiaArc: {
    w: 300, h: 326, top: rounded(20), leds: PON4, at: ['top', 34], side: 92,
    extra: () => path('M0 96C130 62 262 118 262 326'),
    ports: (lan) => [button(), power(), rj(lan), pon()]
  },
  nokiaBars: {
    w: 300, h: 340, top: rounded(18), leds: ['Power', 'PON', 'Alarm', 'Data'], at: ['right', 34],
    extra: () => grid(26, 24, 17, 5, 11, 60, (x, y, i) => (i % 6 === 5 ? '' : path(`M${x} ${y}V${y + 48}`)))
  },
  nokiaSquare: { w: 320, h: 320, top: rounded(64), leds: PON4, at: ['top', 46], side: 88, ports: () => [button(), power(), rj('orange'), pon()] },
  nokiaVents: {
    w: 380, h: 290, top: rounded(56), leds: ['Power', 'Alarm', 'Connection', 'ETH'], at: ['bottom', 48], gap: 74,
    side: 80,
    extra: () => grid(48, 48, 4, 12, 73, 14, (x, y) => path(`M${x} ${y}H${x + 64}`)),
    ports: () => [pon(), rj(), power()]
  },
  nokiaXgs: { w: 330, h: 330, top: rounded(56), leds: ['Power', 'PON', 'Alarm', 'Data'], at: ['left', 40], side: 84, ports: (lan) => [pon(), rj('metal', lan), reset, power(), button('hole')] },
  cigWide: {
    w: 400, h: 288, top: rounded(14), leds: ['Power', 'Optical', 'LAN', 'Update', 'Alarm', 'POTS'], at: ['top', 18], gap: 26, center: 226, tilt: true, side: 84,
    extra: () => grid(14, 20, 3, 16, 40, 13, (x, y) => path(`M${x} ${y}h32`)) + times(11, (i) => path(`M346 ${20 + i * 13}H386`)) + path('M352 288V176H400') + path('M376 212L388 234H364z'),
    ports: (phone) => [row(phone ? 'GE 1–4' : 'ETH 1–4', rj(), rj(), rj(), rj()), reset, ...(phone ? [row('POTS 1–2', rj11(), rj11())] : []), button('hole'), phone ? power8 : power(), slot]
  },
  cigG25: {
    w: 400, h: 288, top: rounded(18), leds: ['Power', 'Optical', 'LAN', 'Update', 'Alarm', 'POTS'], at: ['top', 26], gap: 50, center: 250, side: 92,
    extra: () => rect(0, 158, 400, 24, 'hole', 0) + path('M0 150H400M0 194H400') + write(24, 176, 15, 'GPON OPTICAL NETWORK TERMINAL G-25E', 'start'),
    ports: () => [row('ETH 1–4', rj(), rj(), rj(), rj()), row('POTS 1–2', rj11(), rj11()), reset, power(), pon('metal')]
  },
  cigRound: { w: 310, h: 296, top: rounded(44), leds: PON4, at: ['top', 34], side: 88, ports: () => [power(), rj(), pon()] },
  cigXgs: { w: 350, h: 300, top: rounded(14), leds: ['Power', 'Alarm', '1G', '10G', 'Optical'], at: ['top', 34], side: 78, ports: (gigabit) => [button(), power(), rj('metal', '10G'), ...(gigabit ? [rj('metal', '1G')] : []), pon()] },
  zteRound: { w: 310, h: 276, top: rounded(38), leds: ['Power', 'LOS', 'PON', 'LAN'], at: ['top', 30], side: 88, ports: (lan) => [power(), rj(lan), pon()] },
  zteStep: { w: 330, h: 320, top: rounded(6), leds: ['Power', 'PON', 'LOS', 'Update', 'LAN'], at: ['bottom', 46], side: 84, extra: () => path('M0 212H330'), logo: ['ZTE', 165, 112, 42], ports: () => [button('red'), power(), rj(), pon()] },
  zteSmall: { w: 290, h: 310, top: rounded(20), leds: LOS4, at: ['top', 150], side: 92, ports: () => [pon(), rj('yellow'), reset, power(), button('red')] },
  zteBumps: {
    w: 350, h: 290, top: rounded(8), leds: ['Power', 'PON', 'LOS', 'Alarm', 'LAN'], at: ['top', 34], side: 84,
    extra: () => grid(44, 120, 6, 4, 50, 40, (x, y, i, j) => circle(x + (j % 2 ? 14 : 0), y, 12, 'metal')),
    ports: () => [reset, button('red'), power(), rj(), pon('metal')]
  },
  zteHoles: {
    w: 300, h: 370, leds: ['Power', 'PON', 'Alarm', 'Update', '10G LAN'], at: ['left', 22],
    top: () => path('M40 0H274a26 26 0 0 1 26 26V344a26 26 0 0 1 -26 26H40Q12 370 12 344Q12 330 0 318V52Q12 40 12 26Q12 0 40 0z', 'head'),
    extra: () => dots(112, 88, 11, 15)
  },
  huawei: { w: 330, h: 276, top: rounded(14), leds: LOS4, at: ['bottom', 42], side: 96, logo: ['HUAWEI', 82, 50, 24], ports: (color, upright) => [button(), power(), rj('yellow'), pon(color, upright)] },
  huaweiPhone: { w: 340, h: 286, top: rounded(14), leds: ['Power', 'PON', 'LOS', 'LAN', 'TEL'], at: ['bottom', 42], side: 88, logo: ['HUAWEI', 82, 50, 24], ports: () => [button(), power(), { ...rj11('TEL'), svg: rect(0, -17, 40, 34, 'blue') + path('M7 10V-4H14V-10H26V-4H33V10z', 'hole') }, rj('yellow'), pon()] },
  huaweiWide: {
    w: 400, h: 314, top: rounded(14), leds: ['Power', 'PON', 'LOS', 'LAN1', 'LAN2', 'LAN3', 'LAN4', 'TEL1', 'TEL2'], at: ['bottom', 40], gap: 41, side: 76, logo: ['HUAWEI', 78, 44, 24],
    extra: () => grid(34, 76, 24, 11, 14, 14, (x, y, i, j) => (i + j > 4 && i + j < 30 ? circle(x + (j % 2) * 7, y, 2.6, 'ink') : '')),
    ports: () => [button(), power(), row('TEL 2–1', rj('blue'), rj('blue')), row('LAN 4–1', rj('yellow'), rj('yellow'), rj('yellow'), rj('yellow'))]
  },
  huaweiXgs: { w: 340, h: 330, top: rounded(36), leds: ['Power', 'PON', 'LOS', 'LAN'], at: ['bottom', 42], side: 92, logo: ['HUAWEI', 170, 164, 32], ports: () => [button(), power(), rj('metal', '10G'), space(70), pon('green', true)] },
  fiberTwist: {
    w: 320, h: 320, top: (w, h) => rect(0, 0, w, h, 'head', 26) + rect(26, 26, w - 52, h - 52, 'metal', 16), side: 104,
    leds: ['', '', ''], at: ['top', 66], extra: () => path('M140 146h30a8 8 0 0 1 8 8v30a8 8 0 0 1 -8 8h-30a8 8 0 0 1 -8 -8v-30a8 8 0 0 1 8 -8zM160 166h30a8 8 0 0 1 8 8v30a8 8 0 0 1 -8 8h-30a8 8 0 0 1 -8 -8v-30a8 8 0 0 1 8 -8z'),
    ports: () => [rj('red'), power(), button()]
  },
  comtrendLines: { w: 340, h: 280, top: rounded(40), leds: ['Power', 'LOS', 'PON', 'LAN'], at: ['bottom', 38], extra: () => times(13, (i) => path(`M14 ${28 + i * 13}H326`)) },
  comtrendSlots: { w: 390, h: 260, top: rounded(16), leds: ['PON', '10G LAN', 'LOS', 'Power'], at: ['top', 26], extra: () => grid(28, 100, 10, 10, 35, 14, (x, y) => path(`M${x} ${y}h22`)) },
  innbox: { w: 330, h: 272, top: rounded(34), leds: ['Power', 'LOS', 'PON', 'LAN'], at: ['bottom', 38], side: 84, logo: ['innbox', 165, 130, 34], ports: () => [power(), reset, rj(), pon()] },
  innboxHoles: {
    w: 400, h: 256, top: rounded(30), leds: ['LAN', 'PON', 'LOS', 'Power'], at: ['top', 24], side: 76,
    extra: () => grid(40, 84, 24, 11, 14, 14, (x, y, i, j) => ((i * 7 + j * 5) % 4 ? circle(x, y, 3.2, 'ink') : '')),
    ports: () => [power(), reset, rj('yellow'), space(150)]
  },
  innboxXgs: {
    w: 390, h: 280, top: rounded(30), leds: [], at: ['top', 24], side: 84,
    ports: () => [button(), power(), reset, space(20), rj('blue', '10G'), space(70)]
  },
  leoxTall: { w: 256, h: 324, top: rounded(12), leds: ['PWR', 'PON', 'LOS', 'LAN'], at: ['bottom', 40], logo: ['LEOX HS', 66, 52, 26] },
  leoxSmall: { w: 330, h: 270, top: rounded(20), leds: [], at: ['top', 30], side: 96, logo: ['LEOX', 165, 146, 38], ports: () => [pon(), rj('yellow'), reset, power()] },
  leoxWide: {
    w: 400, h: 230, top: rounded(8), leds: Array(8).fill(''), at: ['top', 24], gap: 16, center: 300, side: 62, logo: ['LEOX', 350, 206, 26],
    extra: () => grid(20, 50, 8, 9, 42, 14, (x, y, i, j) => path(`M${x + (j % 2) * 14} ${y}h28`)),
    ports: () => [pon(), row('POTS 1–2', rj11(), rj11()), row('LAN 1–4', rj('yellow'), rj('yellow'), rj('yellow'), rj('yellow')), power(), button('red')]
  },
  sercommRound: { w: 330, h: 330, top: rounded(84), leds: [], at: ['top', 30], side: 96, ports: () => [power(), reset, rj('blue'), pon()] },
  sercommDots: { w: 390, h: 252, top: rounded(12), leds: ['Power', 'GPON', 'LAN', 'Upgrade', 'LOS', 'Alarm'], at: ['bottom', 36], extra: () => dots(34, 24, 24, 7) },
  tenda: { w: 390, h: 268, top: rounded(20), leds: ['PWR', 'PON', 'LOS', 'LAN'], at: ['bottom', 40], gap: 40, center: 90, extra: () => dots(36, 118, 24, 3), logo: ['Tenda', 195, 76, 34] },
  tplink: { w: 340, h: 270, top: tplink, leds: LOS4, at: ['bottom', 78], side: 88, logo: ['tp-link', 170, 90, 28], ports: (withButton, ponFirst) => (withButton ? [pon(), reset, rj('orange'), power(), button('hole')] : ponFirst ? [pon(), reset, rj('orange'), power()] : [power(), reset, rj('orange'), pon()]) },
  ubiquiti: { w: 300, h: 300, top: rounded(70), leds: [], at: ['top', 30], side: 84, sideTop: true, extra: () => ubiquiti, ports: (usbPower, lan) => [reset, pon(), rj('metal', lan ?? 'LAN'), ...(usbPower ? [usb] : [])] },
  ubiquitiDisplay: {
    w: 300, h: 300, top: (w, h) => rect(0, 0, w, h, 'head', 70) + rect(24, 24, w - 48, h - 48, '', 50), leds: [], at: ['top', 30], side: 84, sideTop: true,
    extra: () => path('M137 52V72a13 13 0 0 0 26 0V52', 'wave') + rect(62, 104, 176, 104, 'metal', 10) + write(150, 146, 32, '500.558↓') + write(150, 194, 32, '50.739↑'),
    ports: () => [reset, pon(), rj()]
  },
  calixSmall: {
    w: 360, h: 270, top: rounded(4), leds: CALIX4, at: ['right', 24], side: 110,
    extra: () => path('M238 0V270') + circle(322, 232, 4, 'ink'),
    fins: true,
    ports: () => [pon('green', true), power(), space(50), rj('yellow')]
  },
  calixFrame: {
    w: 350, h: 300, top: (w, h) => rect(0, 0, w, h, 'head', 26) + rect(26, 26, w - 52, h - 52, 'metal', 10), leds: (phone) => (phone ? [...CALIX4, 'Phone'] : CALIX4), at: ['right', 52], side: 96,
    extra: () => [13, 287].map((y) => times(17, (i) => path(`M${32 + i * 18} ${y - 4}v8`))).join('') + [13, 337].map((x) => times(13, (i) => path(`M${x - 4} ${42 + i * 18}h8`))).join(''),
    ports: (phone) => phone && [row('Power', power(), power8), reset, rj('yellow'), rj11('Phone'), pon()]
  },
  adtran610: { w: 320, h: 300, top: (w, h) => rect(0, 0, w, h, 'head', 30) + rect(40, 62, w - 80, h - 120, '', 16), leds: LOS4, at: ['top', 24], side: 88, logo: ['Adtran', 160, 168, 34], ports: (withReset) => [pon(), rj('orange'), ...(withReset ? [reset] : []), power(), button('hole')] },
  adtran620: { w: 350, h: 290, top: (w, h) => rect(0, 0, w, h, 'head', 22) + rect(32, 26, w - 64, h - 88, '', 14), leds: ['', '', '', ''], at: ['bottom', 30], gap: 18 },
  adtran621x: { w: 370, h: 290, top: rounded(34), leds: ['', '', '', ''], at: ['bottom', 30], gap: 18 },
  adtran630: { w: 350, h: 300, top: rounded(20), leds: (lan) => [lan, 'Alarm', 'Optical', 'Power'], at: ['top', 34], side: 80, logo: ['Adtran', 175, 264, 30], ports: (lan) => [pon(), rj('metal', lan), space(70), reset, power()] },
  kaon: { w: 330, h: 326, top: rounded(36), leds: ['', '', '', ''], at: ['bottom', 30], gap: 26 },
  fsSmall: { w: 360, h: 220, top: rounded(44), leds: [], at: ['top', 30], extra: () => dots(54, 62, 19, 9), logo: ['FS', 180, 38, 24] },
  vsolCross: { w: 300, h: 290, top: rounded(18), leds: ['SYS', 'PON', 'LOS', 'LAN2', 'LAN1'], at: ['bottom', 34], side: 96, extra: () => cross, logo: ['V·SOL', 150, 152, 30], ports: () => [pon('blue'), row('LAN 1  LAN 2', rj('yellow'), rj('blue')), reset, power()] },
  zyxelT0: { w: 350, h: 310, top: zyxelT0, leds: ['', '', '', ''], at: ['top', 38], side: 84, logo: ['ZYXEL', 175, 168, 36], ports: (lan) => [reset, pon('green', true), rj('yellow', lan), space(50), power(), button()] },
  zyxelT1: { w: 290, h: 320, top: rounded(36), leds: LOS4, at: ['top', 34], side: 88, extra: () => rect(96, 120, 98, 98, 'metal', 28), logo: ['ZYXEL', 145, 177, 25], ports: () => [pon('green', true), rj('yellow', '2.5G'), reset, power(), button('hole')] },
  zyxelSmall: {
    w: 290, h: 310, top: rounded(36), leds: LOS4, at: ['right', 30], side: 92, logo: ['ZYXEL', 130, 168, 34],
    extra: () => grid(36, 268, 19, 3, 12, 10, (x, y) => circle(x, y, 2.4, 'ink')),
    ports: () => [pon(), rj('yellow'), reset, power(), button()]
  },
  zyxelWide: {
    w: 400, h: 280, top: rounded(8), leds: ['', '', '', '1', '2', '3', '4', '', '1', '2', '1', '2'], at: ['bottom', 56], gap: 26, logo: ['ZyXEL', 200, 190, 28],
    extra: () => path('M36 0V280M364 0V280') + times(12, (i) => path(`M48 ${16 + i * 12}H352`)) + write(161, 264, 12, 'LAN') + write(278, 264, 12, 'Phone') + write(330, 264, 12, 'USB')
  },
  freeStick: {
    w: 170, h: 420, leds: [], at: ['top', 30],
    top: () => path('M85 90C85 50 120 50 120 0M85 90C85 60 60 50 60 0', 'cable') + rect(0, 80, 170, 300, 'head', 8) + rect(58, 380, 54, 34, 'metal') + rect(70, 396, 30, 24, 'blue', 2),
    extra: () => grid(24, 104, 7, 11, 20, 24, (x, y) => path(`M${x} ${y}v14`))
  },
  freeBox: { w: 400, h: 236, top: rounded(14), leds: [], at: ['top', 30], side: 70, ports: () => [sfp('Fiber'), power('Power in'), space(20), power('Power out'), sfp('Box')] }
}

/** The device of each drawing, with its case and the options for the ports. */
export const onts = {
  'adtran-sdx-611': { box: 'adtran610', title: 'Adtran SDX 611' },
  'adtran-sdx-611q': { box: 'adtran610', title: 'Adtran SDX 611Q', options: [true] },
  'adtran-sdx-621': { box: 'adtran620', title: 'Adtran SDX 621' },
  'adtran-sdx-621i': { box: 'adtran620', title: 'Adtran SDX 621i' },
  'adtran-sdx-621x': { box: 'adtran621x', title: 'Adtran SDX 621X' },
  'adtran-sdx-631': { box: 'adtran630', title: 'Adtran SDX 631', options: ['10GE'] },
  'adtran-sdx-631q': { box: 'adtran630', title: 'Adtran SDX 631q', options: ['2.5GE'] },
  'alcatel-lucent-i-010g-v': { box: 'nokiaBars', title: 'Alcatel-Lucent I-010G-V' },
  'alcatel-lucent-i-240g-d': { box: 'cigWide', title: 'Alcatel-Lucent I-240G-D', logo: ['Alcatel-Lucent', 76, 254, 17] },
  'calix-801gt': { box: 'calixSmall', title: 'Calix GigaPoint 801GT' },
  'calix-801gv2': { box: 'calixSmall', title: 'Calix GigaPoint 801Gv2' },
  'calix-gp1000g': { box: 'calixFrame', title: 'Calix GP1000G' },
  'calix-gp1100g': { box: 'calixFrame', title: 'Calix GP1100G', options: [true] },
  'cig-g-25e': { box: 'cigG25', title: 'CIG G-25E' },
  'cig-g-97cm': { box: 'zteRound', title: 'CIG G-97CM' },
  'cig-g-97cp': { box: 'cigRound', title: 'CIG G-97CP' },
  'cig-g-97x2': { box: 'cigWide', title: 'CIG G-97X2', options: [true] },
  'cig-xe-99c': { box: 'cigXgs', title: 'CIG XE-99C', options: [true] },
  'cig-xg-99c': { box: 'cigXgs', title: 'CIG XG-99C' },
  'comtrend-grg-4284': { box: 'comtrendLines', title: 'Comtrend GRG-4284' },
  'comtrend-grg-4362': { box: 'comtrendSlots', title: 'Comtrend GRG-4362' },
  'free-f-mdconu3a': { box: 'freeStick', title: 'Free/Iliad F-MDCONU3A' },
  'free-f-mdconu5a': { box: 'freeBox', title: 'Free/Iliad F-MDCONU5A' },
  'free-p-mdonu4b': { box: 'freeBox', title: 'Free Pro P-MDONU4B' },
  'fs-onu1710-1g': { box: 'fsSmall', title: 'FS.com ONU1710-1G' },
  'genexis-g2110c': { box: 'fiberTwist', title: 'FiberTwist G2110C' },
  'genexis-g2110c-2.5g': { box: 'fiberTwist', title: 'FiberTwist G2110C-2.5G' },
  'genexis-xgs2110': { box: 'fiberTwist', title: 'FiberTwist XGS2110' },
  'genexis-xgs2110-2.5g': { box: 'fiberTwist', title: 'FiberTwist XGS2110-2.5G' },
  'huawei-eg8010h': { box: 'huawei', title: 'Huawei EG8010H', options: ['green', true] },
  'huawei-eg8010n': { box: 'huawei', title: 'Huawei EG8010N', options: ['green'] },
  'huawei-hg8010h': { box: 'huawei', title: 'Huawei HG8010H', options: ['green'] },
  'huawei-hg8110h': { box: 'huaweiPhone', title: 'Huawei HG8110H' },
  'huawei-hg8240h': { box: 'huaweiWide', title: 'Huawei HG8240H' },
  'huawei-hg8310m': { box: 'huawei', title: 'Huawei HG8310M', options: ['blue'] },
  'huawei-hn8010ts': { box: 'huaweiXgs', title: 'Huawei HN8010Ts' },
  'iskratel-innbox-g23': { box: 'innbox', title: 'Iskratel Innbox G23' },
  'iskratel-innbox-g23-plus': { box: 'innboxHoles', title: 'Iskratel Innbox G23+' },
  'iskratel-innbox-x24': { box: 'innboxXgs', title: 'Iskratel Innbox X24' },
  'kaon-pm1191': { box: 'kaon', title: 'KAON PM1191' },
  'leox-lxt-010g-d': { box: 'leoxSmall', title: 'LEOX LXT-010G-D' },
  'leox-lxt-010h-d': { box: 'leoxTall', title: 'LEOX LXT-010H-D' },
  'leox-lxt-240g-c1': { box: 'leoxWide', title: 'LEOX LXT-240G-C1' },
  'nokia-g-010g-a': { box: 'nokiaBars', title: 'Nokia G-010G-A' },
  'nokia-g-010g-d': { box: 'nokiaSquare', title: 'Nokia G-010G-D' },
  'nokia-g-010g-p': { box: 'nokiaVents', title: 'Nokia G-010G-P' },
  'nokia-g-010g-q': { box: 'nokiaArc', title: 'Nokia G-010G-Q', options: ['yellow'] },
  'nokia-g-010g-r': { box: 'nokiaArc', title: 'Nokia G-010G-R', options: ['yellow'] },
  'nokia-g-010g-t': { box: 'nokiaArc', title: 'Nokia G-010G-T', options: ['orange'] },
  'nokia-xs-010g-q': { box: 'nokiaXgs', title: 'Nokia XS-010G-Q', logo: ['NOKIA', 225, 270, 26], options: ['2.5G'] },
  'nokia-xs-010x-q': { box: 'nokiaXgs', title: 'Nokia XS-010X-Q', options: ['10G'] },
  'nokia-xs-010x-r': { box: 'nokiaXgs', title: 'Nokia XS-010X-R', logo: ['NOKIA', 225, 270, 26], options: ['10G'] },
  'sercomm-fg1000b': { box: 'sercommRound', title: 'Sercomm FG1000B' },
  'sercomm-fg1000r': { box: 'sercommDots', title: 'Sercomm FG1000R' },
  'tenda-hg1': { box: 'tenda', title: 'Tenda HG1' },
  'tp-link-xz000-g3': { box: 'tplink', title: 'TP-Link XZ000-G3' },
  'tp-link-xz000-g7': { box: 'tplink', title: 'TP-Link XZ000-G7', options: [false, true] },
  'tp-link-xz005-g6': { box: 'tplink', title: 'TP-Link XZ005-G6', options: [true] },
  'ufiber-loco': { box: 'ubiquiti', title: 'UFiber Loco', options: [true] },
  'ufiber-nano': { box: 'ubiquitiDisplay', title: 'UFiber Nano' },
  'ufiber-wave': { box: 'ubiquiti', title: 'Wave Fiber ONU', options: [false, '2.5G'] },
  'ufiber-xgs': { box: 'ubiquiti', title: 'UISP Fiber XGS', options: [true, '10G'] },
  'vsol-v2802rh': { box: 'vsolCross', title: 'V-SOL V2802RH' },
  'zte-f2801s': { box: 'zteHoles', title: 'ZTE F2801S' },
  'zte-f401': { box: 'zteBumps', title: 'ZTE F401' },
  'zte-f6005': { box: 'zteRound', title: 'ZTE F6005', options: ['yellow'], logo: ['ZTE', 155, 158, 44] },
  'zte-f6005v3': { box: 'zteStep', title: 'ZTE F6005v3' },
  'zte-f601': { box: 'zteSmall', title: 'ZTE F601 v9' },
  'zyxel-pm3100-t0': { box: 'zyxelT0', title: 'Zyxel PM3100-T0', options: ['1G'] },
  'zyxel-pm5100-t0': { box: 'zyxelT0', title: 'Zyxel PM5100-T0', options: ['2.5G'] },
  'zyxel-pm5100-t1': { box: 'zyxelT1', title: 'Zyxel PM5100-T1' },
  'zyxel-pm7300-t0': { box: 'zyxelT0', title: 'Zyxel PM7300-T0', options: ['10G'] },
  'zyxel-pmg1005-t20b': { box: 'zyxelSmall', title: 'Zyxel PMG1005-T20B' },
  'zyxel-pmg1005-t20c': { box: 'zyxelSmall', title: 'Zyxel PMG1005-T20C' },
  'zyxel-pmg5318': { box: 'zyxelWide', title: 'Zyxel PMG5318' }
}

/** The lights, with their names. The one of the alarm is off. */
function lights(names, [edge, distance], { w, h, gap = 54, center, tilt }) {
  const upright = edge === 'left' || edge === 'right'
  const middle = center ?? (upright ? h : w) / 2
  const step = upright ? 36 : gap
  return names
    .map((name, i) => {
      const along = middle + (i - (names.length - 1) / 2) * step
      const color = /alarm|los/i.test(name) ? 'metal' : 'green'
      if (edge === 'left') return circle(distance, along, 5, color) + write(distance + 14, along + 5, 14, name, 'start')
      if (edge === 'right') return circle(w - distance, along, 5, color) + write(w - distance - 14, along + 5, 14, name, 'end')
      const y = edge === 'top' ? distance : h - distance
      // names that do not fit next to each other
      if (tilt) return circle(along, y, 5, color) + `<g transform="translate(${along + 5} ${y + 16}) rotate(-55)">${write(0, 0, 14, name, 'end')}</g>`
      return circle(along, y, 5, color) + write(along, y + 22, 13, name)
    })
    .join('')
}

const GAP = 36

/** The side with the ports, at the same distance from each other. */
function portSide(box, ports) {
  const { w, side } = box
  const room = ports.reduce((sum, p) => sum + p.w, 0)
  const gaps = ports.length - 1
  // the ports are smaller when there are many
  const scale = Math.min(1, (w - 40) / (room + gaps * 12))
  const gap = Math.min(34, ((w - 40) / scale - room) / gaps)
  let x = (w / scale - room - gap * gaps) / 2
  const y = side / 2 + (box.sideTop ? 8 : 0)
  let content = box.sideTop
    ? path(`M0 30Q6 0 60 0H${w - 60}Q${w - 6} 0 ${w} 30z`, 'hole') + path(`M0 30H${w}Q${w - 4} ${side} ${w - 50} ${side}H50Q4 ${side} 0 30z`, 'head')
    : rect(0, 0, w, side, 'head', 12)
  if (box.fins) content += times(Math.floor((w - 20) / 12), (i) => path(`M${14 + i * 12} 0V14M${14 + i * 12} ${side - 14}V${side}`))
  for (const port of ports) {
    content += `<g transform="translate(${x * scale} ${y}) scale(${scale})">${port.svg}</g>`
    // no space for the longest one among small ports
    if (port.label && ((32 + gap) * scale > 46 || port.label !== 'On/Off')) content += write((x + port.w / 2) * scale, side + 20, Math.max(11, 14 * scale), port.label)
    x += port.w + gap
  }
  return content
}

/** The views one below the other, and the space that they take. */
function stack(name) {
  const device = onts[name]
  if (!device) throw new Error(`There is no drawing of ${name}`)
  const box = cases[device.box]
  const options = device.options ?? []
  const { w, h } = box
  const logo = device.logo ?? box.logo
  const ports = box.ports?.(...options)
  let content = box.top(w, h) + (box.extra?.() ?? '') + lights(typeof box.leds === 'function' ? box.leds(...options) : box.leds, box.at, box) + (logo ? write(...logo.slice(1), logo[0]) : '')
  if (ports) content += `<g transform="translate(0 ${h + GAP})">${portSide(box, ports)}</g>`
  return { content, ports: !!ports, width: w, height: ports ? h + GAP + box.side + 26 : h }
}

const paint = (c) => `
.ont-drawing rect,.ont-drawing path,.ont-drawing circle{fill:none;stroke:${c.line};stroke-width:3;stroke-linejoin:round;stroke-linecap:round}
.ont-drawing text{fill:${c.line};stroke:none;font-weight:600;text-anchor:middle}
.ont-drawing .start{text-anchor:start}
.ont-drawing .end{text-anchor:end}
.ont-drawing .metal{fill:${c.metal}}
.ont-drawing .head{fill:${c.head}}
.ont-drawing .hole{fill:${c.hole}}
.ont-drawing .ink{fill:${c.line};stroke:none}
.ont-drawing .green{fill:#11b584}
.ont-drawing .blue{fill:#2c84fa}
.ont-drawing .yellow{fill:#f7d12e}
.ont-drawing .orange{fill:#f7843c}
.ont-drawing .red{fill:#e94c4c}
.ont-drawing .wave{stroke-width:6}
.ont-drawing .cable{stroke-width:8}`

export const ontCaption = (name) => `${onts[name].title}: top${stack(name).ports ? ' and side of the ports' : ''}`

/** The drawing for a page, with the same CSS variables as the one of the SFP sticks. */
export function ontDrawing(name) {
  const { content, width, height } = stack(name)
  return `<svg class="ont-drawing" viewBox="-4 -4 ${width + 8} ${height + 8}" role="img" aria-label="${escape(ontCaption(name))}"><style>${paint(deviceColors.page)}</style>${content}</svg>`
}

/** Drawing used by a page, if there is one. */
export const pageOnt = (source) => /<OntDrawing\b[^>]*?\sname="([^"]+)"/.exec(source)?.[1]

/** The drawing in an area of an image, with the colours of `ontStyle`. */
export function ontGroup(name, area) {
  const { content, width, height } = stack(name)
  const scale = Math.min(area.w / width, area.h / height)
  return `<g class="ont-drawing" transform="translate(${area.x + (area.w - width * scale) / 2} ${area.y + (area.h - height * scale) / 2}) scale(${scale})">${content}</g>`
}
export const ontStyle = paint(deviceColors.image)
