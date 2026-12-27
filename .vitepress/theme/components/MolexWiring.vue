<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { groundPins, serialSticks } from '../lib/sfpSerial.js'
import PonFigure from './PonFigure.vue'

/** Wires between a USB-TTL adapter and the SFP connector, for the two groups of Lantiq sticks. */
defineProps<{ caption?: string }>()
const groups = [
  { label: 'MA5671A / G-010S-P', stick: 'Huawei MA5671A' },
  { label: 'G-010S-A / G-010S-B', stick: 'Nokia G-010S-A' }
]
const group = ref(0)
const name = useId()
const stick = computed(() => serialSticks.find((s) => s.name === groups[group.value].stick)! as { rx: number; tx: number })

// the pins 1-10 on one side, 20-11 on the other: 1 is in front of 20
const pins = Array.from({ length: 20 }, (_, i) => i + 1)
const pinX = (n: number) => 116 + (n <= 10 ? n - 1 : 20 - n) * 23.1
const use = (n: number) =>
  n === 14 ? 'ground' : n === 15 || n === 16 ? 'power' : n === stick.value.rx ? 'rx' : n === stick.value.tx ? 'tx' : groundPins.includes(n) ? 'spare' : ''
const adapter = [
  { name: 'GND', y: 100, type: 'ground' },
  { name: '3.3 V', y: 120, type: 'power' },
  { name: 'RX', y: 140, type: 'rx' },
  { name: 'TX', y: 160, type: 'tx' }
]
const wires = computed(() => [
  { type: 'ground', d: `M68 100H80V30H${pinX(14)}V96` },
  { type: 'power', d: `M68 120H90V50H${pinX(15)}V96M${pinX(16)} 50V96` },
  { type: 'rx', d: `M68 140H90V210H${pinX(stick.value.rx)}V164` },
  { type: 'tx', d: `M68 160H80V230H${pinX(stick.value.tx)}V164` }
])
const table = computed(() => [
  { type: 'power', wire: '3.3 V', pin: '15 and 16' },
  { type: 'rx', wire: 'RX', pin: stick.value.rx },
  { type: 'tx', wire: 'TX', pin: stick.value.tx },
  { type: 'ground', wire: 'GND', pin: '14 (or 10)' }
])
</script>

<template>
  <PonFigure :caption="caption">
    <fieldset class="hg-choice">
      <legend>Stick</legend>
      <label v-for="(g, i) in groups" :key="g.label" :class="{ active: group === i }">
        <input v-model="group" type="radio" :name="name" :value="i" />{{ g.label }}
      </label>
    </fieldset>
    <svg viewBox="0 0 340 240" role="img" :aria-label="table.map((t) => `${t.wire} of the adapter to pin ${t.pin}`).join(', ')">
      <rect class="usb" x="1" y="116" width="12" height="28" rx="2" />
      <rect class="device" x="12" y="84" width="56" height="92" rx="5" />
      <text x="40" y="76">USB-TTL</text>
      <template v-for="a in adapter" :key="a.name">
        <circle :class="['hole', a.type]" cx="62" :cy="a.y" r="4" />
        <text x="54" :y="a.y + 4" class="end">{{ a.name }}</text>
      </template>

      <rect class="device" x="102" y="88" width="236" height="84" rx="5" />
      <text x="220" y="134">SFP connector (Molex)</text>
      <g v-for="n in pins" :key="n" :class="['pin', use(n)]">
        <rect :x="pinX(n) - 10" :y="n <= 10 ? 144 : 96" width="20" height="20" rx="3" />
        <text :x="pinX(n)" :y="n <= 10 ? 158 : 110">{{ n }}</text>
      </g>
      <template v-for="w in wires" :key="w.type">
        <path class="edge" :d="w.d" />
        <path :class="['wire', w.type]" :d="w.d" />
      </template>
    </svg>
    <ul>
      <li v-for="t in table" :key="t.type"><i :class="t.type" />{{ t.wire }} → pin <b>{{ t.pin }}</b></li>
    </ul>
    <p>Pin 1 is in front of pin 20: check where they are on your connector. If nothing appears swap RX and TX: some adapters, and the tables of some pages, name them the other way around.</p>
  </PonFigure>
</template>

<style scoped>
.pon-figure .power {
  --wire: #d92d20;
}

.pon-figure .rx {
  --wire: #f08a00;
}

.pon-figure .tx {
  --wire: #f2cf1d;
}

.pon-figure .ground {
  --wire: #1f9d55;
}

.hg-choice {
  margin: 0 0 12px;
}

.pon-figure svg text {
  font-size: 11px;
}

.pon-figure svg .end {
  text-anchor: end;
}

.usb {
  fill: var(--vp-c-text-3);
}

.wire,
.edge {
  fill: none;
  stroke-width: 3.5;
  stroke-linejoin: round;
  stroke: var(--wire);
}

.edge {
  stroke-width: 5.5;
  stroke: var(--vp-c-text-2);
}

.hole {
  fill: var(--wire);
}

.pin rect {
  fill: var(--vp-c-bg);
  stroke: var(--wire, var(--vp-c-text-3));
}

.pin.power rect,
.pin.ground rect,
.pin.rx rect,
.pin.tx rect {
  fill: var(--wire);
  stroke: var(--vp-c-text-2);
}

.pin.power text,
.pin.ground text {
  font-weight: 700;
  fill: #fff;
}

.pin.rx text,
.pin.tx text {
  font-weight: 700;
  fill: #1b1b1f;
}

.pin.spare rect {
  stroke: #1f9d55;
  stroke-width: 2;
  stroke-dasharray: 3 2;
}

ul {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px 20px;
  margin: 8px 0 0;
  padding: 0;
  font-size: 14px;
  list-style: none;
}

.pon-figure li {
  margin: 0;
}

li i {
  display: inline-block;
  width: 16px;
  height: 8px;
  margin-right: 6px;
  border: 1px solid var(--vp-c-text-2);
  border-radius: 2px;
  background: var(--wire);
}
</style>
