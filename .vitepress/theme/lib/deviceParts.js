/* Shapes and ports of the drawings of the devices, for `ontDrawings.js` and `routerDrawings.js`. */
import { escape } from './sfpDrawings.js'

export const rect = (x, y, w, h, c = '', rx = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${c}"/>`
export const path = (d, c = '') => `<path d="${d}" class="${c}"/>`
export const circle = (x, y, r, c = '') => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`
export const write = (x, y, size, text, c = '') => `<text x="${x}" y="${y}" font-size="${size}" class="${c}">${escape(text)}</text>`
export const times = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')
/** A grid of things that starts at x, y. */
export const grid = (x, y, columns, rows, dx, dy, draw) => times(rows, (j) => times(columns, (i) => draw(x + i * dx, y + j * dy, i, j)))
export const dots = (x, y, columns, rows, d = 14, r = 3) => grid(x, y, columns, rows, d, d, (a, b) => circle(a, b, r, 'ink'))

// ---- ports: width, and drawing in a space that starts at 0 and has its centre at y = 0
export const rj = (color = 'metal', label = 'LAN') => ({ w: 54, label, svg: rect(0, -20, 54, 40, color) + path('M8 13V-5H17V-12H37V-5H46V13z', 'hole') })
export const rj11 = (label) => ({ w: 40, label, svg: rect(0, -17, 40, 34, 'metal') + path('M7 10V-4H14V-10H26V-4H33V10z', 'hole') })
/** SC connector, vertical or horizontal. */
export const pon = (color = 'green', upright = false) =>
  upright ? { w: 38, label: 'PON', svg: rect(0, -22, 38, 44, color) + rect(9, -13, 20, 26, 'metal', 2) } : { w: 48, label: 'PON', svg: rect(0, -18, 48, 36, color) + rect(11, -10, 26, 20, 'metal', 2) }
export const power = (label = 'Power') => ({ w: 34, label, svg: rect(0, -17, 34, 34, 'metal') + circle(17, 0, 5, 'ink') })
/** Power connector with 8 pins. */
export const power8 = { w: 46, label: 'Power', svg: rect(2, -15, 42, 30, 'hole') + path('M2 0H44M16 -15V15M30 -15V15') }
/** Opening for the fibre, when the connector is inside the case. */
export const slot = { w: 40, label: 'PON', svg: path('M40 -8H14a9 9 0 1 0 0 16H24L40 2', 'hole') }
export const button = (color = 'metal') => ({ w: 30, label: 'On/Off', svg: circle(15, 0, 14, color) + circle(15, 0, 8) })
export const reset = { w: 10, label: '', svg: circle(5, 0, 4, 'ink') }
/** Empty cage for an SFP. */
export const sfp = (label) => ({ w: 62, label, svg: rect(0, -16, 62, 32, 'metal') + rect(7, -9, 48, 18, 'hole', 2) })
export const usb = { w: 32, label: 'Power', svg: rect(0, -7, 32, 14, 'metal', 6) + path('M8 0H24') }
/** Ports one next to the other, with one label. */
export const row = (label, ...ports) => {
  let w = 0
  const svg = ports.map((p) => `<g transform="translate(${(w += p.w) - p.w} 0)">${p.svg}</g>`).join('')
  return { w, label, svg }
}
export const space = (w) => ({ w, label: '', svg: '' })
