/*
 * Cards of 1200x630 for the previews of the links: name and main characteristics of the page on the left, a photo or a
 * drawing on the right. The SFP sticks have their own card, with the whole drawing: see `previewCard` in `sfpDrawings.js`.
 */
import { ontGroup, ontStyle } from './ontDrawings.js'
import { drawingGroup, drawingStyle, escape } from './sfpDrawings.js'

/** Space of the photo or of the drawing. */
export const pictureArea = { x: 740, y: 60, w: 400, h: 500 }

const LEFT = 60
const WIDTH = 640
/** Width of the labels of the characteristics. */
const INDENT = 155
const BOTTOM = 575

/** Width of a text in Inter, in em: near enough to choose where to break the lines. */
export function textWidth(text, bold = false) {
  let width = 0
  for (const c of text) {
    if (/[ilj.,:;'|!I]/.test(c)) width += 0.29
    else if (/[\sfrt()/-]/.test(c)) width += 0.38
    else if (/[mwMW@%+]/.test(c)) width += 0.88
    else if (/[A-Z&]/.test(c)) width += 0.7
    else width += 0.6
  }
  return width * (bold ? 1.05 : 1)
}

/** Breaks a text in lines of at most `width` em. What is over `max` lines is cut, with an ellipsis. */
export function wrapText(text, width, max, bold = false) {
  const fits = (s) => textWidth(s, bold) <= width
  const lines = []
  // the dots between the parts stay at the end of the line
  for (let word of text.trim().replace(/\s+/g, ' ').replace(/ · /g, '\u00a0· ').split(' ')) {
    const line = lines.length ? `${lines.at(-1)} ${word}` : word
    if (lines.length && fits(line)) lines[lines.length - 1] = line
    else {
      // a word longer than a line
      while (!fits(word)) {
        let n = word.length - 1
        while (n > 1 && !fits(word.slice(0, n))) n--
        lines.push(word.slice(0, n))
        word = word.slice(n)
      }
      lines.push(word)
    }
  }
  if (lines.length <= max) return lines
  const cut = lines.slice(0, max)
  let last = cut[max - 1]
  while (last && !fits(`${last}…`)) last = last.slice(0, -1)
  cut[max - 1] = `${last.replace(/[\s,.;:·(]+$/, '')}…`
  return cut
}

const rect = (x, y, w, h, c = '', rx = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${c}"/>`
const path = (d, c = '') => `<path d="${d}" class="${c}"/>`
const circle = (x, y, r, c = '') => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`
const times = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')
/** A square ONT seen from the front, with its lights at the top. */
const ont = (x, y, size) =>
  rect(x, y, size, size, 'head', size * 0.14) + times(4, (i) => circle(x + size * (0.23 + i * 0.18), y + size * 0.2, Math.max(4, size * 0.028), i ? 'metal' : 'green'))

const box = rect(20, 190, 360, 130, 'head', 16) + path('M20 284H380')
const leds = (n) => times(n, (i) => circle(56 + i * 30, 302, 6, i ? 'metal' : 'green'))
const fibre = path('M320 320V350C320 410 250 400 200 400H0', 'fibre') + rect(306, 320, 28, 34, 'green', 4)
const splitter = [70, 250, 430].map((y, i) => path(`M150 250C220 250 210 ${y} 290 ${y}H310`, `fibre ${['blue', 'orange', ''][i]}`) + ont(310, y - 40, 80)).join('')

const write = (x, y, size, text, c = '') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" class="${c}">${escape(text)}</text>`
/** A half circle with the needle at some degrees from the vertical. */
const gauge = (angle, unit) =>
  path('M30 320A170 170 0 0 1 370 320z', 'metal') + times(7, (i) => `<path d="M200 168V190" transform="rotate(${i * 30 - 90} 200 320)"/>`) +
  path('M262 162A170 170 0 0 1 347 235', 'fibre') + `<path d="M200 320V190" class="wave" transform="rotate(${angle} 200 320)"/>` + circle(200, 320, 14, 'ink') + write(200, 384, 40, unit)

/** Drawings of 400x500 for the pages without a photo. */
const pictures = {
  ont:
    ont(60, 70, 280) + path('M130 310H270', 'wave') +
    path('M140 350V470', 'fibre grey') + rect(124, 350, 32, 42, 'metal', 4) + path('M260 350V470', 'fibre') + rect(244, 350, 32, 42, 'green', 4),
  router:
    [60, 340].map((x) => rect(x - 8, 50, 16, 150, 'metal', 8)).join('') +
    [40, 72, 104].map((r) => path(`M${200 - r * 0.72} ${168 - r * 0.72}A${r} ${r} 0 0 1 ${200 + r * 0.72} ${168 - r * 0.72}`, 'wave')).join('') +
    circle(200, 166, 8, 'ink') + box + leds(6) + fibre,
  chipset:
    times(7, (i) => [path(`M${98 + i * 34} 90V130M${98 + i * 34} 370V410`), path(`M40 ${148 + i * 34}H80M320 ${148 + i * 34}H360`)].join('')) +
    rect(80, 130, 240, 240, 'head', 14) + rect(100, 185, 200, 130, 'metal', 8) + circle(106, 156, 8, 'green'),
  firmware:
    rect(10, 100, 380, 290, 'metal', 16) + path('M10 150H390') + [40, 66, 92].map((x, i) => circle(x, 125, 7, i ? 'head' : 'green')).join('') +
    path('M44 190L70 212L44 234M88 236H130', 'wave') + [270, 300, 330].map((y, i) => path(`M44 ${y}H${[300, 220, 260][i]}`)).join(''),
  // a stick that goes into the SFP port of a router or of a switch
  cage:
    rect(0, 40, 400, 190, 'head', 16) +
    [24, 124].map((x) => rect(x, 100, 84, 84, 'metal', 6) + path(`M${x + 14} 168V126H${x + 28}V114H${x + 56}V126H${x + 70}V168z`, 'hole') + write(x + 42, 84, 24, 'LAN')).join('') +
    write(304, 84, 28, 'SFP') + rect(236, 100, 136, 84, 'metal', 6) + rect(248, 112, 112, 60, 'ink', 3) +
    path('M304 262V204M284 224L304 202L324 224', 'go') +
    rect(254, 274, 100, 130, 'metal', 4) + times(7, (i) => path(`M${268 + i * 12} 282V304`, 'gold')) + rect(270, 322, 68, 62, 'hole', 4) + write(304, 362, 22, 'SFP') +
    rect(246, 400, 116, 64, 'head', 6) + rect(256, 460, 96, 14, 'green', 4) + path('M304 474V500', 'fibre'),
  // ---- tools
  hex:
    rect(10, 120, 170, 170, 'metal', 16) + write(95, 236, 90, 'A') + rect(220, 210, 170, 170, 'head', 16) + write(305, 314, 60, '0x41') +
    path('M220 150H300V180M284 166L300 184L316 166', 'wave') + path('M180 350H100V320M84 334L100 316L116 334', 'wave'),
  vlan:
    [['Ethernet', 'metal'], ['VLAN 835', 'green'], ['Data', 'head']].map(([name, c], i) => rect(40, 90 + i * 110, 320, 90, c, 10) + write(200, 146 + i * 110, 34, name, i === 1 ? 'white' : '')).join(''),
  capture:
    rect(10, 90, 330, 290, 'metal', 14) + path('M10 140H340') + times(4, (i) => circle(42, 170 + i * 50, 8, i === 1 ? 'green' : 'head') + path(`M70 ${170 + i * 50}H${[300, 250, 290, 220][i]}`)) +
    circle(290, 320, 62, 'glass') + path('M334 364L384 414', 'thick'),
  eeprom:
    rect(10, 90, 380, 310, 'metal', 14) + rect(10, 90, 380, 52, 'head', 14) + write(200, 127, 26, 'EEPROM') +
    [['03', '04', '01', '00'], ['47', '50', '4F', '4E'], ['2D', '32', '35', 'FF'], ['00', '1A', 'A0', '68']].map((row, y) => row.map((byte, x) => (y === 2 && x === 1 ? rect(112, 266, 76, 46, 'green', 6) : '') + write(60 + x * 90, 186 + y * 58, 32, byte, y === 2 && x === 1 ? 'white' : '')).join('')).join(''),
  budget:
    path('M30 90V400H390') + path('M30 130H110V190H190V280H290V330H380', 'fibre') + path('M30 360H380', 'dash') +
    [110, 190, 290].map((x, i) => circle(x, [130, 190, 280][i], 9, 'metal')).join('') + write(340, 312, 28, 'dBm'),
  gauge: gauge(-28, 'dBm'),
  speed: gauge(45, 'Gbps'),
  upload:
    path('M110 330a75 75 0 0 1 6 -150a110 110 0 0 1 208 30a62 62 0 0 1 -14 120z', 'metal') + path('M200 430V250M160 290L200 248L240 290', 'wave'),
  congestion: path('M30 90V400H390') + path('M40 380L130 190V290L220 170V280L310 150V270L385 180', 'fibre blue') + path('M40 385C90 200 110 150 170 150H385', 'fibre'),
  usb:
    rect(40, 180, 90, 130, 'metal', 6) + path('M62 205H108V225H62zM62 265H108V285H62z') + rect(130, 160, 130, 170, 'head', 10) + write(195, 258, 34, 'TTL') +
    [['orange', 185], ['green', 225], ['blue', 265], ['grey', 305]].map(([c, y], i) => path(`M260 ${y}C320 ${y} 320 ${120 + i * 85} 350 ${120 + i * 85}`, `fibre ${c}`) + rect(346, 106 + i * 85, 44, 28, 'metal', 4)).join(''),
  wifi: [70, 125, 180].map((r) => path(`M${200 - r * 0.72} ${330 - r * 0.72}A${r} ${r} 0 0 1 ${200 + r * 0.72} ${330 - r * 0.72}`, 'wave thick')).join('') + circle(200, 330, 20, 'green'),
  // ---- how it works
  pon: splitter + path('M90 250H130', 'fibre grey') + rect(0, 205, 90, 90, 'metal', 10) + path('M130 210V290L176 250Z', 'metal'),
  guide:
    path('M200 120C150 84 80 84 20 104V390C80 370 150 370 200 406C250 370 320 370 380 390V104C320 84 250 84 200 120Z', 'metal') +
    path('M200 120V406') + times(4, (i) => path(`M54 ${160 + i * 48}C94 ${150 + i * 48} 130 ${152 + i * 48} 166 ${168 + i * 48}M346 ${160 + i * 48}C306 ${150 + i * 48} 270 ${152 + i * 48} 234 ${168 + i * 48}`)) +
    path('M290 92V176L312 156L334 176V94', 'green'),
  states:
    [[70, 130, 'O1'], [200, 130, 'O2'], [330, 130, 'O3'], [330, 290, 'O4'], [170, 290, 'O5']].map(([x, y, name]) => circle(x, y, name === 'O5' ? 60 : 42, name === 'O5' ? 'green' : 'metal') + write(x, y + 11, name === 'O5' ? 44 : 32, name, name === 'O5' ? 'white' : '')).join('') +
    path('M114 130H154M142 118L156 130L142 142M244 130H284M272 118L286 130L272 142M330 174V242M318 232L330 246L342 232M286 290H236M248 278L234 290L248 302'),
  mib:
    rect(130, 90, 140, 64, 'green', 10) + write(200, 132, 30, 'ONT', 'white') + path('M200 154V200M70 240V200H330V240M200 200V240') +
    [[70, '11'], [200, '84'], [330, '171']].map(([x, id]) => rect(x - 52, 240, 104, 60, 'metal', 8) + write(x, 281, 28, id) + path(`M${x} 300V340`) + rect(x - 52, 340, 104, 50, 'head', 8) + path(`M${x - 34} 365H${x + 30}`)).join(''),
  uni:
    ont(110, 40, 180) + write(200, 166, 44, 'ONT') + path('M150 220V250M250 220V250') + rect(40, 250, 140, 110, 'metal', 10) + rect(220, 250, 140, 110, 'green', 10) +
    write(110, 316, 34, 'PPTP') + write(290, 316, 34, 'VEIP', 'white'),
  vendor: rect(10, 130, 380, 230, 'metal', 16) + write(200, 186, 30, 'GPON SN') + rect(36, 215, 140, 70, 'green', 8) + write(106, 263, 38, 'HWTC', 'white') + write(278, 264, 34, '1A2B3C4D') + times(24, (i) => path(`M${44 + i * 13.5} 308V336`, i % 3 ? '' : 'wave')),
  house:
    path('M20 230L200 80L380 230', 'thick') + path('M60 200V410H340V200', 'metal') + path('M200 200V410M60 305H340') +
    path('M0 440H130V360', 'fibre') + path('M130 360C130 250 130 250 130 250M130 360H270M270 360V250', 'fibre') + [[130, 250], [270, 250], [270, 360], [130, 360]].map(([x, y]) => rect(x - 26, y - 16, 52, 32, 'head', 6)).join(''),
  rj45:
    rect(50, 90, 300, 290, 'metal', 16) + path('M90 130H310V300H250V340H150V300H90z', 'head') + times(8, (i) => path(`M${117 + i * 24} 130V190`, `fibre ${['orange', 'orange', '', 'blue', 'blue', '', 'grey', 'grey'][i]}`)),
  // ---- guides
  swap: ont(30, 50, 160) + path('M110 226V330H150M134 312L154 330L134 348', 'wave') + rect(180, 295, 210, 70, 'metal', 6) + rect(180, 290, 76, 80, 'head', 6) + rect(170, 298, 14, 64, 'green', 4),
  choice: ont(60, 110, 280) + write(200, 345, 190, '?'),
  faq: path('M50 90H350a24 24 0 0 1 24 24V290a24 24 0 0 1 -24 24H190L110 390V314H50a24 24 0 0 1 -24 -24V114a24 24 0 0 1 24 -24z', 'metal') + write(200, 258, 150, '?'),
  search: ont(20, 70, 240) + circle(245, 280, 84, 'glass') + path('M306 341L380 415', 'thick'),
  steps: times(3, (i) => circle(50, 130 + i * 120, 34, i ? 'metal' : 'green') + write(50, 143 + i * 120, 36, `${i + 1}`, i ? '' : 'white') + path(`M110 ${116 + i * 120}H${[370, 320, 350][i]}M110 ${144 + i * 120}H${[280, 240, 290][i]}`) + (i < 2 ? path(`M50 ${168 + i * 120}v44`, 'dash') : '')),
  chart: path('M30 90V400H390') + [150, 230, 110, 270].map((h, i) => rect(58 + i * 82, 400 - h, 56, h, ['head', 'green', 'metal', 'hole'][i], 4)).join(''),
  shield: path('M200 80L350 130V250C350 340 280 400 200 430C120 400 50 340 50 250V130z', 'head') + path('M135 250L185 300L270 200', 'wave thick')
}
export const pictureNames = Object.keys(pictures)

const pictureStyle = `
.picture *{fill:none;stroke:#4b2fb5;stroke-width:4;stroke-linejoin:round;stroke-linecap:round}
.picture .head{fill:#ece8fe}.picture .metal{fill:#fff}.picture .hole{fill:#d5cdfa}.picture .green{fill:#11b584}
.picture text{fill:#4b2fb5;stroke:none;font-weight:700}.picture .white{fill:#fff}
.picture .glass{fill:#fff;fill-opacity:.75;stroke-width:9}.picture .thick{stroke-width:16}.picture .dash{stroke-dasharray:3 14;stroke-width:6}.picture .gold{stroke:#e7af06;stroke-width:7}
.picture .go{stroke:#11b584;stroke-width:9}
.picture .ink{fill:#4b2fb5;stroke:none}.picture .wave{stroke:#7253ed;stroke-width:7}
.picture .fibre{stroke:#11b584;stroke-width:8;stroke-linecap:butt}.picture .blue{stroke:#2c84fa}.picture .orange{stroke:#f5712c}.picture .grey{stroke:#8f8c9a}`

/** The name of the family, written on the chip. */
const chipMark = (mark) => {
  const lines = mark ? wrapText(mark, 6, 3, true) : []
  const size = Math.min(38, 180 / Math.max(1, ...lines.map((l) => textWidth(l, true))))
  return lines.map((line, i) => write(200, 250 + size * (0.36 + (i - (lines.length - 1) / 2) * 1.15), size, line)).join('')
}

/**
 * The card of a page. `rows` are its characteristics ([label, value], the empty ones are left out), `text` is for the
 * pages without them. On the right: nothing with `photo`, as it is added later, or the drawing of an SFP stick
 * (`drawing`), of an ONT (`ont`) or one of `pictures`. `mark` is what is written on the chip of the `chipset` picture.
 */
export function pageCard({ title, subtitle = '', rows = [], text = '', photo = false, drawing, ont, picture = 'guide', mark = '' }) {
  // the biggest size that keeps the title in 2 lines, or else 3 small lines
  const size = [64, 56, 48, 42].find((s) => wrapText(title, WIDTH / s, 3, true).length < 3) ?? 42
  let y = 60
  let content = ''
  const add = (line, x, fontSize, attributes) => {
    content += `<text x="${x}" y="${y}" font-size="${fontSize}" ${attributes}>${escape(line)}</text>\n`
  }
  for (const line of wrapText(title, WIDTH / size, 3, true)) {
    y += Math.round(size * (y === 60 ? 0.8 : 1.15))
    add(line, LEFT, size, 'font-weight="700" fill="#27262b"')
  }
  if (subtitle) {
    y += 50
    add(wrapText(subtitle, WIDTH / 32, 1)[0], LEFT, 32, 'font-weight="600" fill="#7253ed"')
  }
  y += 24
  const known = rows.filter((r) => r[1])
  for (const [label, value] of known) {
    const lines = wrapText(value, (WIDTH - INDENT) / 30, known.length > 3 ? 2 : 3)
    if (y + 12 + lines.length * 38 > BOTTOM) break
    y += 12
    lines.forEach((line, i) => {
      y += 38
      if (!i) add(label, LEFT, 26, 'fill="#5c5962"')
      add(line, LEFT + INDENT, 30, 'font-weight="500" fill="#27262b"')
    })
  }
  if (text) {
    y += 8
    for (const line of wrapText(text, WIDTH / 32, Math.min(6, Math.floor((BOTTOM - y) / 44)))) {
      y += 44
      add(line, LEFT, 32, 'fill="#5c5962"')
    }
  }
  const { x: px, y: py } = pictureArea
  const right = photo ? '' : drawing ? drawingGroup(drawing, pictureArea) : ont ? ontGroup(ont, pictureArea) : `<g class="picture" transform="translate(${px} ${py})">${pictures[picture]}${chipMark(mark)}</g>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" font-family="Inter, sans-serif">
<style>${drawing && !photo ? drawingStyle(drawing) : ont && !photo ? ontStyle : pictureStyle}</style>
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ece8fe"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#bg)"/><rect width="1200" height="12" fill="#7253ed"/>
${content}<text x="1140" y="604" font-size="24" font-weight="600" fill="#7253ed" text-anchor="end">hack-gpon.org</text>
${right}</svg>`
}
