<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import { rj45Labels, rj45Scene, rj45Views, size } from '../lib/rj45Model.js'

type Pin = { number: number; name: string; wire: string; color: string; striped: boolean; direction: string }
type Item = { type: string; pin?: number; width?: number; points?: string; faces?: { index: number; points: string }[] }

/** RJ45 plug in 3D, to turn by dragging it, with the arrows or with the buttons. */
const props = defineProps<{ pins: Pin[] }>()
const active = defineModel<number>({ required: true })

const names = { contacts: 'Contacts', clip: 'Clip', front: 'Front' }
const view = reactive({ ...rj45Views.contacts })
const scene = computed(() => rj45Scene(view) as Item[])
const labels = computed(() => rj45Labels(view))
const pin = (number?: number) => props.pins[number! - 1]

let frame = 0
function show(name: keyof typeof rj45Views) {
  cancelAnimationFrame(frame)
  const from = { ...view }
  const to = rj45Views[name]
  // the shortest way around
  const yaw = ((((to.yaw - from.yaw) % 360) + 540) % 360) - 180
  const pitch = to.pitch - from.pitch
  const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 600
  const start = performance.now()
  const step = (now: number) => {
    const t = duration ? Math.min(1, Math.max(0, (now - start) / duration)) : 1
    const ease = 1 - (1 - t) ** 3
    view.yaw = from.yaw + yaw * ease
    view.pitch = from.pitch + pitch * ease
    if (t < 1) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
}
onBeforeUnmount(() => cancelAnimationFrame(frame))

function turn(yaw: number, pitch: number) {
  cancelAnimationFrame(frame)
  view.yaw += yaw
  view.pitch = Math.max(-90, Math.min(90, view.pitch + pitch))
}

const dragging = ref(false)
let last = { x: 0, y: 0 }
function down(event: PointerEvent) {
  dragging.value = true
  last = { x: event.clientX, y: event.clientY }
  ;(event.currentTarget as Element).setPointerCapture(event.pointerId)
  const number = (event.target as Element).closest<HTMLElement>('[data-pin]')?.dataset.pin
  if (number) active.value = Number(number)
}
function move(event: PointerEvent) {
  if (!dragging.value) return
  turn((event.clientX - last.x) * 0.6, (event.clientY - last.y) * 0.6)
  last = { x: event.clientX, y: event.clientY }
}
const keys: Record<string, [number, number]> = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }
function key(event: KeyboardEvent) {
  if (!keys[event.key]) return
  event.preventDefault()
  turn(...keys[event.key])
}
</script>

<template>
  <figure class="rj45">
    <svg
      :viewBox="`0 0 ${size.width} ${size.height}`"
      :class="{ dragging }"
      role="img"
      tabindex="0"
      aria-label="RJ45 plug in 3D, use the arrow keys to turn it. With the contacts towards you and the cable down the pin 1 is on the left, the clip is on the other side."
      @pointerdown="down"
      @pointermove="move"
      @pointerup="dragging = false"
      @pointercancel="dragging = false"
      @keydown="key"
    >
      <g
        v-for="(item, i) in scene"
        :key="i"
        :class="[item.type, item.pin && pin(item.pin).direction, { active: item.pin === active }]"
        :data-pin="item.pin"
      >
        <template v-if="item.type === 'wire'">
          <polyline class="edge" :points="item.points" :stroke-width="item.width! + 1.5" />
          <polyline :points="item.points" :stroke-width="item.width" :stroke="pin(item.pin).striped ? '#fff' : pin(item.pin).color" />
          <polyline v-if="pin(item.pin).striped" class="stripes" :points="item.points" :stroke-width="item.width" :stroke="pin(item.pin).color" />
        </template>
        <polygon v-for="face in item.faces" :key="face.index" :class="`f${face.index}`" :points="face.points" />
      </g>
      <text
        v-for="label in labels"
        :key="label.text"
        :x="label.x"
        :y="label.y + 5"
        :data-pin="label.pin"
        :class="{ active: label.pin === active, name: !label.pin }"
      >
        {{ label.text }}
      </text>
    </svg>
    <figcaption>
      <span>Drag to turn</span>
      <button v-for="(name, id) in names" :key="id" type="button" class="btn" @click="show(id)">{{ name }}</button>
    </figcaption>
  </figure>
</template>

<style scoped>
.rj45 {
  margin: 16px 0;
}

svg {
  display: block;
  width: 100%;
  max-width: 440px;
  margin: 0 auto;
  cursor: grab;
  touch-action: none;
  user-select: none;
}

svg.dragging {
  cursor: grabbing;
}

figcaption {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  color: var(--vp-c-text-2);
}

figcaption .btn {
  padding: 2px 12px;
  font-size: 13px;
}

polygon {
  stroke-width: 1;
  stroke-linejoin: round;
}

polyline {
  fill: none;
  stroke-linejoin: round;
}

/* the plastic of the plug is transparent */
.inside polygon {
  fill: var(--vp-c-bg-soft);
  stroke: var(--vp-c-text-3);
  stroke-opacity: 0.6;
}

.body polygon {
  fill: var(--vp-c-text-3);
  fill-opacity: 0.13;
  stroke: var(--vp-c-text-2);
  pointer-events: none;
}

.cable polygon {
  fill: #73737c;
  stroke: #73737c;
}

.cable .f1 {
  fill: #8d8d96;
}

.clip polygon {
  fill: #9cc4f2;
  stroke: #245a94;
}

.clip .f2 {
  fill: #c4ddf8;
}

.contact polygon {
  fill: #b98a14;
  stroke: #7a5806;
  stroke-width: 0.5;
}

.contact .f4 {
  fill: #ecc04a;
}

.contact.active polygon {
  fill: var(--vp-c-brand-1);
}

.edge {
  stroke: #55555c;
}

.active .edge {
  stroke: var(--vp-c-brand-1);
  stroke-width: 14;
}

.stripes {
  stroke-dasharray: 7 7;
}

/* the wires without data */
.none {
  opacity: 0.35;
}

.none.active {
  opacity: 0.7;
}

[data-pin] {
  cursor: pointer;
}

text {
  font-size: 13px;
  font-weight: 700;
  text-anchor: middle;
  fill: var(--vp-c-text-1);
}

text.active {
  font-size: 16px;
  fill: var(--vp-c-brand-1);
}

text.name {
  font-size: 15px;
  pointer-events: none;
}
</style>
