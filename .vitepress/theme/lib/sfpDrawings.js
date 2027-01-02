/**
 * Drawings of the SFP sticks, for their pages and for the previews of the links.
 * 1 unit = 0.1 mm, connector on the left, contacts on the right. The sizes are from the datasheet of the SourcePhotonics
 * SPS-34-24T-HP-TDFO, the details from photos: only the sides seen in a photo are drawn, with no serial numbers.
 */

const r = (x, y, w, h, c = '', rx = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${c}"/>`
const p = (d, c = '') => `<path d="${d}" class="${c}"/>`
export const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const t = (x, y, size, text) => `<text x="${x}" y="${y}" font-size="${size}">${escape(text)}</text>`
/** Repeats a drawing n times. */
const N = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')

// parts of the labels: lines and codes are only a decoration
const lines = (x, y, widths, gap = 13) => p(widths.map((w, i) => `M${x} ${y + i * gap}h${w}`).join(''), 'thin')
const bars = (x, y, w, h) => N(Math.floor(w / 7), (i) => r(x + i * 7, y, [2, 4, 3, 5][(i * 7) % 4], h, 'ink', 0))
const matrix = (x, y, n, s) =>
  N(n * n, (i) => {
    const a = i % n,
      b = Math.floor(i / n)
    return a === 0 || b === n - 1 || (a * 7 + b * 5 + a * b * 3) % 5 < 2 ? r(x + a * s, y + b * s, s, s, 'ink', 0) : ''
  })

// parts of the cases
const spring = (x, y) =>
  r(x, y, 50, 27, 'hole', 5) +
  p(`M${x + 4} ${y + 3}Q${x + 25} ${y + 9} ${x + 46} ${y + 3}V${y + 20}Q${x + 25} ${y + 26} ${x + 4} ${y + 20}z`, 'metal')
const bodyTop = () =>
  r(244, 3, 476, 134, 'body') +
  p('M244 70H392M412 17L392 70L412 123', 'thin') +
  p('M412 17H720V123H412L392 70z', 'recess') +
  p('M412 10H720M412 130H720', 'thin') +
  spring(330, 20) +
  spring(330, 93) +
  p('M332 3q24 -10 48 0M332 137q24 10 48 0')
const contacts = (x) => r(x, 20, 706 - x, 100, 'pcb', 2) + N(9, (i) => r(x + 30, 27 + i * 10, 668 - x, 6, 'gold', 1))
const open = (x) => r(236, 3, 484, 134, 'body') + p('M236 14H720M236 126H720', 'thin') + contacts(x)
const end = (x) => r(x, 3, 720 - x, 134, 'recess', 2) + r(x + 22, 22, 686 - x, 96, 'thin', 8)
const screw = (x, y) =>
  `<circle cx="${x}" cy="${y}" r="11" class="metal"/>` + p(`M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10`, 'thin')
const plug = (y, h) =>
  r(-72, y + (h - 64) / 2, 14, 64, 'plug', 2) + r(-60, y + (h - 48) / 2, 34, 48, 'plug', 2) + r(-28, y + 4, 30, h - 8, 'plug', 4)
const slot = (w, h = 24) => p(`M12 ${70 - h / 2}H${w - h / 2}a${h / 2} ${h / 2} 0 0 1 0 ${h}H12z`, 'slot')
const tri = (x, y) => p(`M${x} ${y - 9}L${x + 13} ${y}L${x} ${y + 9}z`, 'ink')
const clip = () => r(6, 6, 20, 26, 'metal', 3) + r(6, 108, 20, 26, 'metal', 3)
const combT = (x, w, n) => N(n, (i) => r(x, 8 + (i * 116) / (n - 1), w, 8, 'hole', 4))
const combS = (x, w, n) => N(n, (i) => r(x, 6 + (i * 68) / (n - 1), w, 7, 'hole', 3))
const pins = N(60, (i) => {
  const column = i % 10,
    row = Math.floor(i / 10)
  return row === 2 && column < 2 ? '' : r(16 + column * 22.5, 4 + row * 24.2, 11, 11, 'metal', 2)
})

const labels = {
  small: (d) =>
    t(360, 48, d.brand.length > 6 ? 14 : 18, d.brand) + t(360, 66, 12, d.model) + lines(360, 80, [90, 104, 76]) + matrix(486, 62, 9, 5.6),
  alcatel: () =>
    r(424, 22, 286, 96, 'label', 3) +
    t(438, 46, 19, 'Alcatel-Lucent') +
    t(588, 45, 15, 'G-010S-P') +
    lines(588, 56, [70, 56, 62]) +
    bars(438, 62, 128, 40) +
    bars(588, 96, 112, 14),
  nokia: (d) =>
    r(424, 22, 286, 96, 'label', 3) +
    t(436, 42, 15, d.model) +
    lines(436, 52, [110, 88, 64], 10) +
    bars(436, 84, 132, 26) +
    bars(586, 38, 14, 64) +
    matrix(608, 38, 13, 5) +
    bars(682, 38, 14, 64),
  zyxel: () =>
    r(424, 22, 286, 96, 'label', 3) +
    t(438, 46, 22, 'ZYXEL') +
    t(520, 45, 13, 'SFP-TYPE SFU') +
    t(438, 64, 13, 'PMG3000-D20B') +
    lines(438, 76, [34, 128, 86], 14) +
    p('M650 54a18 18 0 1 0 0 32M696 54a18 18 0 1 0 0 32M680 70h12', 'ce'),
  mikrotik: (d) =>
    r(360, 20, 324, 94, 'label', 7) +
    t(374, 50, 27, d.brand) +
    t(374, 73, 17, d.model) +
    bars(374, 84, 286, 20) +
    lines(540, 42, [110], 10),
  huawei: () =>
    r(424, 22, 286, 96, 'label', 5) +
    t(436, 43, 18, 'HUAWEI') +
    t(516, 43, 13, 'SmartAX MA5671A') +
    lines(436, 54, [200, 140], 10) +
    bars(436, 72, 150, 16) +
    lines(436, 104, [160]) +
    p('M618 76a11 11 0 1 0 0 20M644 76a11 11 0 1 0 0 20M634 86h9', 'thin') +
    matrix(658, 66, 9, 5)
}
const label = (d, x, w) =>
  d.label
    ? labels[d.label](d)
    : r(x, 22, w, 96, 'label', 4) +
      t(x + 14, 46, 17, d.brand) +
      t(x + 14, 65, 13, d.model) +
      lines(x + 14, 76, [w * 0.45, w * 0.36]) +
      bars(x + 14, 94, w * 0.5, 16) +
      matrix(x + w - 54, 66, 8, 5)

const draw = {
  spSide: (d) =>
    r(24, -10, 222, 96, 'head', 4) +
    p('M116 0H720V72Q718 86 704 86H44V58z', 'body') +
    p('M24 -6H10q-6 0 -6 8L16 84q2 8 10 6') +
    r(0, -14, 17, 15, 'latch', 5) +
    r(318, 26, 56, 32, 'hole', 5) +
    p('M330 28Q350 42 370 32V52Q350 44 330 56z', 'metal') +
    r(608, 10, 26, 25, 'slot', 4),
  spBack: (d) =>
    r(26, 2, 694, 136, 'body') +
    end(615) +
    r(640, 28, 60, 84, 'pcb', 2) +
    N(10, (i) => r(660, 32 + i * 7.8, 36, 4.8, 'gold', 1)) +
    p('M26 50H60L70 56H246V38H262M26 90H60L70 84H246V102H262M246 56V84', '') +
    p('M262 38H368M262 102H368M300 56H368M300 84H368M300 56V84', '') +
    r(270, 58, 18, 24, 'hole', 2) +
    p('M6 4V136') +
    clip(),
  aSide: (d) =>
    p('M244 0H720V46H700V78H612V86H244z', 'body') +
    r(10, -4, 234, 114, 'head', 3) +
    p('M20 72H124V80H20M20 98H244M216 -4V16H244', 'thin') +
    r(10, -10, 16, 16, 'latch', 3) +
    p('M12 6V104q0 8 10 6') +
    r(324, 26, 40, 34, 'metal', 5) +
    p('M334 26v34M354 26v34', 'thin') +
    r(572, 16, 22, 24, 'slot', 2),
  ubTop: () =>
    r(218, 5, 476, 130, 'body') +
    p('M218 70H352M372 17L352 70L372 123', 'thin') +
    p('M372 17H694V123H372L352 70z', 'recess') +
    [22, 86].map((y) => N(3, (i) => r(232, y + i * 11, 42, 5, 'slot', 2))).join('') +
    r(386, 26, 280, 88, 'dkh', 4) +
    t(404, 58, 20, 'UFiber') +
    t(404, 82, 14, 'UF-Instant') +
    lines(404, 94, [110]) +
    matrix(606, 48, 8, 5.6) +
    r(0, 8, 34, 124, 'metal', 3) +
    r(30, 1, 188, 138, 'dkf', 6) +
    p('M92 58L76 70L92 82zM118 58L134 70L118 82z', 'metal') +
    r(4, 14, 24, 112, 'latch', 5),
  ubSide: () =>
    p('M234 0Q256 -14 280 0') +
    p('M218 0H694V42H674V70H583V79H218z', 'body') +
    r(230, 9, 60, 60, 'thin', 2) +
    N(4, (i) => p(`M232 ${17 + i * 15.6}h38`, 'thin') + r(272, 14 + i * 15.6, 18, 6, 'slot', 1)) +
    r(610, 12, 21, 16, 'hole', 2) +
    r(2, -6, 34, 106, 'metal', 2) +
    p('M22 -16V92q0 8 10 8') +
    r(82, -21, 14, 8, 'dkf', 1) +
    r(120, -21, 14, 8, 'dkf', 1) +
    r(32, -16, 186, 119, 'dkf', 5) +
    p('M0 -20L18 -30H26a4 4 0 0 1 4 4V-18H4z', 'latch'),
  ubBack: () =>
    r(218, 6, 476, 128, 'body') +
    r(590, 6, 104, 128, 'dkf', 2) +
    r(597, 18, 68, 96, 'pcb', 2) +
    N(10, (i) => r(632, 24 + i * 8.6, 30, 5, 'gold', 1)) +
    r(0, 10, 34, 120, 'metal', 2) +
    r(30, 0, 190, 140, 'head', 3) +
    p('M0 38H22V54H12V86H22V102H0', 'metal') +
    p('M222 46h18v14h-18M222 80h18v14h-18', 'metal') +
    tri(252, 70) +
    t(298, 48, 22, 'UFiber') +
    r(384, 30, 92, 23, 'thin', 6) +
    t(393, 47, 15, 'INSTANT') +
    lines(298, 68, [92, 76, 54], 15) +
    p('M458 70a16 16 0 1 0 0 28M496 70a16 16 0 1 0 0 28M482 84h12', 'ce') +
    matrix(520, 36, 9, 5.6),
  xsTop: (d) =>
    plug(0, 140) +
    bodyTop() +
    r(8, -8, 236, 156, 'head', 4) +
    N(8, (i) => r([16, 16, 32, 104, 32, 32, 16, 16][i], -5 + i * 19.5, 242 - [16, 16, 32, 104, 32, 32, 16, 16][i], 13, 'metal', 3)) +
    p('M8 52H50a9 9 0 0 1 0 18H8z', 'slot') +
    p('M76 53L64 61L76 69M90 52V70') +
    r(0, 16, 15, 108, 'latch', 4) +
    label(d, 424, 286),
  xsSide: () =>
    plug(-20, 133) +
    p('M210 0H720V64Q718 86 696 86H210z', 'body') +
    p('M8 -20H244V44H212V84H244V113H8z', 'head') +
    N(4, (i) => r(24, -10 + i * 14, 214, 6, 'metal', 3)) +
    N(2, (i) => r(24, 46 + i * 14, 180, 6, 'metal', 3)) +
    p('M212 84H24V96', 'thin') +
    r(2, -26, 15, 16, 'latch', 3) +
    p('M5 -10V105q0 8 9 8') +
    p('M326 26H264V54H326', 'hole') +
    r(640, 24, 20, 16, 'slot', 1),
  zaTop: (d) =>
    r(236, 3, 484, 134, 'body') +
    r(20, 0, 224, 140, 'head', 4) +
    r(0, -2, 38, 144, 'metal', 4) +
    p('M22 60L10 70L22 80zM29 58V82') +
    p('M38 60H56a10 10 0 0 1 0 20H38z', 'slot') +
    N(7, (i) => r(250, 11 + i * 17.6, 34, 11, 'hole', 2)) +
    p('M622 3V137') +
    label(d, 298, 310),
  zaSide: () =>
    p('M236 0H720V62L700 86H236z', 'body') +
    r(20, -4, 224, 114, 'head', 4) +
    r(0, -6, 38, 118, 'metal', 4) +
    N(7, (i) => r(58 + i * 25, 14, 9, 82, 'thin', 4)) +
    N(4, (i) => r(250, 9 + i * 19, 34, 11, 'hole', 2)) +
    r(330, 28, 252, 34, 'label', 3) +
    bars(344, 36, 224, 18) +
    r(598, 16, 14, 7, 'slot', 2) +
    p('M622 0V86'),
  hwTop: () =>
    r(236, 3, 484, 134, 'body') +
    r(60, 0, 186, 140, 'head', 3) +
    N(6, (i) =>
      i === 1 || i === 2
        ? r(80 + i * 29, 0, 12, 30, 'metal', 2) + r(80 + i * 29, 48, 12, 92, 'metal', 2)
        : r(80 + i * 29, 0, 12, 140, 'metal', 2)
    ) +
    r(52, -2, 18, 144, 'metal', 5) +
    [14, 114].map((y) => r(300, y, 12, 12, 'hole', 2) + r(676, y, 9, 9, 'hole', 2) + r(698, y, 9, 9, 'hole', 2)).join('') +
    p('M326 3V137'),
  hwSide: () =>
    p('M236 0H720V50L664 86H236z', 'body') +
    N(6, (i) => r(80 + i * 29, -20, 12, 22, 'metal', 2)) +
    r(60, -6, 186, 116, 'head', 3) +
    p('M52 -8H70V104q8 0 8 8H60q-8 0 -8 -8z', 'metal') +
    [100, 133, 166].map((x) => r(x, 14, 11, 64, 'slot', 5)).join('') +
    screw(218, 16) +
    p('M212 66h14', 'thin') +
    N(4, (i) => r(252, 6 + i * 20, 32, 14, 'metal', 4) + p(`M272 ${13 + i * 20}h20`, 'thin')) +
    p('M326 0V86') +
    r(334, 14, 5, 58, 'slot', 1),
  hwShortTop: () =>
    r(236, 3, 484, 134, 'body') +
    r(146, 0, 98, 140, 'head', 3) +
    r(172, 0, 14, 50, 'metal', 2) +
    r(172, 90, 14, 50, 'metal', 2) +
    r(226, 0, 14, 140, 'metal', 2) +
    r(138, -2, 18, 144, 'metal', 5) +
    N(6, (i) => r(270, 18 + i * 20, 4, 4, 'ink', 1)) +
    p('M326 3V137') +
    r(338, 12, 12, 12, 'hole', 6) +
    [14, 117].map((y) => r(676, y, 9, 9, 'hole', 2) + r(698, y, 9, 9, 'hole', 2)).join(''),
  hwShortSide: () =>
    p('M236 0H720V70L658 86H236z', 'body') +
    p('M176 -6V-24H190V-6H226V-24H244V110H138V98H142V-6z', 'head') +
    p('M144 -17H160V72Q160 80 168 82Q174 84 172 92Q170 98 164 98H152Q142 98 142 88V-14z', 'metal') +
    p('M184 14H216L231 30V69H169V30z', 'metal') +
    `<path d="M200 24L221 61H179z" style="fill:#e7af06"/>` +
    p('M193 53q-4 -5 0 -9t0 -8M200 53q-4 -5 0 -9t0 -8M207 53q-4 -5 0 -9t0 -8', 'thin') +
    N(4, (i) => r(246, 3 + i * 21.5, 14, 17, 'slot', 1)) +
    N(3, (i) => p(`M260 ${22 + i * 21.5}h28`, 'thin')) +
    r(303, 34, 12, 12, 'hole', 1) +
    p('M326 0V86'),
  hwBack: (d) =>
    r(236, 3, 484, 134, 'body') +
    r(620, 10, 94, 120, 'dkh', 2) +
    r(627, 20, 66, 100, 'pcb', 2) +
    N(10, (i) => r(657, 26 + i * 9, 32, 5, 'gold', 1)) +
    r(60, 0, 186, 140, 'head', 3) +
    r(52, 0, 12, 140, 'metal', 3) +
    p('M60 42H104L122 56V84L104 98H60z', 'metal') +
    r(60, 40, 16, 60, 'hole', 2) +
    [16, 124].map((y) => screw(98, y) + screw(216, y) + r(124, y - 7, 64, 14, 'hole', 7)).join('') +
    p('M279 3V22q0 6 6 6H320q6 0 6 -6V3M279 137V118q0 -6 6 -6H320q6 0 6 6V137', 'thin') +
    r(298, 10, 10, 9, 'hole', 1) +
    r(298, 121, 10, 9, 'hole', 1) +
    p('M276 60L292 64V76L276 80z', 'metal') +
    r(340, 12, 274, 116, 'label', 7) +
    t(356, 42, 20, d.brand) +
    t(356, 62, 14, d.model) +
    lines(356, 78, [120, 150, 136, 90]) +
    matrix(552, 72, 9, 5),
  avmSide: () =>
    p('M210 0H720V64Q718 86 696 86H210z', 'body') +
    p('M10 -4H244V8Q244 18 234 18H222Q212 18 212 28V78H244V110H10z', 'head') +
    p('M212 78H36V88H26V78', 'thin') +
    r(10, -10, 16, 16, 'latch', 3) +
    p('M12 6V104q0 8 10 6') +
    p('M326 26H264V54H326', 'hole') +
    r(640, 34, 20, 16, 'slot', 1),
  avmBack: () =>
    r(244, 3, 476, 134, 'body') +
    end(626) +
    r(644, 28, 62, 84, 'pcb', 2) +
    N(10, (i) => r(664, 32 + i * 7.8, 38, 4.8, 'gold', 1)) +
    r(12, 0, 232, 140, 'head', 3) +
    r(0, 34, 14, 72, 'metal', 3) +
    r(36, 58, 34, 24, 'slot', 2),
  aBack: (d) =>
    r(244, 3, 476, 134, 'body') +
    end(626) +
    r(644, 28, 62, 84, 'pcb', 2) +
    N(10, (i) => r(664, 32 + i * 7.8, 38, 4.8, 'gold', 1)) +
    r(12, 0, 232, 140, 'head', 3) +
    p('M12 30H40V48H30V92H40V110H12', 'thin') +
    r(0, 34, 14, 72, 'metal', 3) +
    tri(272, 70),
  zSide: (d) =>
    p('M244 0H720V66Q718 86 698 86H244z', 'body') +
    r(32, -8, 212, 118, 'head', 7) +
    p('M50 90H204V66H244M50 90V104H244', 'thin') +
    p('M32 -4L10 -8V104q2 8 10 8H32') +
    r(2, -14, 15, 14, 'latch', 6) +
    r(277, 30, 36, 24, 'metal', 7) +
    p('M282 48q13 -14 26 0', 'thin') +
    r(620, 10, 30, 24, 'hole', 3) +
    p('M620 28h30', 'thin'),
  twBack: (d) =>
    r(244, 3, 476, 134, 'body') +
    r(24, 0, 220, 140, 'head', 3) +
    p('M24 6H8V134H24') +
    r(34, 8, 192, 124, 'metal', 10) +
    r(60, 52, 44, 36, 'thin', 3) +
    r(74, 60, 18, 20, 'hole', 2) +
    p('M276 42H370M276 98H370') +
    r(278, 58, 18, 26, 'hole', 2) +
    r(322, 56, 44, 30, 'slot', 1) +
    p('M720 3H618V34H574V106H618V137H720z', 'recess') +
    r(582, 34, 106, 72, 'pcb', 2) +
    r(600, 42, 24, 12, 'gold', 1) +
    r(600, 86, 24, 12, 'gold', 1) +
    N(9, (i) => r(652, 38 + i * 7.4, 34, 5, 'gold', 1)),
  afTop: (d) =>
    r(224, 3, 496, 134, 'body') +
    r(8, 0, 218, 140, 'head', 3) +
    p('M8 6H216M8 134H216', 'thin') +
    slot(54, 20) +
    p('M76 70L98 52V63H124V52L146 70L124 88V77H98V88z', 'metal') +
    screw(134, 14) +
    screw(134, 126) +
    r(160, 2, 58, 136, 'label', 1) +
    p('M189 46L212 92H166z', '') +
    p('M180 84q-5 -7 0 -13t0 -13M189 84q-5 -7 0 -13t0 -13M198 84q-5 -7 0 -13t0 -13', 'thin') +
    r(232, 4, 70, 132, 'metal', 2) +
    N(7, (i) => r(246, 13 + i * 17, 38, 11, 'slot', 1)) +
    `<circle cx="302" cy="70" r="6" class="metal"/>` +
    p('M302 3V137M596 4V12H692V128H596V136', 'thin') +
    r(-6, 10, 14, 120, 'latch', 4),
  afSide: (d) =>
    p('M300 14H600L720 24V90L600 102H300z', 'body') +
    p('M300 40H596V14', 'thin') +
    r(230, 14, 72, 88, 'metal', 2) +
    N(4, (i) => r(246, 23 + i * 18.5, 36, 13, 'slot', 1)) +
    r(12, 0, 220, 112, 'head', 3) +
    p('M124 0V10H184V38H232M12 96H232', 'thin') +
    p('M6 4L2 100q0 8 10 6') +
    r(0, -6, 15, 15, 'latch', 4),
  afmBack: (d) =>
    open(628) +
    p('M8 0H240V36H224V102H240V140H8z', 'head') +
    p('M8 8H-6V38H8M8 132H-6V102H8', 'metal') +
    p('M8 44h20v10H14v32h16v10H8', 'metal') +
    screw(148, 12) +
    screw(152, 128) +
    p('M224 50h16M224 88h16', 'thin') +
    p('M240 42h48v56h-48z', 'thin') +
    p('M272 60L286 70L272 80z', 'metal') +
    [8, 112].map((y) => r(246, y, 74, 20, 'metal', 4) + r(292, y + 6, 14, 8, 'thin', 1)).join('') +
    r(328, 12, 290, 116, 'recess', 2) +
    r(334, 17, 278, 106, 'label', 7) +
    t(350, 44, 20, d.brand) +
    t(350, 64, 13, d.model) +
    lines(350, 78, [96, 130, 224, 240], 12) +
    r(512, 26, 88, 40, 'thin', 2),
  odiPins: (d) =>
    plug(0, 140) +
    r(236, 3, 484, 134, 'body') +
    r(0, 0, 240, 140, 'head', 4) +
    p('M4 47H43a11 11 0 0 1 0 22H4z', 'slot') +
    pins +
    r(-2, 12, 12, 116, 'latch', 4) +
    N(6, (i) => r(258, 15 + i * 19, 44, 11, 'hole', 4)) +
    p('M322 3V137', 'thin') +
    r(322, 12, 372, 116, 'recess', 2) +
    r(694, 3, 26, 18, 'metal', 3) +
    r(694, 119, 26, 18, 'metal', 3) +
    p('M694 21v98', 'thin'),
  odiSide: (d) =>
    N(10, (i) => r(16 + i * 22.5, -11, 11, 14, 'metal', 2)) +
    p('M236 3H720V54Q718 88 690 89H236z', 'body') +
    r(0, 0, 240, 113, 'head', 4) +
    N(4, (i) => r(26, 14 + i * 17, 204, 9, 'hole', 4)) +
    p('M14 92H240M14 92V108', 'thin') +
    p('M2 4L12 104') +
    r(-4, -6, 14, 15, 'latch', 4) +
    r(246, 30, 18, 22, 'hole', 4) +
    N(3, (i) => r(272, 22 + i * 17, 40, 13, 'slot', 1)) +
    r(480, 64, 26, 9, 'hole', 3) +
    r(604, 64, 26, 9, 'hole', 3),
  odiBack: (d) =>
    plug(0, 140) +
    open(634) +
    r(0, 0, 240, 140, 'head', 4) +
    p('M2 46H116L128 54H238M2 94H116L128 86H238') +
    p('M206 54V86M206 60h30v20h-30', 'thin') +
    p('M262 46h34v48h-34', 'thin') +
    p('M272 58L292 70L272 82z', 'metal') +
    p('M316 14h-40v22h40M316 24h-26M316 126h-40v-22h40M316 116h-26', 'thin') +
    r(342, 20, 266, 100, 'label', 6) +
    t(358, 46, 17, 'XPON ONU STICK') +
    t(358, 66, 14, 'DFP-34X-2C2') +
    lines(358, 80, [150, 120, 168], 12) +
    matrix(560, 72, 8, 4.5),
  zteBack: (d) =>
    open(634) +
    r(-62, 0, 302, 140, 'head', 3) +
    r(-74, 8, 14, 124, 'metal', 2) +
    p('M-60 46H238M-60 92H238') +
    r(157, 46, 26, 46, 'slot', 1) +
    p('M183 49h53M183 89h53M236 50v14h-14v12h14v12', 'thin') +
    screw(26, 20) +
    screw(77, 118) +
    [8, 106]
      .map((y) => r(242, y, 80, 26, 'metal', 2) + r(296, y + 9, 14, 8, 'thin', 1) + p(`M242 ${y + 9}h24M242 ${y + 17}h24`, 'thin'))
      .join('') +
    p('M240 46h44v48h-44', 'thin') +
    p('M270 62L280 70L270 78z', 'ink') +
    r(346, 18, 204, 104, 'label', 3) +
    (d.label
      ? labels[d.label](d)
      : t(362, 44, 16, 'GPON ONU SFP') + lines(362, 56, [150]) + bars(362, 66, 160, 24) + lines(372, 106, [120])),
  zteTop: () =>
    r(236, 3, 484, 134, 'body') +
    r(-62, 0, 306, 140, 'head', 4) +
    p('M-54 58H0a12 12 0 0 1 0 24H-54z', 'slot') +
    r(-70, 14, 14, 112, 'latch', 4) +
    N(10, (i) => r(248, 8 + i * 12.8, 26, 8, 'slot', 1)) +
    p('M279 3V137M318 3V137M660 3V137', 'thin'),
  zteSide: () =>
    r(236, 0, 484, 86, 'body') +
    r(-62, -4, 306, 116, 'head', 3) +
    N(14, (i) => p(`M${-42 + i * 21} -2V110`, 'thin')) +
    p('M244 62H8V66H-48V96') +
    r(136, 56, 16, 12, 'slot', 2) +
    r(-70, -12, 16, 16, 'latch', 3) +
    p('M-68 4V104q0 8 8 8') +
    N(6, (i) => r(248, 5 + i * 13.4, 26, 8, 'slot', 1)) +
    p('M318 0V86M318 43H660V0') +
    r(450, 37, 18, 12, 'slot', 1),
  finTop: (d) =>
    bodyTop() +
    r(8, 0, 236, 140, 'head', 4) +
    p('M8 58H42a12 12 0 0 1 0 24H8z', 'slot') +
    [
      [2, 20],
      [26, 44],
      [50, 104],
      [74, 104],
      [98, 44],
      [122, 20]
    ]
      .map(([y, x]) => p(`M${x} ${y + 8}L${x + 9} ${y}H226L242 ${y + 8}L226 ${y + 16}H${x + 9}z`, 'metal'))
      .join('') +
    p('M76 63L66 70L76 77zM84 63L94 70L84 77z', 'metal') +
    r(0, 10, 14, 120, 'latch', 4) +
    label(d, 424, 286),
  finSide: (d) =>
    p('M22 2L36 -16H214L242 2z', 'metal') +
    p('M244 0H720V66Q718 86 696 86H244z', 'body') +
    r(8, 0, 236, 112, 'head', 4) +
    p('M24 104H214V88H244', 'thin') +
    r(0, -2, 14, 14, 'latch', 4) +
    p('M4 12V96q0 10 8 10') +
    r(268, 34, 56, 20, 'hole', 2) +
    r(640, 38, 20, 14, 'slot', 1),
  finBack: (d) =>
    r(244, 3, 476, 134, 'body') +
    r(606, 3, 114, 134, 'recess', 2) +
    r(634, 18, 74, 104, 'thin', 12) +
    r(622, 24, 84, 92, 'pcb', 2) +
    N(10, (i) => r(650, 29 + i * 8.5, 52, 5.5, 'gold', 1)) +
    r(4, 0, 240, 140, 'head', 3) +
    r(-18, 10, 26, 34, 'metal', 2) +
    r(-18, 96, 26, 34, 'metal', 2) +
    p('M8 44h20v52H8', 'metal') +
    [14, 30, 46, 62, 78, 94, 110, 126].map((y, k) => p(k < 2 ? `M92 ${y}H236` : k > 5 ? `M34 ${y}H168` : `M40 ${y}H236`, 'thin')).join('') +
    screw(66, 20) +
    screw(196, 122) +
    p('M236 54h16v32h-16', 'thin'),
  hiSide: () =>
    N(6, (i) => r(124 + i * 20, -16, 7, 20, 'metal', 1)) +
    p('M236 0H650L720 6V72L655 86H236z', 'body') +
    r(4, -2, 236, 114, 'head', 3) +
    p('M22 -2V112M4 90H22', 'thin') +
    N(12, (i) => r(58 + i * 14.6, 14, 6, 76, 'hole', 1)) +
    p('M100 14V8H146V2H240', 'thin') +
    r(-22, -4, 24, 108, 'latch', 2) +
    N(4, (i) => p(`M250 ${16 + i * 17}q12 -8 24 0t24 0`)) +
    p('M312 0V86'),
  hiBack: (d) =>
    open(628) +
    r(4, 0, 236, 140, 'head', 3) +
    r(-22, 16, 24, 108, 'latch', 2) +
    p('M4 46h16v10h16v28H20v10H4', 'metal') +
    [0, 113].map((y) => N(5, (i) => r(22 + i * 16, y, 8, 27, 'thin', 1)) + N(5, (i) => r(130 + i * 16, y, 8, 27, 'thin', 1))).join('') +
    screw(112, 15) +
    screw(224, 15) +
    screw(112, 125) +
    screw(224, 125) +
    [6, 112].map((y) => r(246, y, 64, 22, 'metal', 2) + r(250, y + 5, 20, 12, 'thin', 1) + r(284, y + 5, 20, 12, 'thin', 1)).join('') +
    p('M290 60L304 70L290 80z', 'metal') +
    r(322, 12, 294, 116, 'recess', 4) +
    r(330, 18, 278, 104, 'label', 7) +
    t(346, 44, 19, 'Hisense') +
    t(436, 44, 15, d.model) +
    matrix(352, 60, 10, 5) +
    lines(436, 60, [130, 110, 96, 140]),
  fmTop: (d) =>
    plug(0, 140) +
    bodyTop() +
    r(0, 0, 244, 140, 'head', 4) +
    slot(66) +
    p('M104 70L126 52V62H166V52L188 70L166 88V78H126V88z', 'latch') +
    r(-2, 10, 17, 120, 'latch', 5) +
    label(d, 424, 286),
  fmSide: () =>
    plug(-2, 112) +
    p('M244 0H720V56L706 72H610V86H244z', 'body') +
    r(0, -4, 244, 114, 'head', 4) +
    p('M22 110V94H196L214 80H244') +
    r(-2, -11, 16, 16, 'latch', 5) +
    p('M4 5V104q0 9 12 9') +
    r(318, 28, 40, 20, 'metal', 3) +
    r(578, 18, 24, 24, 'slot', 2),
  fmBack: () =>
    plug(0, 140) +
    r(236, 3, 484, 134, 'body') +
    contacts(612) +
    r(0, 0, 244, 140, 'head', 4) +
    p('M0 38H62V102H0', 'hole') +
    r(-4, 20, 14, 24, 'metal', 3) +
    r(-4, 96, 14, 24, 'metal', 3) +
    r(4, 54, 40, 32, 'metal', 8) +
    p('M272 60L290 70L272 80z', 'metal'),
  conTop: () =>
    r(236, 3, 484, 134, 'body') +
    r(-10, 0, 254, 140, 'head', 3) +
    p('M0 58H40a12 12 0 0 1 0 24H0z', 'slot') +
    r(-22, 10, 24, 120, 'metal', 3) +
    r(-15, 22, 10, 96, 'latch', 2) +
    [69, 161].map((x) => N(5, (i) => r(x, 3 + i * 28, 77, 20, 'metal', 2) + r(x + 28, 8 + i * 28, 21, 10, 'hole', 1))).join('') +
    N(9, (i) => r(247, 7 + i * 14.4, 22, 9, 'slot', 2)) +
    p('M343 3V14L370 22V118L343 126V137M650 3V137', 'thin') +
    [31, 85].map((y) => r(290, y, 48, 24, 'hole', 2) + r(296, y + 4, 42, 16, 'metal', 1)).join(''),
  conSide: (d) =>
    [69, 161].map((x) => r(x, -14, 77, 18, 'metal', 2)).join('') +
    p('M236 6H664L720 16V84L700 94H236z', 'body') +
    r(-6, 0, 250, 82, 'head', 3) +
    r(28, 80, 216, 34, 'head', 3) +
    r(-22, -4, 18, 92, 'plug', 2) +
    p('M-10 -4H8V34L30 84V108H-6V88H-10z', 'metal') +
    r(-6, 2, 9, 9, 'latch', 1) +
    `<circle cx="12" cy="97" r="7" class="hole"/>` +
    N(5, (i) => r(247, 12 + i * 16, 22, 9, 'slot', 2)) +
    r(286, 26, 7, 10, 'thin', 2) +
    p('M332 6V94M332 78H572a7 7 0 0 1 0 14', 'thin') +
    (d.sideLabel ? r(354, 18, 200, 48, 'label', 4) + bars(364, 26, 180, 20) + p('M390 56h128', 'thin') : ''),
  conBack: (d) =>
    open(634) +
    r(-6, 3, 250, 134, 'head', 3) +
    r(32, 0, 212, 48, 'metal', 2) +
    r(32, 92, 212, 48, 'metal', 2) +
    r(-2, 54, 228, 32, 'metal', 2) +
    r(-22, 14, 18, 112, 'metal', 3) +
    screw(116, 24) +
    screw(116, 116) +
    p('M226 62h16v16h-16M240 48h10v8h-10M240 84h10v8h-10', 'thin') +
    p('M268 58L288 70L268 82z', 'metal') +
    [6, 112].map((y) => r(250, y, 80, 22, 'metal', 7) + r(266, y + 7, 16, 8, 'thin', 4) + r(302, y + 7, 16, 8, 'thin', 4)).join('') +
    label(d, 340, 284),
  // from the mechanical diagram and the photo of its datasheet, 10 units for each mm
  mkTop: (d) =>
    r(-88, 38, 62, 58, 'latch', 3) +
    p('M-66 38V96') +
    r(36, 2, 684, 130, 'body', 3) +
    r(-30, 0, 66, 134, 'head', 2) +
    p('M-30 57H24a10 10 0 0 1 0 20H-30z', 'slot') +
    r(79, 53, 21, 28, 'hole', 2) +
    [13, 87].map((y) => r(276, y, 62, 32, 'hole', 5) + r(286, y + 4, 52, 24, 'metal', 2)).join('') +
    r(353, 13, 338, 108, 'recess', 10) +
    labels.mikrotik(d),
  mkSide: () =>
    p('M-30 90H-74a9 9 0 1 0 7 15', '') +
    p('M36 0H720V32L645 84H36z', 'body') +
    p('M-30 0H36V84H244L168 114H55L36 101H-30z', 'head') +
    p('M36 5H716', 'thin') +
    r(56, 15, 19, 17, 'hole', 2) +
    r(300, 20, 60, 32, 'hole', 5) +
    r(308, 25, 52, 22, 'metal', 2) +
    r(269, 59, 17, 10, 'hole', 2) +
    r(580, 27, 19, 25, 'hole', 2) +
    `<circle cx="75" cy="106" r="4" class="hole"/>`,
  mkBack: () =>
    r(36, 1, 684, 132, 'body', 3) +
    r(-30, 0, 275, 134, 'head', 2) +
    r(615, 2, 105, 130, 'recess', 2) +
    r(615, 15, 75, 104, 'pcb', 5) +
    N(10, (i) => r(640, 24 + i * 8.8, 46, 5.4, 'gold', 1)) +
    [3, 113].map((y) => r(587, y, 15, 18, 'metal', 1)).join('') +
    r(-88, 37, 150, 60, 'metal', 3) +
    p('M-60 37V97') +
    p('M62 45H14a12 12 0 0 0 -12 12V77a12 12 0 0 0 12 12H62', 'thin') +
    p('M62 20H84L102 34H274L290 45V89L274 100H102L84 114H62z', 'metal') +
    p('M130 34V100M245 34V100', 'thin') +
    p('M272 54L296 67L272 80z', 'hole'),
  // from the mechanical diagram of its datasheet, 10 units for each mm
  fsTop: () =>
    r(236, 3, 484, 134, 'body') +
    r(-56, 0, 300, 140, 'head', 2) +
    N(11, (i) => r(-29 + i * 26.1, 0, 12.5, 140, 'metal', 1)) +
    p('M-80 59H-24a11 11 0 0 1 0 22H-80z', 'slot') +
    r(-80, 8, 18, 124, 'latch', 4) +
    r(71, 34, 20, 72, 'hole', 2) +
    screw(81, 18) +
    screw(81, 122) +
    N(5, (i) => r(249, 9 + i * 26, 25, 18, 'slot', 2) + `<circle cx="284" cy="${18 + i * 26}" r="3" class="ink"/>`) +
    [28, 104].map((y) => r(327, y, 16, 9, 'hole', 1)).join('') +
    p('M366 3V137M713 3V137', 'thin') +
    screw(694, 20) +
    screw(694, 120),
  fsSide: () =>
    p('M236 0H720V72L674 84H236z', 'body') +
    N(11, (i) => r(-29 + i * 26.1, -32, 12.5, 36, 'metal', 1)) +
    p('M-76 6L-62 -4H244V102H-80V6z', 'head') +
    r(-58, 20, 290, 10, 'hole', 5) +
    r(-48, 41, 280, 10, 'hole', 5) +
    r(-38, 62, 224, 10, 'hole', 5) +
    p('M-58 84H100L118 102', 'thin') +
    r(190, 76, 42, 20, 'metal', 2) +
    r(204, 81, 13, 9, 'slot', 1) +
    p('M-62 -14L-72 8V78L-62 86') +
    r(-70, -18, 14, 14, 'latch', 7) +
    N(4, (i) => r(249, 10 + i * 18, 25, 12, 'slot', 2)) +
    p('M366 0V84M366 14H678M678 0V84', 'thin'),
  serTop: (d) =>
    `<circle cx="-46" cy="70" r="34" class="plug"/><circle cx="-46" cy="70" r="18" class="metal"/>` +
    r(-22, 14, 26, 112, 'plug', 4) +
    r(236, 3, 484, 134, 'body') +
    r(0, 0, 184, 140, 'head', 4) +
    p('M100 0L138 70L100 140', 'thin') +
    slot(74, 18) +
    p('M44 98h16v-7l14 12l-14 12v-7H44z', 'metal') +
    r(-4, 8, 17, 120, 'latch', 4) +
    r(184, 3, 82, 134, 'metal', 2) +
    N(6, (i) => r(190, 10 + i * 21, 56, 14, 'hole', 4)) +
    p('M250 3V137', 'thin') +
    r(278, 12, 372, 116, 'label', 4) +
    t(292, 36, 15, 'GPON SFP ONT') +
    t(424, 36, 13, 'Sercomm FGS202') +
    matrix(294, 46, 13, 5.4) +
    lines(382, 56, [130, 150, 120, 90, 110]) +
    p('M562 78a16 16 0 1 0 0 28M600 78a16 16 0 1 0 0 28M586 92h12', 'ce'),
  serBack: () =>
    r(236, 3, 484, 134, 'body') +
    r(0, 0, 184, 140, 'head', 4) +
    p('M0 26H22V42H48M0 114H22V98H48') +
    p('M4 50H38L54 62V78L38 90H4', 'metal') +
    p('M0 56a14 14 0 0 1 0 28z', 'slot') +
    r(184, 3, 82, 134, 'metal', 2) +
    r(170, 2, 16, 136, 'hole', 3) +
    r(134, 46, 12, 48, 'slot', 1) +
    r(144, 46, 40, 48, 'metal', 2) +
    p('M186 28h44M186 112h44', 'thin') +
    p('M218 62L228 70L218 78z', 'ink') +
    r(280, 14, 250, 112, 'recess', 3) +
    r(560, 12, 142, 116, 'dkf', 2) +
    r(566, 24, 98, 92, 'pcb', 2) +
    N(9, (i) => r(616, 29 + i * 9.4, 44, 6, 'gold', 1)),
  hlTop: (d) =>
    plug(0, 140) +
    r(244, 3, 476, 134, 'body') +
    p('M622 3V137') +
    r(26, 0, 218, 140, 'head', 3) +
    r(0, -4, 30, 148, 'metal', 3) +
    p('M20 58H62a12 12 0 0 1 0 24H20z', 'slot') +
    spring(258, 16) +
    spring(258, 97) +
    label(d, 326, 286),
  hlSide: (d) =>
    plug(4, 104) +
    p('M244 0H720V70L700 86H244z', 'body') +
    p('M622 0V86') +
    r(26, 0, 218, 112, 'head', 3) +
    r(0, -4, 30, 118, 'metal', 3) +
    `<circle cx="14" cy="102" r="5" class="thin"/>` +
    N(6, (i) => r(48 + i * 32, 22, 7, 72, 'hole', 3) + `<circle cx="${51.5 + i * 32}" cy="86" r="3" class="ink"/>`) +
    p('M256 18h52M256 30h52', 'thin') +
    N(6, (i) => `<circle cx="${360 + i * 48}" cy="18" r="4" class="ink"/><circle cx="${336 + i * 48}" cy="60" r="4" class="ink"/>`) +
    r(474, 14, 20, 8, 'ink', 1) +
    r(288, 42, 24, 8, 'ink', 1) +
    r(586, 42, 24, 8, 'ink', 1),
  hgTop: (d) =>
    bodyTop() +
    r(24, 0, 220, 140, 'head', 3) +
    r(6, 6, 20, 128, 'metal', 3) +
    p('M8 54H78a16 16 0 0 1 0 32H8z', 'slot') +
    p('M32 35H244M104 70H244M32 105H244') +
    r(0, 16, 14, 108, 'latch', 4) +
    r(424, 22, 286, 96, 'label', 3) +
    t(438, 50, 24, 'HALNY') +
    t(550, 48, 18, 'HL-GSFP') +
    lines(438, 68, [70, 110]) +
    p('M610 68a16 16 0 1 0 0 28M648 68a16 16 0 1 0 0 28M634 82h12', 'ce'),
  hgBack: (d) =>
    r(244, 3, 476, 134, 'body') +
    r(24, 0, 220, 140, 'head', 3) +
    r(6, 6, 20, 16, 'metal', 3) +
    r(6, 118, 20, 16, 'metal', 3) +
    r(42, 18, 184, 104, 'metal', 12) +
    r(74, 54, 32, 32, 'thin', 3) +
    r(82, 62, 18, 16, 'hole', 2) +
    p('M272 48H366M272 92H366') +
    r(282, 58, 18, 24, 'hole', 2) +
    r(326, 56, 34, 28, 'slot', 1) +
    p('M720 6H606V34H570V106H606V134H720', 'recess') +
    r(576, 36, 120, 68, 'pcb', 2) +
    N(9, (i) => r(652, 40 + i * 7, 42, 4.5, 'gold', 1)),
  hxTop: (d) =>
    plug(-6, 152) +
    r(244, 3, 476, 134, 'body') +
    p('M244 70H392', 'thin') +
    r(0, -4, 246, 148, 'dkh', 5) +
    [8, 48, 82, 122].map((y, k) => r(k == 0 || k == 3 ? 18 : 46, y, k == 0 || k == 3 ? 222 : 194, 10, 'dkf', 2)).join('') +
    [20, 80].map((y) => r(318, y, 66, 40, 'metal', 3) + p(`M330 ${y + 13}q20 -8 44 0M330 ${y + 27}q20 8 44 0`)).join('') +
    label(d, 404, 300),
  hxSide: (d) =>
    plug(4, 104) +
    r(18, -34, 224, 40, 'dkf', 4) +
    p('M244 0H720V66L706 86H244z', 'body') +
    r(0, 0, 246, 114, 'dkh', 5) +
    p('M20 88H234', 'thin') +
    r(264, 28, 58, 26, 'hole', 2) +
    p('M264 41h50', 'thin') +
    r(590, 34, 34, 24, 'hole', 2),
  wasTop: (d) =>
    plug(0, 140) +
    r(244, 3, 476, 134, 'body') +
    r(0, 0, 244, 140, 'head', 3) +
    p('M40 0V140', 'thin') +
    r(48, 4, 188, 132, 'metal', 2) +
    [0, 1].map((b) => N(5, (i) => r(54 + b * 92, 8 + i * 28, 84, 10, 'hole', 1))).join('') +
    p('M250 20q30 8 60 2M250 52q30 8 60 2M250 88q30 -8 60 -2M250 120q30 -8 60 -2') +
    r(330, 34, 16, 16, 'thin', 1) +
    r(330, 90, 16, 16, 'thin', 1) +
    p('M400 18H662V122H400L374 70z', 'recess') +
    r(676, 3, 44, 60, 'metal', 2) +
    r(676, 77, 44, 60, 'metal', 2),
  wasSide: (d) =>
    plug(4, 104) +
    r(54, -92, 84, 78, 'metal', 2) +
    r(146, -92, 84, 78, 'metal', 2) +
    r(48, -16, 188, 18, 'metal', 2) +
    p('M244 0H720V66L690 86H244z', 'body') +
    r(0, 0, 244, 112, 'head', 3) +
    p('M40 0V112') +
    `<circle cx="18" cy="88" r="9" class="metal"/>` +
    N(9, (i) => r(56 + i * 20, 14, 9, 64, 'hole', 4)) +
    p('M52 88H140v-6h12v6H236', 'thin') +
    combS(250, 44, 4) +
    r(312, 34, 16, 16, 'thin', 1),
  wasBack: (d) =>
    plug(0, 140) +
    open(616) +
    r(0, 0, 244, 140, 'head', 3) +
    p('M40 0V140', 'thin') +
    [6, 88].map((y) => r(56, y, 184, 46, 'metal', 5)).join('') +
    p('M74 18H232M56 122H136v6h12v-6H232', 'thin') +
    r(24, 61, 206, 18, 'metal', 4) +
    r(12, 30, 20, 22, 'metal', 3) +
    r(12, 88, 20, 22, 'metal', 3) +
    p('M250 14q26 -10 52 0q-26 12 -52 0zM250 126q26 -12 52 0q-26 10 -52 0z', 'hole') +
    r(258, 44, 56, 52, 'thin', 1) +
    p('M290 62L304 70L290 78z', 'ink') +
    label(d, 344, 256),
  ptTop: (d) =>
    r(244, 3, 476, 134, 'body') +
    p('M334 3H398V22L420 40V100L398 118V137H334', 'thin') +
    p('M666 3V137', 'thin') +
    r(0, 0, 244, 140, 'head', 3) +
    r(-8, 2, 34, 136, 'metal', 3) +
    r(-2, 18, 16, 104, 'latch', 2) +
    slot(74, 22) +
    [0, 1].map((b) => N(5, (i) => r(92 + b * 74, 8 + i * 28.5, 66, 10, 'metal', 1))).join('') +
    combT(250, 34, 7) +
    [26, 82].map((y) => r(316, y, 46, 32, 'thin', 2) + p(`M326 ${y + 16}q12 -8 26 0q-12 8 -26 0z`, 'slot')).join(''),
  ptSide: (d) =>
    r(92, -22, 66, 24, 'metal', 2) +
    r(166, -22, 66, 24, 'metal', 2) +
    p('M244 0H666L720 14V86H244z', 'body') +
    r(20, 0, 224, 112, 'head', 3) +
    p('M24 78H244', 'thin') +
    p('M-8 0H30L4 112H-2q-8 0 -8 -10z', 'metal') +
    r(-10, -2, 14, 16, 'latch', 2) +
    `<circle cx="4" cy="92" r="8" class="metal"/>` +
    combS(250, 32, 5) +
    r(306, 36, 10, 16, 'thin', 1) +
    p('M400 62H610V22', 'thin'),
  wtTop: (d) =>
    plug(0, 140) +
    r(244, 3, 476, 134, 'body') +
    r(0, 0, 244, 140, 'head', 3) +
    slot(66, 20) +
    p('M88 70l12 -10v20zM110 70l12 -10v20z', 'metal') +
    screw(128, 16) +
    screw(128, 124) +
    N(6, (i) => r(144 + i * 17, 2, 8, 136, 'metal', 1)) +
    r(0, 10, 14, 120, 'latch', 4) +
    combT(250, 40, 8) +
    p('M340 3V137', 'thin') +
    r(306, 16, 20, 14, 'thin', 1) +
    r(306, 110, 20, 14, 'thin', 1) +
    r(346, 10, 330, 120, 'recess', 3) +
    label(d, 356, 310) +
    p('M682 3V137'),
  wtSide: (d) =>
    plug(4, 104) +
    N(6, (i) => r(144 + i * 17, -36, 8, 38, 'metal', 1)) +
    p('M244 0H682L720 26V86H244z', 'body') +
    r(0, 0, 244, 112, 'head', 3) +
    p('M10 24H244', 'thin') +
    r(-2, -5, 14, 14, 'latch', 4) +
    combS(250, 40, 6) +
    p('M340 0V86', 'thin'),
  spTop: (d) =>
    bodyTop() +
    r(24, 0, 220, 140, 'head', 5) +
    r(38, 11, 190, 33, 'metal', 4) +
    r(38, 96, 190, 33, 'metal', 4) +
    p('M16 58H74a12 12 0 0 1 0 24H16', 'hole') +
    p('M24 0L12 8M24 140L12 132') +
    r(0, 6, 13, 128, 'latch', 5) +
    label(d, 424, 286),
  aTop: (d) =>
    bodyTop() +
    r(10, 0, 234, 140, 'head', 4) +
    p('M10 63H58a7 7 0 0 1 0 14H10', 'slot') +
    p('M104 59L86 70L104 81zM126 59L144 70L126 81z', 'metal') +
    r(12, 8, 15, 124, 'latch', 3) +
    p('M12 8L20 -6M12 132L20 146') +
    label(d, 424, 286),
  zTop: (d) =>
    bodyTop() +
    r(32, 0, 212, 140, 'head', 4) +
    p(
      'M52 9H244M52 31H244M52 9a11 11 0 0 0 0 22M104 38H244M104 60H244M104 38L88 46a10 10 0 0 0 8 14h8M104 80H244M104 102H244M104 80h-8a10 10 0 0 0 -8 14L104 102M52 109H244M52 131H244M52 109a11 11 0 0 0 0 22'
    ) +
    p('M32 54H64a16 16 0 0 1 0 32H32z', 'hole') +
    p('M44 62H62a8 8 0 0 1 0 16H44z', 'metal') +
    p('M32 4H20q-4 -14 -12 -8V148q8 6 12 -10H32') +
    r(0, 16, 14, 108, 'latch', 5) +
    label(d, 424, 286)
}

/** Views of each case: side seen, function that draws it, space above it, height. `left` is the first x that is used. */
const shells = {
  sourcephotonics: {
    left: -8,
    views: [
      ['top', 'spTop', 0, 140],
      ['side', 'spSide', 14, 90],
      ['bottom', 'spBack', 0, 140]
    ]
  },
  arrows: {
    left: -8,
    views: [
      ['top', 'aTop', 6, 146],
      ['side', 'aSide', 10, 110],
      ['bottom', 'aBack', 0, 140]
    ]
  },
  cig: {
    left: -8,
    views: [
      ['top', 'aTop', 6, 146],
      ['side', 'avmSide', 10, 110],
      ['bottom', 'avmBack', 0, 140]
    ]
  },
  ubiquiti: {
    left: -8,
    views: [
      ['top', 'ubTop', 0, 140],
      ['side', 'ubSide', 32, 104],
      ['bottom', 'ubBack', 0, 140]
    ]
  },
  nokiaX: {
    left: -80,
    views: [
      ['top', 'xsTop', 6, 150],
      ['side', 'xsSide', 26, 116]
    ]
  },
  zaram: {
    left: -8,
    views: [
      ['top', 'zaTop', 0, 142],
      ['side', 'zaSide', 6, 112]
    ]
  },
  optixstar: {
    left: 44,
    views: [
      ['top', 'hwTop', 0, 142],
      ['side', 'hwSide', 22, 114],
      ['bottom', 'hwBack', 0, 140]
    ]
  },
  optixstarShort: {
    left: 130,
    views: [
      ['top', 'hwShortTop', 0, 142],
      ['side', 'hwShortSide', 26, 112]
    ]
  },
  tw: {
    left: -8,
    views: [
      ['top', 'zTop', 10, 150],
      ['side', 'zSide', 10, 112],
      ['bottom', 'twBack', 0, 140]
    ]
  },
  fins: {
    left: -26,
    views: [
      ['top', 'finTop', 0, 140],
      ['side', 'finSide', 18, 112],
      ['bottom', 'finBack', 0, 140]
    ]
  },
  odi: {
    left: -80,
    views: [
      ['top', 'odiPins', 0, 140],
      ['side', 'odiSide', 12, 113],
      ['bottom', 'odiBack', 0, 140]
    ]
  },
  zte: {
    left: -84,
    views: [
      ['top', 'zteTop', 0, 140],
      ['side', 'zteSide', 14, 114],
      ['bottom', 'zteBack', 0, 140]
    ]
  },
  technicolor: {
    left: -14,
    views: [
      ['top', 'afTop', 0, 140],
      ['side', 'afSide', 6, 112],
      ['bottom', 'afmBack', 0, 140]
    ]
  },
  hisense: {
    left: -30,
    views: [
      ['side', 'hiSide', 18, 114],
      ['bottom', 'hiBack', 0, 140]
    ]
  },
  fibermall: {
    left: -80,
    views: [
      ['top', 'fmTop', 0, 140],
      ['side', 'fmSide', 12, 114],
      ['bottom', 'fmBack', 0, 140]
    ]
  },
  conbic: {
    left: -30,
    views: [
      ['top', 'conTop', 0, 140],
      ['side', 'conSide', 16, 114],
      ['bottom', 'conBack', 0, 140]
    ]
  },
  mikrotik: {
    left: -92,
    views: [
      ['top', 'mkTop', 0, 134],
      ['side', 'mkSide', 0, 114],
      ['bottom', 'mkBack', 0, 134]
    ]
  },
  fsMac: {
    left: -84,
    views: [
      ['top', 'fsTop', 0, 140],
      ['side', 'fsSide', 34, 104]
    ]
  },
  sercomm: {
    left: -88,
    views: [
      ['top', 'serTop', 0, 140],
      ['bottom', 'serBack', 0, 140]
    ]
  },
  hilink: {
    left: -80,
    views: [
      ['top', 'hlTop', 4, 144],
      ['side', 'hlSide', 4, 114]
    ]
  },
  halny: {
    left: -8,
    views: [
      ['top', 'hgTop', 0, 140],
      ['bottom', 'hgBack', 0, 140]
    ]
  },
  halnyX: {
    left: -80,
    views: [
      ['top', 'hxTop', 6, 146],
      ['side', 'hxSide', 36, 114]
    ]
  },
  was110: {
    left: -80,
    views: [
      ['top', 'wasTop', 0, 140],
      ['side', 'wasSide', 94, 112],
      ['bottom', 'wasBack', 0, 140]
    ]
  },
  potron: {
    left: -18,
    views: [
      ['top', 'ptTop', 0, 140],
      ['side', 'ptSide', 24, 112]
    ]
  },
  wintop: {
    left: -80,
    views: [
      ['top', 'wtTop', 0, 140],
      ['side', 'wtSide', 38, 112]
    ]
  }
}

const green = '#11b584'
const grey = '#a9a8b8'
const blue = '#2c84fa'

/** `latch` is the colour of the connector (green SC/APC, blue SC/UPC), `sides` the only sides known for that device. */
export const devices = {
  'alcatel-lucent-o-010s-p': { shell: 'sourcephotonics', brand: 'Alcatel-Lucent', model: 'O-010S-P', latch: blue, sides: ['top'] },
  'avm-g-95sp': { shell: 'cig', brand: 'AVM GmbH', model: 'G-95SP', latch: green },
  'bfw-was-110': { shell: 'was110', brand: 'BFW Solutions', model: 'WAS-110', latch: green },
  'carlitoxxpro-cpgos03-0490-v2': { shell: 'zte', brand: 'CarlitoxxPro', model: 'CPGOS03-0490 v2', latch: blue, label: 'small' },
  'cig-g-95sp': { shell: 'cig', brand: 'CIG', model: 'G-95SP', latch: green },
  'cig-xe-99s': { shell: 'fins', brand: 'CIG', model: 'XE-99S', latch: blue },
  'conbic-pmg3000-d20b-c': { shell: 'conbic', brand: 'CONBIC', model: 'PMG3000-D20B-C', latch: blue, sideLabel: true },
  'd-link-dpn-100-a2': { shell: 'tw', brand: 'D-Link', model: 'DPN-100 Rev A2', latch: blue },
  'd-link-dpn-100-c1': { shell: 'arrows', brand: 'D-Link', model: 'DPN-100 Rev C1', latch: green },
  'allnet-bm410': { shell: 'fins', brand: 'ALLNET', model: 'ALL-BM410-XGSPON-GBIC', latch: green },
  'ecin-en-xgsfpp-omac-v2': { shell: 'was110', brand: 'E.C.I. Networks', model: 'EN-XGSFPP-OMAC-V2', latch: green },
  'fibermall-clb': { shell: 'fibermall', brand: 'FiberMall', model: 'GPON-ONU-CLB+', latch: blue },
  'fibermall-stb': { shell: 'zte', brand: 'FiberMall', model: 'GPON-ONU-STB+', latch: blue, label: 'small' },
  'fs-gpon-onu-34-20bi': { shell: 'sourcephotonics', brand: 'FS.com', model: 'GPON-ONU-34-20BI', latch: green },
  'fs-gpon-sfp-ont-mac-i': { shell: 'fsMac', brand: 'FS.com', model: 'GPON-SFP-ONT-MAC-I', latch: green },
  'fs-xgs-onu-25-20ni': { shell: 'fins', brand: 'FS.com', model: 'XGS-ONU-25-20NI', latch: green },
  'fs-xgs-sfp-ont-mac-i': { shell: 'fsMac', brand: 'FS.com', model: 'XGS-SFP-ONT-MAC-I', latch: green },
  'halny-hl-gsfp': { shell: 'halny', brand: 'HALNy', model: 'HL-GSFP', latch: green },
  'halny-hlx-sfpx': { shell: 'halnyX', brand: 'HALNy', model: 'HLX-SFPX', latch: green },
  'hilink-hl23446': { shell: 'hilink', brand: 'GPON ONU STICK', name: 'Hilink HL23446', model: 'HL23446', latch: blue },
  'hisense-ltf7263': { shell: 'hisense', brand: 'HiSense', model: 'LTF7263-BH+', latch: blue },
  'hisense-ltf7267': { shell: 'hisense', brand: 'HiSense', model: 'LTF7267-BHA+', latch: green },
  'huawei-ma5671a': { shell: 'sourcephotonics', brand: 'Huawei', model: 'MA5671A', latch: green, label: 'huawei' },
  'huawei-s600e': { shell: 'optixstarShort', brand: 'Huawei', model: 'OptiXstar S600E', latch: green },
  'huawei-s800e': { shell: 'optixstar', brand: 'Huawei', model: 'OptiXstar S800E', latch: green },
  'leox-lxt-010s-h': { shell: 'technicolor', brand: 'LEOX', model: 'LXT-010S-H', latch: green },
  'mikrotik-sfponu': { shell: 'mikrotik', brand: 'MikroTik', name: 'MikroTik SFPONU', model: 'S-GPON-ONU', latch: grey },
  'nokia-g-010s-a': { shell: 'arrows', brand: 'Nokia', model: 'G-010S-A', latch: green, label: 'nokia' },
  'nokia-g-010s-b': { shell: 'arrows', brand: 'Nokia', model: 'G-010S-B', latch: blue, label: 'nokia' },
  'nokia-g-010s-p': { shell: 'sourcephotonics', brand: 'Nokia', model: 'G-010S-P', latch: green, label: 'alcatel' },
  'nokia-g-010s-q': { shell: 'arrows', brand: 'Nokia', model: 'G-010S-Q', latch: green, label: 'nokia' },
  'nokia-xs-010s-q': { shell: 'nokiaX', brand: 'Nokia', model: 'XS-010S-Q', latch: green },
  'odi-dfp-34x-2c2': { shell: 'odi', brand: 'ODI', model: 'DFP-34X-2C2', latch: blue },
  'odi-dfp-34g-2c2-zte': { shell: 'zte', brand: 'ODI', model: 'DFP-34G-2C2', latch: blue },
  'potron-x-onu-sfpp': { shell: 'potron', brand: 'Potron', model: 'X-ONU-SFPP', latch: blue },
  'sercomm-fgs202': { shell: 'sercomm', brand: 'Sercomm', model: 'FGS202', latch: green },
  'sourcephotonics-tdfm': { shell: 'sourcephotonics', brand: 'SourcePhotonics', model: 'SPS-34-24T-HP-TDFM', latch: green },
  't-w-twcgpon657': { shell: 'zte', brand: 'T&W', model: 'TWC GPON657', latch: green, label: 'small' },
  'technicolor-afm0002': { shell: 'technicolor', brand: 'Technicolor', model: 'AFM0002', latch: green },
  'technicolor-afm0003': { shell: 'technicolor', brand: 'Technicolor', model: 'AFM0003', latch: green },
  'ufiber-uf-instant': { shell: 'ubiquiti', brand: 'UFiber', model: 'UF-Instant', latch: green },
  'vsol-v2801f': { shell: 'zte', brand: 'V-SOL', model: 'V2801F', latch: blue, label: 'small' },
  'wintop-wt-onu-stick': { shell: 'wintop', brand: 'Wintop', model: 'WT-ONU-STICK', latch: green },
  'xicom-xpon-stick': { shell: 'conbic', brand: 'Xicom', model: 'XPON Stick', latch: blue },
  'zaram-zxos11npi': { shell: 'zaram', brand: 'Zaram', model: 'ZXOS11NPI', latch: green },
  'zisa-op151s': { shell: 'tw', brand: 'ZISA', model: 'OP151S', latch: blue },
  'zyxel-pmg3000-d20b': { shell: 'tw', brand: 'Zyxel', model: 'PMG3000-D20B', latch: green, label: 'zyxel' }
}

const known = (device) => shells[device.shell].views.filter(([side]) => !device.sides || device.sides.includes(side))

const GAP = 24

/** The views one below the other, and the space that they take. */
function stack(name, max) {
  const device = devices[name]
  if (!device) throw new Error(`There is no drawing of ${name}`)
  let y = 4
  let content = ''
  for (const [, view, above, height] of known(device).slice(0, max)) {
    y += above
    content += `<g transform="translate(0 ${y})">${draw[view](device)}</g>`
    y += height + GAP
  }
  const { left } = shells[device.shell]
  return { content, left, width: 728 - left, height: y - GAP + 4 }
}

const paint = (c, latch) =>
  `
.sfp-drawing rect,.sfp-drawing path,.sfp-drawing circle{fill:none;stroke:${c.line};stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round}
.sfp-drawing text{fill:${c.line};stroke:none;font-weight:600}
.sfp-drawing .body,.sfp-drawing .metal,.sfp-drawing .label{fill:${c.metal}}
.sfp-drawing .head{fill:${c.head}}
.sfp-drawing .hole{fill:${c.hole}}
.sfp-drawing .recess{fill:${c.recess}}
.sfp-drawing .plug,.sfp-drawing .dkh{fill:${c.plug}}
.sfp-drawing .dkf{fill:${c.dark}}
.sfp-drawing .pcb{fill:${c.board}}
.sfp-drawing .slot{fill:${c.line}}
.sfp-drawing .ink{fill:${c.line};stroke:none}
.sfp-drawing .gold{fill:#e7af06;stroke:none}
.sfp-drawing .label{stroke-width:2}
.sfp-drawing .thin{stroke-width:1.8}
.sfp-drawing .ce{stroke-width:6;stroke-linecap:butt}` + (latch ? `\n.sfp-drawing .latch{fill:${latch}}` : '')

export const lightColors = {
  line: '#4b2fb5',
  metal: '#fff',
  head: '#ece8fe',
  hole: '#d5cdfa',
  recess: '#f6f4ff',
  plug: '#d9d9e0',
  dark: '#8f8cb0',
  board: '#a8e3d2'
}
const cssColors = Object.fromEntries(Object.keys(lightColors).map((key) => [key, `var(--sfp-${key})`]))
/** The colours of the drawings in the pages, that follow the theme, and in the images. */
export const deviceColors = { page: cssColors, image: lightColors }

const list = (words) => (words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}` : words[0])

export const deviceName = (name) => devices[name].name ?? `${devices[name].brand} ${devices[name].model}`

/** "Huawei MA5671A: top, side and bottom" */
export const drawingCaption = (name) => `${deviceName(name)}: ${list(known(devices[name]).map(([side]) => side))}`

/** The drawing for a page: its colours are the CSS variables `--sfp-…` */
export function sfpDrawing(name) {
  const { content, left, width, height } = stack(name)
  // the colour of the latch is on the drawing, because a page can have more than one
  return `<svg class="sfp-drawing" viewBox="${left} 0 ${width} ${height}" role="img" aria-label="${escape(drawingCaption(name))}" style="--sfp-latch:${devices[name].latch}"><style>${paint(cssColors, 'var(--sfp-latch)')}</style>${content}</svg>`
}

/** Drawing used by a page, if there is one. */
export const pageDrawing = (source) => /<SfpDrawing\b[^>]*?\sname="([^"]+)"/.exec(source)?.[1]

/** The first two views in an area of an image, with the colours of `drawingStyle`. */
export function drawingGroup(name, area) {
  const { content, left, width, height } = stack(name, 2)
  const scale = Math.min(area.w / width, area.h / height)
  const x = area.x + (area.w - width * scale) / 2 - left * scale
  const y = area.y + (area.h - height * scale) / 2
  return `<g class="sfp-drawing" transform="translate(${x} ${y}) scale(${scale})">${content}</g>`
}
export const drawingStyle = (name) => paint(lightColors, devices[name].latch)

/**
 * Image of 1200x630 for the previews of the links. A title that is too long is replaced by the name of the stick,
 * but not in the other pages on it (`child`), where the title is what tells them apart.
 */
export function previewCard(name, pageTitle, text = '', child = false) {
  // a long title would be too small to read
  const title = pageTitle.length > 44 && !child ? deviceName(name) : pageTitle
  const size = Math.min(60, (child ? 1900 : 1700) / title.length)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" font-family="Inter, sans-serif">
<style>${drawingStyle(name)}</style>
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ece8fe"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#bg)"/><rect width="1200" height="12" fill="#7253ed"/>
<text x="60" y="96" font-size="${size}" font-weight="700" fill="#27262b">${escape(title)}</text>
<text x="60" y="148" font-size="${Math.min(28, 1900 / (text.length || 1))}" fill="#5c5962">${escape(text)}</text>
<text x="1140" y="604" font-size="24" font-weight="600" fill="#7253ed" text-anchor="end">hack-gpon.org</text>
${drawingGroup(name, { x: 60, y: 200, w: 1080, h: 370 })}</svg>`
}
