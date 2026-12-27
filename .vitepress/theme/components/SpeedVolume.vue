<script setup lang="ts">
import { computed } from 'vue'
import { formatSpeed, project } from '../lib/ethernetPins.js'

type Speed = { id: string; mbps: number; lanes: number; bits: number; mhz: number; color: string }

/** Volumes of the speeds: lanes per direction x bits per hertz x bandwidth. */
const props = defineProps<{ speeds: Speed[]; selected: string; limits?: { name: string; mhz: number }[]; steps?: boolean }>()
const emit = defineEmits<{ select: [id: string] }>()

const width = 760
const height = 430
const margin = { left: 70, right: 70, top: 40, bottom: 50 }

const max = computed(() => ({
  bits: Math.max(...props.speeds.map((s) => s.bits)),
  lanes: Math.max(...props.speeds.map((s) => s.lanes)),
  mhz: Math.max(...props.speeds.map((s) => s.mhz))
}))
const size = computed(() => ({ bits: 1.5, lanes: max.value.lanes > 1 ? 1.1 : 0.45, mhz: props.steps ? 4 : 9 }))
// the last limit can be over the fastest speed
const end = computed(() => Math.max(1, ...(props.limits ?? []).map((l) => l.mhz / max.value.mhz)))

// with `steps` each speed has the same depth, for bandwidths too far from each other to be drawn to scale
const axis = computed(() => [0, ...props.speeds.map((s) => s.mhz).sort((a, b) => a - b)])
const along = (mhz: number) => (props.steps ? axis.value.indexOf(mhz) / (axis.value.length - 1) : mhz / max.value.mhz)
const raw = (bits: number, lanes: number, mhz: number) =>
  project(size.value, bits / max.value.bits, lanes / max.value.lanes, along(mhz))
const fit = computed(() => {
  const m = max.value
  const points = [0, m.bits].flatMap((b) => [0, m.lanes].flatMap((l) => [0, m.mhz * end.value].map((z) => raw(b, l, z))))
  const xs = points.map((p) => p[0])
  const ys = points.map((p) => p[1])
  const [x0, y0] = [Math.min(...xs), Math.min(...ys)]
  const scale = Math.min(
    (width - margin.left - margin.right) / (Math.max(...xs) - x0),
    (height - margin.top - margin.bottom) / (Math.max(...ys) - y0)
  )
  return { x0, y0, scale }
})
function point(bits: number, lanes: number, mhz: number) {
  const [x, y] = raw(bits, lanes, mhz)
  return { x: margin.left + (x - fit.value.x0) * fit.value.scale, y: margin.top + (y - fit.value.y0) * fit.value.scale }
}
const path = (...points: [number, number, number][]) => points.map((p) => point(...p)).map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')

const volumes = computed(() =>
  [...props.speeds]
    .sort((a, b) => b.mhz - a.mhz)
    // the selected one is the last, to be seen whole
    .sort((a, b) => Number(a.id === props.selected) - Number(b.id === props.selected))
    .map((s) => ({
      ...s,
      top: path([0, 0, 0], [s.bits, 0, 0], [s.bits, 0, s.mhz], [0, 0, s.mhz]),
      front: path([0, 0, 0], [s.bits, 0, 0], [s.bits, s.lanes, 0], [0, s.lanes, 0]),
      side: path([0, 0, 0], [0, 0, s.mhz], [0, s.lanes, s.mhz], [0, s.lanes, 0])
    }))
)
const rings = computed(() =>
  (props.limits ?? []).map((l) => ({
    ...l,
    points: path([max.value.bits * 1.06, 0, l.mhz], [0, 0, l.mhz], [0, max.value.lanes * 1.08, l.mhz]),
    label: point(max.value.bits * 1.06, 0, l.mhz)
  }))
)
const unique = (values: number[]) => [...new Set(values)]
const near = (p: { x: number; y: number }, dx: number, dy: number, text: string | number) => ({ x: p.x + dx, y: p.y + dy, text })
const ticks = computed(() => {
  const { bits, lanes } = max.value
  // the labels too close to each other are left out, but not the one of the selected speed
  const current = props.speeds.find((s) => s.id === props.selected)!.mhz
  const bandwidths = unique([current, ...props.speeds.map((s) => s.mhz).sort((a, b) => b - a)]).reduce<number[]>((kept, v) => {
    const free = kept.every((k) => Math.hypot(point(0, lanes, k).x - point(0, lanes, v).x, point(0, lanes, k).y - point(0, lanes, v).y) > (props.steps ? 14 : 26))
    return free ? [...kept, v] : kept
  }, [])
  return [
    ...bandwidths.map((v) => near(point(0, lanes, v), 6, 18, +v.toFixed(2))),
    ...unique(props.speeds.map((s) => s.bits)).map((v) => near(point(v, lanes, 0), -14, 16, +v.toFixed(2))),
    ...Array.from({ length: lanes }, (_, i) => near(point(bits, i + 0.5, 0), -14, 5, i + 1))
  ]
})
const titles = computed(() => {
  const { bits, lanes, mhz } = max.value
  // positions on the axis of the bandwidth
  const at = (part: number) => (props.steps ? axis.value[Math.round(part * 10)] : mhz * part)
  const edge = point(0, lanes, at(0.3))
  const next = point(0, lanes, at(0.5))
  const a = point(bits, lanes, 0)
  const b = point(0, lanes, 0)
  const angle = (p: { x: number; y: number }, q: { x: number; y: number }) => (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI
  const left = point(bits, lanes / 2, 0)
  return [
    { x: edge.x + 30, y: edge.y + 52, angle: angle(edge, next), text: 'Bandwidth in MHz' },
    { x: (a.x + b.x) / 2 - 24, y: (a.y + b.y) / 2 + 36, angle: angle(a, b), text: 'Bits per hertz' },
    { x: left.x - 40, y: left.y, angle: -90, text: lanes > 1 ? 'Lanes per direction' : 'Lane' }
  ]
})
</script>

<template>
  <div class="volume" tabindex="0">
    <svg :viewBox="`0 0 ${width} ${height}`" role="img" :aria-label="`Volumes of the speeds, selected: ${selected}`">
      <g
        v-for="v in volumes"
        :key="v.id"
        :class="['box', { active: v.id === selected }]"
        :style="{ '--color': v.color }"
        @click="emit('select', v.id)"
      >
        <title>{{ v.id }}, {{ formatSpeed(v.mbps) }}</title>
        <polygon class="top" :points="v.top" />
        <polygon class="front" :points="v.front" />
        <polygon class="side" :points="v.side" />
      </g>
      <g v-for="r in rings" :key="r.name" class="ring">
        <polyline :points="r.points" />
        <text :x="r.label.x - 4" :y="r.label.y - 6" text-anchor="middle">{{ r.name }}</text>
      </g>
      <text v-for="(t, i) in ticks" :key="i" class="tick" :x="t.x" :y="t.y" text-anchor="middle">{{ t.text }}</text>
      <text v-for="t in titles" :key="t.text" class="title" text-anchor="middle" :transform="`translate(${t.x} ${t.y}) rotate(${t.angle})`">
        {{ t.text }}
      </text>
    </svg>
    <p v-if="steps">The bandwidth is not to scale: here the volume is not proportional to the speed.</p>
  </div>
</template>

<style scoped>
.volume {
  overflow-x: auto;
}

p {
  margin: 0;
  font-size: 13px;
  text-align: center;
  color: var(--vp-c-text-2);
}

svg {
  display: block;
  width: 100%;
  min-width: 560px;
}

.box {
  cursor: pointer;
}

.box polygon {
  stroke: var(--vp-c-bg);
  stroke-width: 1;
  stroke-linejoin: round;
  transition: fill 0.25s;
}

.top {
  fill: color-mix(in srgb, var(--color) 45%, var(--vp-c-bg));
}

.front {
  fill: color-mix(in srgb, var(--color) 30%, var(--vp-c-bg));
}

.side {
  fill: color-mix(in srgb, var(--color) 36%, var(--vp-c-bg));
}

.box:hover .top,
.active .top {
  fill: var(--color);
}

.box:hover .front,
.active .front {
  fill: color-mix(in srgb, var(--color) 72%, #000);
}

.box:hover .side,
.active .side {
  fill: color-mix(in srgb, var(--color) 86%, #000);
}

.ring {
  pointer-events: none;
}

.ring polyline {
  fill: none;
  stroke: var(--vp-c-text-2);
  stroke-width: 2;
  stroke-dasharray: 5 4;
}

text {
  font-size: 13px;
  fill: var(--vp-c-text-2);
}

.title {
  font-size: 14px;
  font-weight: 600;
  fill: var(--vp-c-text-1);
}
</style>
