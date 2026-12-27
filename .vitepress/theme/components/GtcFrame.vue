<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { gtcFrames, gtcRows } from '../lib/gtcFrame.js'

/** How the ONUs share the fibre and what is inside the GTC frames: click a box to open it. */
const direction = ref<'down' | 'up'>('down')
const path = ref<string[]>(['pcbd'])
watch(direction, (value) => (path.value = [value === 'down' ? 'pcbd' : 'burst1']))

const rows = computed(() => gtcRows(direction.value, path.value))
const selected = computed(() => rows.value[path.value.length - 1]?.find((part) => part.id === path.value.at(-1)))
const select = (row: number, id: string) => (path.value = [...path.value.slice(0, row), id])

const directions = { down: 'Downstream', up: 'Upstream' }
const onus = [1, 2, 3]
const downOrder = [1, 2, 3, 1]
/** Point between the splitter and the ONU, where `t` goes from 0 to 1. */
const onLine = (onu: number, t: number) => ({ x: 152 + 138 * t, y: 100 + (onu - 2) * 68 * t })
const packets = computed(() => {
  if (direction.value === 'down') {
    return [
      ...downOrder.map((onu, i) => ({ onu, x: 122 - i * 20, y: 100, mine: true })),
      ...onus.flatMap((to) => downOrder.map((onu, i) => ({ onu, ...onLine(to, 0.89 - i * 0.15), mine: onu === to })))
    ]
  }
  return [
    ...onus.map((onu, i) => ({ onu, x: 66 + i * 26, y: 100, mine: true })),
    ...onus.map((onu, i) => ({ onu, ...onLine(onu, 0.3 + i * 0.25), mine: true }))
  ]
})
</script>

<template>
  <div class="gtc">
    <fieldset class="hg-choice">
      <legend>Direction</legend>
      <label v-for="(name, id) in directions" :key="id" :class="{ active: direction === id }">
        <input v-model="direction" type="radio" name="gtc-direction" :value="id" />{{ name }}
      </label>
    </fieldset>

    <svg
      viewBox="0 0 340 200"
      role="img"
      :aria-label="
        direction === 'down'
          ? 'The splitter sends all the packets of the OLT to all the ONUs, each one keeps only its own'
          : 'Each ONU sends in its turn, the splitter joins the packets on the fibre of the OLT'
      "
    >
      <path class="fibre" d="M48 100H152" />
      <path v-for="onu in onus" :key="onu" class="fibre" :d="`M152 100L290 ${100 + (onu - 2) * 68}`" />
      <path class="splitter" d="M140 100l18-16v32z" />
      <text x="149" y="134">Splitter</text>
      <rect class="device" x="2" y="82" width="46" height="36" rx="6" />
      <text x="25" y="105">OLT</text>
      <g v-for="onu in onus" :key="onu">
        <rect :class="['device', `onu${onu}`]" x="286" :y="82 + (onu - 2) * 68" width="52" height="36" rx="6" />
        <text x="312" :y="105 + (onu - 2) * 68">ONU {{ onu }}</text>
      </g>
      <g v-for="(p, i) in packets" :key="`${direction}${i}`" :class="['packet', `onu${p.onu}`, { other: !p.mine }]">
        <rect :x="p.x - 8" :y="p.y - 8" width="16" height="16" rx="3" />
        <text :x="p.x" :y="p.y + 4">{{ p.onu }}</text>
      </g>
    </svg>
    <p>
      <template v-if="direction === 'down'">
        The splitter sends everything to all the ONUs: each one keeps the GEM ports that belong to it and discards the rest.
      </template>
      <template v-else>
        The ONUs send one at a time, when the OLT tells them, otherwise their light would mix on the common fibre.
      </template>
    </p>

    <p class="title">One {{ directions[direction].toLowerCase() }} frame: 125 µs, {{ gtcFrames[direction].bytes }} bytes. Select a box to open it.</p>
    <div v-for="(row, i) in rows" :key="i" class="row">
      <button
        v-for="part in row"
        :key="part.id"
        type="button"
        :class="['part', part.color && `onu${part.color}`, { active: path[i] === part.id }]"
        :aria-pressed="path[i] === part.id"
        @click="select(i, part.id)"
      >
        <b>{{ part.name }}<template v-if="part.parts"> ▾</template></b>
        <span>{{ part.bytes }}</span>
      </button>
    </div>
    <p v-if="selected" class="text" aria-live="polite"><b>{{ selected.name }}</b>: {{ selected.text }}</p>
  </div>
</template>

<style scoped>
.gtc {
  margin: 16px 0;
  padding: 0 16px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
}

.onu1 {
  --onu: #257de0;
}

.onu2 {
  --onu: #d95a17;
}

.onu3 {
  --onu: #008a6e;
}

svg {
  display: block;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
}

svg text {
  font-size: 12px;
  text-anchor: middle;
  fill: var(--vp-c-text-1);
}

.fibre {
  fill: none;
  stroke: var(--vp-c-text-3);
  stroke-width: 2;
}

.splitter {
  fill: var(--vp-c-text-2);
}

.device {
  fill: var(--vp-c-bg-soft);
  stroke: var(--onu, var(--vp-c-text-3));
  stroke-width: 1.5;
}

.packet rect {
  fill: var(--onu);
  stroke: var(--vp-c-bg);
  stroke-width: 1.5;
}

.packet text {
  font-size: 11px;
  font-weight: 600;
  fill: #fff;
}

.other rect {
  fill: var(--vp-c-bg);
  stroke: var(--onu);
  stroke-dasharray: 3 2;
}

.other text {
  fill: var(--vp-c-text-2);
}

p {
  margin: 12px 0;
  font-size: 14px;
  line-height: 22px;
}

.title {
  font-weight: 600;
}

.row {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 4px;
  padding-top: 4px;
}

.row + .row {
  border-top: 2px solid var(--vp-c-brand-1);
}

.part {
  display: flex;
  flex: 1 0 auto;
  flex-direction: column;
  align-items: center;
  padding: 6px 8px;
  border: 1px solid transparent;
  border-top: 3px solid var(--onu, var(--vp-c-text-3));
  border-radius: 4px;
  font-size: 12px;
  line-height: 18px;
  background: var(--vp-c-bg-soft);
}

.part span {
  color: var(--vp-c-text-2);
}

.part:hover,
.part.active {
  border-color: var(--vp-c-brand-1);
}

.part.active {
  background: var(--vp-c-brand-soft);
}
</style>
