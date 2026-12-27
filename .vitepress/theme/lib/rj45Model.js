/*
 * 3D model of a RJ45 plug, projected to polygons and lines for a SVG. Sizes in mm: x is the width, y goes up to the
 * side of the contacts and z goes to the end that enters the port. The clip is at the bottom.
 */

/** Sides to show, in degrees. */
export const rj45Views = {
  contacts: { yaw: 194, pitch: 54 },
  clip: { yaw: 16, pitch: -48 },
  front: { yaw: 20, pitch: 9 }
}

const scale = 10.4
const camera = 75
export const size = { width: 420, height: 320 }

/** Point of the drawing, with its `depth`: the bigger, the closer. */
export function project([x, y, z], { yaw, pitch }) {
  const a = (yaw * Math.PI) / 180
  const b = (pitch * Math.PI) / 180
  // the plug turns around the middle of the plug and of the piece of cable
  const zc = z + 2.5
  const x1 = x * Math.cos(a) + zc * Math.sin(a)
  const z1 = zc * Math.cos(a) - x * Math.sin(a)
  const y2 = y * Math.cos(b) - z1 * Math.sin(b)
  const depth = y * Math.sin(b) + z1 * Math.cos(b)
  const k = (scale * camera) / (camera - depth)
  return { x: size.width / 2 + x1 * k, y: size.height / 2 - y2 * k, depth, k }
}

/** Prism between two sections, each with its corners counterclockwise seen from +z. */
function prism(front, back) {
  const sides = front.map((p, i) => {
    const j = (i + 1) % front.length
    return [p, back[i], back[j], front[j]]
  })
  return [front, [...back].reverse(), ...sides]
}
const section = (x0, x1, y0, y1, z) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]]
const box = (x0, x1, y0, y1, z0, z1) => prism(section(x0, x1, y0, y1, z1), section(x0, x1, y0, y1, z0))
const circle = (r, z) => Array.from({ length: 16 }, (_, i) => [r * Math.cos((i * Math.PI) / 8), r * Math.sin((i * Math.PI) / 8), z])

const [w, h, l] = [5.85, 4, 10.75]
const body = box(-w, w, -h, h, -l, l)
const cable = prism(circle(2.9, -l), circle(2.9, -l - 6))
// a lever fixed near the end of the plug, that goes down towards the cable
const clipY = (z) => -h - 0.3 - (8.5 - z) * 0.2
const lever = (half, z0, z1) => prism(section(-half, half, clipY(z1) - 1, clipY(z1), z1), section(-half, half, clipY(z0) - 1, clipY(z0), z0))
const clip = [lever(3, 1.5, 8.5), lever(1.7, -10.5, 1.5)]
/** The pin 1 is on the left when the contacts are towards you and the cable is down. */
const pinX = (i) => (3.5 - i) * 1.2
const contact = (i) => box(pinX(i) - 0.3, pinX(i) + 0.3, h - 1.2, h + 0.35, 5.2, 10.2)
const wire = (i) => [[pinX(i), 1.8, 8], [pinX(i), 1.8, -3], [pinX(i) * 0.42, i % 2 ? 0.9 : -0.9, -l]]

const area = (p) => p.reduce((sum, a, i) => sum + a.x * p[(i + 1) % p.length].y - p[(i + 1) % p.length].x * a.y, 0)

/** Faces of a convex solid towards the viewer, or the other ones. The y of the drawing goes down. */
function faces(solid, view, towards = true) {
  return solid
    .map((face, index) => ({ index, corners: face.map((p) => project(p, view)) }))
    .filter(({ corners }) => area(corners) < 0 === towards)
    .map(({ index, corners }) => ({ index, points: corners.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') }))
}

/** What to draw, from the farthest: `{ type, faces }`, and `{ type: 'wire' | 'contact', pin }` for each pin. */
export function rj45Scene(view) {
  const seen = new Set(faces(body, view).map((f) => f.index))
  // sides of the box: 0 front, 1 back, 2 bottom, 4 top
  const [backSeen, bottomSeen, topSeen] = [1, 2, 4].map((i) => seen.has(i))
  const byDepth = (items, at) => items.sort((a, b) => project(at(a), view).depth - project(at(b), view).depth)

  const pins = Array.from({ length: 8 }, (_, i) => i)
  const contacts = byDepth([...pins], (i) => [pinX(i), h, 8]).map((i) => ({ type: 'contact', pin: i + 1, faces: faces(contact(i), view) }))
  const wires = byDepth([...pins], (i) => [pinX(i), 1.8, 0]).map((i) => {
    const line = wire(i).map((p) => project(p, view))
    return { type: 'wire', pin: i + 1, width: 0.95 * line[1].k, points: line.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') }
  })
  const cableItem = { type: 'cable', faces: faces(cable, view) }
  const clipItems = byDepth([...clip], (part) => part[0][0]).map((part) => ({ type: 'clip', faces: faces(part, view) }))

  const behind = [!topSeen && contacts, !bottomSeen && clipItems, !backSeen && cableItem]
  const before = [backSeen && cableItem, topSeen && contacts, bottomSeen && clipItems]
  return [
    ...behind.flat(),
    { type: 'inside', faces: faces(body, view, false) },
    ...wires,
    { type: 'body', faces: faces(body, view) },
    ...before.flat()
  ].filter(Boolean)
}

/** Numbers of the pins, over the end of the plug, and the names of the two sides when they are visible. */
export function rj45Labels(view) {
  const normal = (y) => project([0, y, -2.5], view).depth
  const labels = Array.from({ length: 8 }, (_, i) => ({ text: String(i + 1), pin: i + 1, ...project([pinX(i), h - 0.5, l + 2], view) }))
  // seen from the cable the numbers are behind the plug
  const numbers = project([0, 0, 0], view).depth > project([0, 0, -5], view).depth - 4.2 ? labels : []
  return normal(-1) > -0.35 ? [...numbers, { text: 'clip', ...project([0, clipY(-10.5) - 2, -13], view) }] : numbers
}
