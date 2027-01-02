/*
 * Cards of 1200x630 for the previews of the links: name and main characteristics of the page on the left, a photo or a
 * drawing on the right. The SFP sticks have their own card, with the whole drawing: see `previewCard` in `sfpDrawings.js`.
 */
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
const box = rect(20, 190, 360, 130, 'head', 16) + path('M20 284H380')
const leds = (n) => times(n, (i) => circle(56 + i * 30, 302, 6, i ? 'metal' : 'green'))
const fibre = path('M320 320V350C320 410 250 400 200 400H0', 'fibre') + rect(306, 320, 28, 34, 'green', 4)
const splitter = [70, 250, 430].map((y, i) => path(`M150 250C220 250 210 ${y} 290 ${y}H310`, `fibre ${['blue', 'orange', ''][i]}`) + rect(310, y - 30, 80, 60, 'metal', 8) + circle(330, y + 14, 5, 'ink') + circle(348, y + 14, 5, 'ink')).join('')

/** Drawings of 400x500 for the pages without a photo. */
const pictures = {
  ont: box + leds(4) + fibre,
  router:
    [60, 340].map((x) => rect(x - 8, 50, 16, 150, 'metal', 8)).join('') +
    [40, 72, 104].map((r) => path(`M${200 - r * 0.72} ${168 - r * 0.72}A${r} ${r} 0 0 1 ${200 + r * 0.72} ${168 - r * 0.72}`, 'wave')).join('') +
    circle(200, 166, 8, 'ink') + box + leds(6) + fibre,
  chipset:
    times(7, (i) => [path(`M${98 + i * 34} 90V130M${98 + i * 34} 370V410`), path(`M40 ${148 + i * 34}H80M320 ${148 + i * 34}H360`)].join('')) +
    rect(80, 130, 240, 240, 'head', 14) + rect(130, 180, 140, 140, 'metal', 8) + circle(106, 156, 8, 'green'),
  firmware:
    rect(10, 100, 380, 290, 'metal', 16) + path('M10 150H390') + [40, 66, 92].map((x, i) => circle(x, 125, 7, i ? 'head' : 'green')).join('') +
    path('M44 190L70 212L44 234M88 236H130', 'wave') + [270, 300, 330].map((y, i) => path(`M44 ${y}H${[300, 220, 260][i]}`)).join(''),
  cage:
    rect(10, 160, 380, 170, 'head', 16) + times(3, (i) => rect(36 + i * 56, 215, 44, 48, 'metal', 4) + rect(47 + i * 56, 205, 22, 12, 'metal', 2)) +
    rect(216, 205, 150, 66, 'hole', 6) + rect(232, 218, 118, 40, 'metal', 4) + times(6, (i) => circle(44 + i * 24, 300, 5, i ? 'metal' : 'green')),
  tool:
    rect(70, 70, 260, 360, 'head', 20) + rect(100, 100, 200, 70, 'metal', 8) + path('M220 135H276', 'wave') +
    times(9, (i) => rect(100 + (i % 3) * 72, 200 + Math.floor(i / 3) * 70, 56, 50, i === 8 ? 'green' : 'metal', 8)),
  pon: splitter + path('M90 250H130', 'fibre grey') + rect(0, 205, 90, 90, 'metal', 10) + path('M130 210V290L176 250Z', 'metal'),
  guide:
    path('M200 120C150 84 80 84 20 104V390C80 370 150 370 200 406C250 370 320 370 380 390V104C320 84 250 84 200 120Z', 'metal') +
    path('M200 120V406') + times(4, (i) => path(`M54 ${160 + i * 48}C94 ${150 + i * 48} 130 ${152 + i * 48} 166 ${168 + i * 48}M346 ${160 + i * 48}C306 ${150 + i * 48} 270 ${152 + i * 48} 234 ${168 + i * 48}`)) +
    path('M290 92V176L312 156L334 176V94', 'green')
}
export const pictureNames = Object.keys(pictures)

const pictureStyle = `
.picture *{fill:none;stroke:#4b2fb5;stroke-width:4;stroke-linejoin:round;stroke-linecap:round}
.picture .head{fill:#ece8fe}.picture .metal{fill:#fff}.picture .hole{fill:#d5cdfa}.picture .green{fill:#11b584}
.picture .ink{fill:#4b2fb5;stroke:none}.picture .wave{stroke:#7253ed;stroke-width:7}
.picture .fibre{stroke:#11b584;stroke-width:8;stroke-linecap:butt}.picture .blue{stroke:#2c84fa}.picture .orange{stroke:#f5712c}.picture .grey{stroke:#8f8c9a}`

/**
 * The card of a page. `rows` are its characteristics ([label, value], the empty ones are left out), `text` is for the
 * pages without them. On the right: nothing with `photo`, as it is added later, or the drawing of an SFP stick
 * (`drawing`) or one of `pictures`.
 */
export function pageCard({ title, subtitle = '', rows = [], text = '', photo = false, drawing, picture = 'guide' }) {
  // the biggest size that keeps the title in 2 lines, or else 3 small lines
  const size = [64, 56, 48, 42].find((s) => wrapText(title, WIDTH / s, 3, true).length < 3) ?? 42
  let y = 60
  let content = ''
  const write = (line, x, fontSize, attributes) => {
    content += `<text x="${x}" y="${y}" font-size="${fontSize}" ${attributes}>${escape(line)}</text>\n`
  }
  for (const line of wrapText(title, WIDTH / size, 3, true)) {
    y += Math.round(size * (y === 60 ? 0.8 : 1.15))
    write(line, LEFT, size, 'font-weight="700" fill="#27262b"')
  }
  if (subtitle) {
    y += 50
    write(wrapText(subtitle, WIDTH / 32, 1)[0], LEFT, 32, 'font-weight="600" fill="#7253ed"')
  }
  y += 24
  const known = rows.filter((r) => r[1])
  for (const [label, value] of known) {
    const lines = wrapText(value, (WIDTH - INDENT) / 30, known.length > 3 ? 2 : 3)
    if (y + 12 + lines.length * 38 > BOTTOM) break
    y += 12
    lines.forEach((line, i) => {
      y += 38
      if (!i) write(label, LEFT, 26, 'fill="#5c5962"')
      write(line, LEFT + INDENT, 30, 'font-weight="500" fill="#27262b"')
    })
  }
  if (text) {
    y += 8
    for (const line of wrapText(text, WIDTH / 32, Math.min(6, Math.floor((BOTTOM - y) / 44)))) {
      y += 44
      write(line, LEFT, 32, 'fill="#5c5962"')
    }
  }
  const { x: px, y: py } = pictureArea
  const right = photo ? '' : drawing ? drawingGroup(drawing, pictureArea) : `<g class="picture" transform="translate(${px} ${py})">${pictures[picture]}</g>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" font-family="Inter, sans-serif">
<style>${drawing && !photo ? drawingStyle(drawing) : pictureStyle}</style>
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ece8fe"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#bg)"/><rect width="1200" height="12" fill="#7253ed"/>
${content}<text x="1140" y="604" font-size="24" font-weight="600" fill="#7253ed" text-anchor="end">hack-gpon.org</text>
${right}</svg>`
}
