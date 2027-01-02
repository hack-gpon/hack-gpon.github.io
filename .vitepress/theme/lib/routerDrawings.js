/*
 * Cases of the routers and of the devices with an SFP cage, for `ontDrawings.js`: the same fields as the ones of the ONTs,
 * and `view` is the name of what is drawn. They follow photos and manuals, but the sizes are not exact.
 */
import { button, circle, dots, grid, path, pon, power, rect, reset, rj, rj11, row, sfp, space, times, usb, write } from './deviceParts.js'

const named = (port, label) => ({ ...port, label })
const colored = (port, color) => ({ ...port, svg: port.svg.replace('metal', color) })
const usbPort = (label = 'USB') => named({ ...usb, svg: rect(0, -8, 32, 16, 'metal', 2) + rect(5, -3, 22, 6, 'blue', 1) }, label)
const phone = (label) => colored(rj11(label), 'green')
/** A button as small as its hole. */
const small = (label) => ({ w: 14, label, svg: circle(7, 0, 6, 'metal') })
const lan = (color, n) => times(n, () => '.').split('').map(() => rj(color))
/** Cages one above the other. */
const cages = (label, columns) => ({ w: columns * 62, label, svg: grid(0, 0, columns, 2, 62, 32, (x, y) => `<g transform="translate(${x} ${y - 16})">${sfp('').svg}</g>`) })
const antenna = (x, y, h, lean = 0) => path(`M${x - 8} ${y}L${x - 6 + lean} ${y - h}H${x + 6 + lean}L${x + 8} ${y}z`, 'metal')
const rounded = (rx) => (w, h) => rect(0, 0, w, h, 'head', rx)

/** Ports one below the other on the back of a tower, each with its name on the left. */
function column(ports, x, y, h) {
  const gap = 10
  const scale = Math.min(0.8, h / (ports.reduce((sum, p) => sum + p.w + gap, 0) - gap))
  let down = y
  return ports
    .map((p) => {
      const top = down
      down += (p.w + gap) * scale
      return `<g transform="translate(${x} ${top}) rotate(90) scale(${scale})">${p.svg}</g>` + write(x - 24, top + (p.w * scale) / 2 + 4, 12, p.label, 'end')
    })
    .join('')
}

/** The towers of TP-Link: front with the lights, and back with the ports. */
const tower = (w, h, ports, lights, old) =>
  rect(0, 0, 180, h, 'head', 22) +
  (old ? '' : path('M12 22Q90 34 168 22')) +
  rect(83, h * 0.48, 14, h * 0.44, 'metal', 7) +
  times(lights, (i) => circle(90, h * 0.48 + 14 + (i * (h * 0.44 - 28)) / (lights - 1), 3, 'ink')) +
  (old ? '' : write(90, 120, 22, 'tp-link')) +
  rect(210, 0, 180, h, 'head', 22) +
  path(`M238 ${h}V74Q238 58 254 58H346Q362 58 362 74V${h}`, 'hole') +
  column(ports, 336, 72, h - 88)

const screws = (w, h) => circle(14, h / 2, 4, 'ink') + circle(w - 14, h / 2, 4, 'ink')

export const routerCases = {
  tplinkTower: { w: 390, h: 470, top: tower, leds: [], at: ['top', 0], view: 'front and back' },
  /** Standing case with a dark strip for the lights. The cage is above the ports, under a cover. */
  zyxelStand: {
    w: 400, h: 270, top: (w, h) => path('M70 268V286H50M330 268V286H350M50 286H350') + rect(0, 0, w, h, 'head', 30) + path('M2 36H398V58H2z', 'hole') + times(8, (i) => circle(95 + i * 30, 47, 4, 'green')),
    leds: [], at: ['top', 0], logo: ['ZYXEL', 200, 156, 30], side: 90, view: 'front and side of the ports',
    ports: () => [row('Phone 1–2', phone(), phone()), space(6), row('WAN and LAN 1–4', rj('blue'), ...lan('yellow', 4)), power(), reset, button(), named(sfp(), 'SFP, behind')]
  },
  zteStand: {
    w: 400, h: 300, top: (w, h) => path('M70 298V314M330 298V314') + rect(0, 0, w, h, 'head', 34), leds: Array(8).fill(''), at: ['top', 36], gap: 34, side: 84,
    extra: () => grid(30, 150, 25, 10, 14, 13, (x, y, i, j) => (i + j > 6 ? circle(x, y, 2.4, 'ink') : '')), view: 'front and side of the ports',
    ports: () => [row('Phone 1–2', phone(), phone()), { ...usbPort(), w: 16, svg: `<g transform="translate(8 -16) rotate(90)">${usbPort().svg}</g>` }, rj('blue', 'WAN'), row('LAN 1–4', ...lan('yellow', 4)), power(), reset, button(), named(sfp(), 'SFP, behind')]
  },
  /** Two antennas on the back corners. */
  zteAntennas: {
    w: 400, h: 400, leds: Array(11).fill(''), at: ['bottom', 50], gap: 28, side: 86,
    top: () => antenna(70, 170, 168, -26) + antenna(330, 170, 168, 26) + rect(20, 170, 360, 230, 'head', 16),
    ports: () => [named(pon('metal'), 'PON'), row('LAN 4–1', ...lan('yellow', 4)), rj11('Phone'), power(), button('red')]
  },
  zteFour: {
    w: 400, h: 390, leds: Array(10).fill(''), at: ['bottom', 40], gap: 30, side: 86,
    top: () => antenna(24, 210, 190) + antenna(376, 210, 190) + antenna(110, 190, 180) + antenna(290, 190, 180) + rect(40, 190, 320, 200, 'head', 24),
    ports: () => [rj11('TEL'), row('LAN 1–4', ...lan('yellow', 4)), reset, usbPort(), power(), button('red')]
  },
  yotc: {
    w: 320, h: 460, leds: Array(9).fill(''), at: ['bottom', 30], gap: 22,
    top: () => antenna(40, 240, 236) + antenna(280, 240, 236) + rect(0, 240, 320, 220, 'head', 16),
    extra: () => dots(34, 268, 19, 10)
  },
  t3: {
    w: 400, h: 290, leds: ['', '', '', '', '', '', '', '', '', '', ''], at: ['top', 50], gap: 24, side: 84, view: 'front and side of the ports',
    top: (w, h) => rect(10, 0, 380, h - 24, 'head', 36) + path(`M0 ${h - 14}Q200 ${h - 34} 400 ${h - 14}V${h}H0z`, 'metal'),
    ports: () => [small('WPS'), usbPort(), row('LAN 4–2, 2.5G LAN 1', ...lan('yellow', 4)), reset, rj11('TEL'), power(), button()]
  },
  /** Round, with the display on the top and the ports in an opening. */
  freePop: {
    w: 360, h: 360, leds: [], at: ['top', 0], side: 100,
    top: () => circle(180, 180, 178, 'head') + circle(180, 180, 150) + rect(96, 244, 168, 46, 'hole', 23) + circle(238, 267, 14, 'metal'),
    ports: () => [rj11('DSL'), sfp('Fibre'), rj('yellow', '1G'), rj('metal', '1G'), rj('metal', '2.5G'), rj11('TEL')]
  },
  sagemcomSquare: {
    w: 360, h: 330, leds: [], at: ['top', 0],
    top: (w, h) => rect(0, 0, w, h, 'head', 60) + rect(44, 36, w - 88, h - 84, 'metal', 20), extra: () => grid(64, 54, 17, 14, 14.5, 14.5, (x, y, i, j) => (Math.abs(i - 8) < 3 && Math.abs(j - 6.5) < 2 ? '' : circle(x, y, 3.4, 'ink'))) + times(4, (i) => circle([148, 166, 194, 212][i], 308, 4, 'green'))
  },
  sagemcomSlab: {
    w: 390, h: 280, top: rounded(20), leds: [], at: ['top', 0], side: 76, logo: ['SAGEMCOM', 76, 262, 18],
    extra: () => grid(20, 20, 26, 11, 14, 20, (x, y, i, j) => path(`M${x + (j % 2) * 5} ${y}l6 6`)),
    ports: () => [rj11('TEL'), row('LAN', ...lan('yellow', 4)), reset, power(), button()]
  },
  fritz: {
    w: 400, h: 300, leds: [], at: ['top', 0], logo: ['FRITZ!Box', 70, 270, 24],
    top: () => path('M30 4H370L398 250Q400 298 370 298H30Q0 298 2 250z', 'head') + path('M48 4H352L358 74H42z', 'red') + times(5, (i) => path(`M${52 - i} ${18 + i * 11}H${348 + i}`)),
    extra: () => times(5, (i) => path(`M${216 + i * 34} 200V236`) + circle(216 + i * 34, 184, 5, 'green')), view: 'top'
  },
  fritzStand: {
    w: 400, h: 260, leds: [], at: ['top', 0], logo: ['FRITZ!Box', 78, 52, 24],
    top: () => rect(0, 0, 400, 260, 'head', 16) + path('M240 2H384Q398 2 398 18V22H262z', 'red') + path('M0 218H400'),
    extra: () => times(5, (i) => path(`M330 ${62 + i * 32}H356`) + circle(372, 62 + i * 32, 5, 'green')), view: 'front'
  },
  keenetic: {
    w: 400, h: 410, leds: Array(4).fill(''), at: ['bottom', 50], gap: 36, logo: ['KEENETIC', 200, 236, 26],
    top: () => antenna(24, 300, 200) + antenna(376, 300, 200) + antenna(110, 190, 186) + antenna(290, 190, 186) + path('M70 190H330L372 232V368L330 410H70L28 368V232z', 'head'),
    extra: () => grid(66, 268, 20, 4, 14, 14, (x, y) => circle(x, y, 2.6, 'ink'))
  },
  mikrotikDesk: {
    w: 400, h: 230, leds: [], at: ['top', 0], side: 78, logo: ['MikroTik', 76, 210, 26],
    top: () => times(14, (i) => rect(14 + i * 27, 0, 15, 24, 'hole', 2)) + path('M0 14H400V90H376V150H400V230H0V150H24V90H0z', 'head'),
    ports: () => [reset, power(), sfp('SFP+'), usbPort(), row('Ethernet 1–8', ...lan('metal', 8))]
  },
  mikrotikSmall: { w: 360, h: 290, top: rounded(6), leds: [], at: ['top', 0], side: 90, extra: () => grid(28, 120, 23, 9, 13.5, 13.5, (x, y, i, j) => circle(x + (j % 2) * 6, y, 3.4, 'ink')) + times(21, (i) => circle(40 + i * 14, 20, 2.4, 'ink')), ports: () => [rj('metal', 'ETH'), row('SFP+ 1–4', sfp(), sfp(), sfp(), sfp())] },
  rack: {
    w: 400, h: 150, top: rounded(6), leds: [], at: ['top', 0], side: 66, extra: () => screws(400, 150) + times(28, (i) => path(`M${38 + i * 12} 132l8 -10`)),
    ports: (model) =>
      ({
        ccr2004: () => [cages('SFP28', 1), row('SFP+ 1–12', ...Array(12).fill(sfp())), rj('metal', 'ETH')],
        ccr2116: () => [cages('SFP+', 2), row('Ethernet 1–12', ...lan('metal', 12)), rj('metal', 'ETH'), usbPort('')],
        es16: () => [space(90), cages('SFP+ 1–12', 6), row('10G 13–16', ...lan('metal', 4))],
        us6: () => [space(60), rj('metal', 'Console'), row('10G PoE', ...lan('metal', 4)), row('SFP+', sfp(), sfp()), reset]
      })[model]()
  },
  converter: {
    w: 300, h: 250, top: rounded(4), leds: [], at: ['top', 0], side: 92,
    ports: (sfpLabel, lanLabel) => [named(sfp(), sfpLabel), { w: 44, label: '', svg: grid(10, -14, 2, 3, 24, 14, (x, y) => circle(x, y, 4, 'green')) }, rj('metal', lanLabel)]
  },
  bananaBox: {
    w: 400, h: 210, top: rounded(6), leds: [], at: ['top', 0], side: 84, logo: ['BPI-R4', 200, 112, 30],
    extra: () => times(9, (i) => path(`M30 ${20 + i * 21}H${i > 2 && i < 6 ? 130 : 370}`) + (i > 2 && i < 6 ? path(`M270 ${20 + i * 21}H370`) : '')) ,
    ports: () => [{ ...usbPort(), w: 16, svg: `<g transform="translate(8 -16) rotate(90)">${usbPort().svg}</g>` }, row('SFP+', sfp(), sfp()), row('Ethernet', ...lan('metal', 4)), power('DC'), named({ w: 24, svg: rect(0, -6, 24, 12, 'metal', 6) }, 'USB-C')]
  },
  /** A board without a case. */
  bananaBoard: {
    w: 400, h: 290, top: rounded(8), leds: [], at: ['top', 0], side: 70, view: 'board and side of the ports', logo: ['BPI-R3', 270, 180, 22],
    extra: () => [[14, 14], [386, 14], [14, 200], [386, 200]].map(([x, y]) => circle(x, y, 7, 'metal')).join('') + rect(210, 90, 66, 62, 'hole') + rect(300, 60, 50, 44, 'hole') + rect(116, 30, 30, 90, 'metal') +
      rect(14, 244, 36, 46, 'metal', 2) + rect(58, 236, 20, 54, 'metal', 2) + rect(86, 180, 42, 110, 'metal', 2) + rect(132, 180, 42, 110, 'metal', 2) + rect(184, 236, 40, 54, 'metal', 2) + rect(232, 236, 154, 54, 'metal', 2),
    ports: () => [power('DC'), { ...usbPort(), w: 16, svg: `<g transform="translate(8 -16) rotate(90)">${usbPort().svg}</g>` }, row('SFP', sfp(), sfp()), rj('metal', 'WAN'), row('LAN', ...lan('metal', 4))]
  },
  omnia: {
    w: 400, h: 400, leds: [], at: ['top', 0], view: 'top and front', side: 64,
    top: () => antenna(20, 260, 236) + antenna(380, 260, 236) + antenna(130, 180, 160) + antenna(270, 180, 160) + rect(30, 180, 340, 220, 'head', 6) + path('M200 268L220 280V304L200 316L180 304V280z', 'metal'),
    ports: () => [usbPort(), ...Array(12).fill({ w: 10, label: '', svg: circle(5, 0, 4, 'green') }), small('Reset')]
  }
}

const vx830 = () => [small('Wi-Fi'), small('WPS'), phone('Phone 1'), phone('Phone 2'), rj('orange', 'LAN 1'), rj('orange', 'LAN 2'), rj('orange', 'LAN 2.5G'), rj('blue', 'WAN 2.5G'), usbPort(), sfp('SFP'), button(), power(), rj11('DSL')]

/** The devices of the pages in `router` and `sfp-cage`. */
export const routers = {
  'avm-fritzbox-5530': { box: 'fritz', title: 'FRITZ!Box 5530 Fiber' },
  'avm-fritzbox-5590': { box: 'fritzStand', title: 'FRITZ!Box 5590 Fiber' },
  'banana-pi-r3': { box: 'bananaBoard', title: 'Banana Pi BPI-R3' },
  'banana-pi-r4': { box: 'bananaBox', title: 'Banana Pi BPI-R4 in its metal case' },
  'digitus-dn-82211': { box: 'converter', title: 'DIGITUS DN-82211', options: ['SFP+', '10G'], logo: ['DIGITUS', 150, 130, 30] },
  'fiberethernet-2.5g': { box: 'converter', title: 'FiberEthernet 2.5G Media Converter', options: ['SFP', 'RJ45'], logo: ['2.5G Media Converter', 150, 130, 22] },
  'free-box-pop': { box: 'freePop', title: 'Freebox Pop' },
  'keenetic-hero': { box: 'keenetic', title: 'Keenetic Hero' },
  'mikrotik-ccr2004': { box: 'rack', title: 'MikroTik CCR2004-1G-12S+2XS', options: ['ccr2004'], logo: ['MikroTik', 200, 80, 30] },
  'mikrotik-ccr2116': { box: 'rack', title: 'MikroTik CCR2116-12G-4S+', options: ['ccr2116'], logo: ['MikroTik', 200, 80, 30] },
  'mikrotik-crs305': { box: 'mikrotikSmall', title: 'MikroTik CRS305-1G-4S+IN' },
  'mikrotik-rb5009': { box: 'mikrotikDesk', title: 'MikroTik RB5009' },
  'sagemcom-5655v2': { box: 'sagemcomSlab', title: 'Sagemcom F@st 5655v2' },
  'sagemcom-5684s': { box: 'sagemcomSquare', title: 'Sagemcom F@st 5684S' },
  't3-t723': { box: 't3', title: 'T3 Technology T723' },
  'tp-link-vb430v': { box: 'tplinkTower', title: 'TP-Link VB430v', options: [vx830(), 9] },
  'tp-link-vx800v': { box: 'tplinkTower', title: 'TP-Link VX800v', options: [[rj11('DSL'), phone('Phone 1'), phone('Phone 2'), rj('orange', 'LAN 1'), rj('orange', 'LAN 2'), rj('blue', 'WAN 2.5G'), small('Reset'), small('WPS'), sfp('SFP'), usbPort(), button(), power()], 10, true] },
  'tp-link-vx830v': { box: 'tplinkTower', title: 'TP-Link VX830v', options: [vx830(), 9] },
  'tp-link-xb432v': { box: 'tplinkTower', title: 'TP-Link XB432v', options: [[small('Wi-Fi'), small('WPS'), phone('TEL 1'), phone('TEL 2'), rj('orange', 'LAN 1'), rj('orange', 'LAN 2'), rj('orange', 'LAN 2.5G'), rj('blue', 'WAN 2.5G'), usbPort(), button(), power(), pon()], 9] },
  'tp-link-xx800v': { box: 'tplinkTower', title: 'TP-Link XX800v', options: [[small('Wi-Fi'), small('WPS'), phone('Phone 1'), phone('Phone 2'), rj('blue', 'WAN 2.5G'), rj('yellow', 'LAN 1'), rj('yellow', 'LAN 2'), rj('yellow', 'LAN 3'), usbPort(), button(), power(), pon()], 9] },
  'turris-omnia': { box: 'omnia', title: 'Turris Omnia' },
  'ubiquiti-es-16-xg': { box: 'rack', title: 'Ubiquiti EdgeSwitch ES-16-XG', options: ['es16'], logo: ['EdgeSwitch', 200, 80, 30] },
  'ubiquiti-us-xg-6poe': { box: 'rack', title: 'Ubiquiti UniFi US-XG-6POE', options: ['us6'], logo: ['UniFi', 200, 80, 30] },
  'yotc-m2-2050-g40': { box: 'yotc', title: 'YOTC M2-2050-G40' },
  'zte-f660': { box: 'zteAntennas', title: 'ZTE F660' },
  'zte-f670lv9': { box: 'zteFour', title: 'ZTE F670L v9' },
  'zte-h6645p': { box: 'zteStand', title: 'ZTE H6645P' },
  'zyxel-ex5601-t0': { box: 'zyxelStand', title: 'Zyxel EX5601-T0' }
}
