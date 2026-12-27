<script setup lang="ts">
import { computed, ref } from 'vue'
import { useClock } from '../lib/clock'
import { gtcFrames, gtcRows } from '../lib/gtcFrame.js'
import { downstreamPackets, upstreamPackets, upstreamSender } from '../lib/ponAnimation.js'
import PonFigure from './PonFigure.vue'

/** How the ONUs share the fibre and what is inside the GTC frames: click a box to open it. */
const props = defineProps<{ direction: 'down' | 'up' }>()
const path = ref<string[]>([props.direction === 'down' ? 'pcbd' : 'burst1'])

const rows = computed(() => gtcRows(props.direction, path.value))
const selected = computed(() => rows.value[path.value.length - 1]?.find((part) => part.id === path.value.at(-1)))
const select = (row: number, id: string) => (path.value = [...path.value.slice(0, row), id])

const directions = { down: 'Downstream', up: 'Upstream' }
const onus = [1, 2, 3]
const { el, time, playing, toggle } = useClock(6.2)
const onuY = (onu: number) => 100 + (onu - 2) * 68
/** Point between the splitter and the ONU, where `t` goes from 0 to 1. */
const onBranch = (onu: number, t: number) => ({ x: 124 + 108 * t, y: 100 + (onu - 2) * 68 * t })
const packets = computed(() => {
  if (props.direction === 'down') {
    return downstreamPackets(time.value).map((p) => {
      if (p.part === 'trunk') return { ...p, x: 48 + 76 * p.at, y: 100, opacity: 1 }
      if (p.part === 'branch') return { ...p, ...onBranch(p.to!, p.at), opacity: 1 }
      return { ...p, x: 284 + 44 * p.at, y: onuY(p.onu), opacity: Math.min(1, (1 - p.at) * 4) }
    })
  }
  return upstreamPackets(time.value).map((p) => {
    if (p.part === 'queue') return { ...p, x: 298 + 20 * p.at, y: onuY(p.onu), mine: true, opacity: 1 }
    if (p.part === 'branch') return { ...p, ...onBranch(p.onu, 1 - p.at), mine: true, opacity: 1 }
    return { ...p, x: 124 - 76 * p.at, y: 100, mine: true, opacity: 1 }
  })
})
const sender = computed(() => (props.direction === 'up' ? upstreamSender(time.value) : undefined))
</script>

<template>
  <PonFigure :caption="`GPON ${directions[direction]}`" animated :playing="playing" @toggle="toggle">
    <div ref="el" class="gtc">
    <svg
      viewBox="0 0 340 200"
      role="img"
      :aria-label="
        direction === 'down'
          ? 'The splitter sends all the packets of the OLT to all the ONUs, each one keeps only its own'
          : 'Each ONU sends in its turn, the splitter joins the packets on the fibre of the OLT'
      "
    >
      <path class="fibre" d="M44 100H124" />
      <path v-for="onu in onus" :key="onu" :class="['fibre', `onu${onu}`, { on: sender === onu }]" :d="`M124 100L238 ${onuY(onu)}`" />
      <template v-if="direction === 'down'">
        <path v-for="onu in onus" :key="onu" class="fibre" :d="`M284 ${onuY(onu)}H338`" />
      </template>
      <g v-for="p in packets" :key="p.key" :class="['packet', `onu${p.onu}`, { other: !p.mine }]" :opacity="p.opacity">
        <rect :x="p.x - 8" :y="p.y - 8" width="16" height="16" rx="3" />
        <text :x="p.x" :y="p.y + 4">{{ p.onu }}</text>
      </g>
      <path class="splitter" d="M112 100l18-16v32z" />
      <text x="121" y="134">Splitter</text>
      <rect class="device" x="2" y="82" width="46" height="36" rx="6" />
      <text x="25" y="105">OLT</text>
      <g v-for="onu in onus" :key="onu">
        <rect :class="['device', `onu${onu}`, { on: sender === onu }]" x="234" :y="onuY(onu) - 18" width="52" height="36" rx="6" />
        <text x="260" :y="onuY(onu) + 5">ONU {{ onu }}</text>
      </g>
    </svg>
    <p>
      <template v-if="direction === 'down'">
        The splitter sends everything to all the ONUs: each one keeps the GEM ports that belong to it and discards the rest (dashed).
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
  </PonFigure>
</template>

<style scoped>
.fibre.on {
  stroke: var(--onu);
}

.device.on {
  stroke-width: 3;
}

.splitter {
  fill: var(--vp-c-text-2);
}

.packet rect {
  fill: var(--onu);
  stroke: var(--vp-c-bg);
  stroke-width: 1.5;
}

.pon-figure .packet text {
  font-size: 11px;
  font-weight: 600;
  fill: #fff;
}

.other rect {
  fill: var(--vp-c-bg);
  stroke: var(--onu);
  stroke-dasharray: 3 2;
}

.pon-figure .other text {
  fill: var(--vp-c-text-2);
}

.pon-figure p {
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
