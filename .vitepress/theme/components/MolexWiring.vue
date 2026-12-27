<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { groundPins, molexSticks } from '../lib/sfpSerial.js'
import PonFigure from './PonFigure.vue'

/**
 * Wires between a USB-TTL adapter and a stick in a board with the Molex connector.
 * With `name` it is the drawing for the page of that stick, otherwise the stick can be chosen.
 */
const props = defineProps<{ caption?: string; name?: string }>()
const selected = ref(props.name ?? molexSticks[0].name)
const id = useId()
const stick = computed(() => molexSticks.find((s) => s.name === selected.value)!)
// the page has a table for RX and TX: the drawing does not choose between the two, not to contradict it
const neutral = !!props.name && stick.value.table
const groups = [
  { label: 'GPON', sticks: molexSticks.filter((s) => !s.xgs) },
  { label: 'XGS-PON', sticks: molexSticks.filter((s) => s.xgs) }
]

// a board with the Molex: numbered like the one of the Molex page, 20-11 on one side and 10-1 on the other
const pins = Array.from({ length: 20 }, (_, i) => i + 1)
const pinX = (n: number) => 40 + (n <= 10 ? 10 - n : 20 - n) * 17
const use = (n: number) =>
  n === 14 ? 'ground' : n === 15 || n === 16 ? 'power' : n === stick.value.rx ? 'rx' : n === stick.value.tx ? 'tx' : groundPins.includes(n) ? 'spare' : ''
const adapter = [
  { name: 'GND', x: 82, type: 'ground' },
  { name: '3.3 V', x: 112, type: 'power' },
  { name: neutral ? 'RX/TX' : 'TX', x: 147, type: 'tx' },
  { name: neutral ? 'TX/RX' : 'RX', x: 184, type: 'rx' }
]
const wires = computed(() => [
  { type: 'ground', d: `M82 198V180H7V12H${pinX(14)}V58` },
  { type: 'power', d: `M112 198V169H18V28H${pinX(15)}V58M${pinX(16)} 28V58` },
  { type: 'rx', d: `M184 198V147H${pinX(stick.value.rx)}V126` },
  { type: 'tx', d: `M147 198V158H${pinX(stick.value.tx)}V126` }
])
const table = computed(() => [
  { type: 'power', wire: '3.3 V', pin: '15 and 16' },
  { type: 'rx', wire: neutral ? 'Serial' : 'RX', pin: stick.value.rx },
  { type: 'tx', wire: neutral ? 'Serial' : 'TX', pin: stick.value.tx },
  { type: 'ground', wire: 'GND', pin: '14 (or 10)' }
])
</script>

<template>
  <PonFigure :caption="caption">
    <div v-if="!name" class="choice">
      <label :for="id">Stick</label>
      <select :id="id" v-model="selected" class="form-control">
        <optgroup v-for="g in groups" :key="g.label" :label="g.label">
          <option v-for="s in g.sticks" :key="s.name">{{ s.name }}</option>
        </optgroup>
      </select>
    </div>
    <svg viewBox="0 0 340 236" role="img" :aria-label="`The stick is in the SFP connector of the board. ${table.map((t) => `${t.wire} of the adapter to pin ${t.pin}`).join(', ')}`">
      <rect class="board" x="28" y="50" width="178" height="84" rx="3" />
      <rect class="molex" x="140" y="76" width="66" height="32" rx="2" />
      <text x="168" y="96" class="light">Molex</text>
      <text x="82" y="96" class="light">SFP board</text>
      <rect class="edge-pads" x="196" y="80" width="12" height="24" />

      <rect class="stick" x="204" y="62" width="112" height="60" rx="3" />
      <path class="latch" d="M207.5 62v60M312.5 62v60" />
      <rect class="sticker" x="211" y="70" width="98" height="44" rx="2" />
      <text v-for="(line, i) in stick.lines" :key="line" x="261" :y="(stick.lines.length > 2 ? 83 : 89) + i * 12" :class="['dark', i ? 'small' : 'strong']">{{ line }}</text>
      <rect class="optic" x="316" y="70" width="20" height="44" rx="2" />
      <rect class="hole-optic" x="324" y="80" width="12" height="24" />
      <text x="318" y="136">Fibre</text>

      <g v-for="n in pins" :key="n" :class="['pin', use(n)]">
        <rect :x="pinX(n) - 7.5" :y="n <= 10 ? 111 : 57" width="15" height="16" rx="2" />
        <text :x="pinX(n)" :y="n <= 10 ? 123 : 69">{{ n }}</text>
      </g>

      <rect class="device" x="64" y="192" width="198" height="40" rx="5" />
      <rect class="usb" x="262" y="201" width="18" height="22" rx="2" />
      <text x="232" y="216">USB-TTL</text>
      <template v-for="w in wires" :key="w.type">
        <path class="edge" :d="w.d" />
        <path :class="['wire', w.type]" :d="w.d" />
      </template>
      <template v-for="a in adapter" :key="a.name">
        <circle :class="['hole', a.type]" :cx="a.x" cy="202" r="4.5" />
        <text :x="a.x" y="222" class="hole-name">{{ a.name }}</text>
      </template>
    </svg>
    <ul>
      <li v-for="t in table" :key="t.type"><i :class="t.type" />{{ t.wire }} → pin <b>{{ t.pin }}</b></li>
    </ul>
    <p>Follow the numbers of the pins, their position can be different on your board. <template v-if="neutral">RX and TX are in the table of this page.</template>
      <template v-else>If nothing appears swap RX and TX: some adapters, and the tables of some pages, name them the other way around.</template></p>
    <p>The 3.3 V of the adapter is often not enough for the stick: see <a href="/ttl-uart-adapter/#power-supply">Power supply</a>.</p>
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

.choice {
  margin: 0 0 12px;
}

.choice label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
}

.choice select {
  max-width: 380px;
  padding: 8px;
  font-family: inherit;
  font-size: 13px;
  appearance: auto;
}

.pon-figure svg text {
  font-size: 11px;
}

.pon-figure svg .pin text {
  font-size: 10px;
}

.pon-figure svg .small {
  font-size: 8.3px;
}

.pon-figure svg .hole-name {
  font-size: 10px;
}

.pon-figure svg .strong {
  font-size: 10.5px;
  font-weight: 700;
}

.pon-figure svg .light {
  fill: #fff;
}

.pon-figure svg .dark {
  fill: #1b1b1f;
}

.board {
  fill: #1f6b3a;
}

.molex {
  fill: #1b1b1f;
  stroke: #6b6b73;
}

.edge-pads {
  fill: #d9a520;
}

.stick {
  fill: #b9bdc4;
  stroke: #70747c;
}

.latch {
  stroke: #8b9098;
}

.sticker {
  fill: #fff;
}

.optic {
  fill: #5b5f67;
}

.hole-optic {
  fill: #1b1b1f;
}

.usb {
  fill: var(--vp-c-text-3);
}

.wire,
.edge {
  fill: none;
  stroke-width: 3;
  stroke-linejoin: round;
  stroke: var(--wire);
}

.edge {
  stroke-width: 5;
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
