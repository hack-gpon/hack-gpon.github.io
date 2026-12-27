<script setup lang="ts">
import { computed } from 'vue'
import { useClock } from '../lib/clock'
import { dbaQueues, dbaState } from '../lib/ponAnimation.js'
import PonFigure from './PonFigure.vue'

/** How the DBA works: report of the queues, BWmap, data in the turns. */
defineProps<{ caption?: string }>()
const { el, time, playing, toggle } = useClock(1.2)
const state = computed(() => dbaState(time.value))

const rows = [44, 84, 164, 204]
const steps = [
  'The T-CONTs tell the OLT how much data is waiting (DBRu).',
  'The DBA divides the bandwidth, and the OLT sends the turns to all (BWmap).',
  'Each T-CONT sends in its turn, as much as the OLT let it. The rest waits for the next one.'
]
/** Point on a line made of three corners, where `t` goes from 0 (T-CONT) to 1 (OLT). */
function onLine(queue: number, t: number, offset: number) {
  const points = [[122, rows[queue] + offset], [184, 124 + offset], [262, 124 + offset]]
  const lengths = [0, 1].map((i) => Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]))
  let d = t * (lengths[0] + lengths[1])
  const i = d > lengths[0] ? 1 : 0
  if (i) d -= lengths[0]
  const f = d / lengths[i]
  return { x: points[i][0] + (points[i + 1][0] - points[i][0]) * f, y: points[i][1] + (points[i + 1][1] - points[i][1]) * f }
}
const moving = computed(() =>
  state.value.moving.map((m) => ({ ...m, ...onLine(m.queue, m.kind === 'map' ? 1 - m.at : m.at, m.kind === 'map' ? -7 : 7) }))
)
</script>

<template>
  <PonFigure :caption="caption" animated :playing="playing" @toggle="toggle">
    <div ref="el">
      <svg viewBox="0 0 340 236" role="img" aria-label="The T-CONTs of the ONUs report their queues to the DBA of the OLT, which answers with the BWmap and then receives the data">
        <g v-for="(onu, i) in ['1', 'N']" :key="onu">
          <rect class="device" x="2" :y="4 + i * 120" width="126" height="108" rx="6" />
          <text x="12" :y="20 + i * 120" class="start">ONU {{ onu }}</text>
        </g>
        <path class="more" d="M57 118h0M65 118h0M73 118h0" />
        <template v-for="(q, i) in dbaQueues" :key="q.id">
          <path class="fibre" :d="`M122 ${rows[i] + 7}L184 131H262`" />
          <path :class="['fibre', 'map', { on: state.step === 1 }]" :d="`M122 ${rows[i] - 7}L184 117H262`" />
          <rect class="tcont" x="8" :y="rows[i] - 17" width="114" height="34" rx="4" />
          <text x="13" :y="rows[i] - 5" class="start small">Alloc-ID {{ q.id }}</text>
          <rect
            v-for="n in 4"
            :key="n"
            :class="['slot', { full: n <= state.left[i] }]"
            :x="118 - n * 16"
            :y="rows[i] + 1"
            width="13"
            height="12"
            rx="2"
          />
        </template>
        <text x="223" y="108" class="small">BWmap</text>
        <rect class="device" x="262" y="70" width="76" height="108" rx="6" />
        <text x="300" y="88">OLT</text>
        <rect :class="['dba', { on: state.step === 1 }]" x="276" y="106" width="48" height="36" rx="4" />
        <text x="300" y="129">DBA</text>
        <template v-for="m in moving" :key="m.key">
          <rect v-if="m.kind === 'data'" class="slot full" :x="m.x - 6.5" :y="m.y - 6" width="13" height="12" rx="2" />
          <circle v-else :class="m.kind" :cx="m.x" :cy="m.y" r="4.5" />
        </template>
      </svg>
      <ol>
        <li v-for="(text, i) in steps" :key="i" :class="{ on: state.step === i }">{{ text }}</li>
      </ol>
    </div>
  </PonFigure>
</template>

<style scoped>
.pon-figure svg .start {
  text-anchor: start;
}

.pon-figure svg .small {
  font-size: 11px;
}

.more {
  stroke: var(--vp-c-text-2);
  stroke-width: 3;
  stroke-linecap: round;
}

.tcont {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-divider);
}

.slot {
  fill: none;
  stroke: var(--vp-c-text-3);
}

.slot.full {
  fill: #257de0;
  stroke: var(--vp-c-bg);
}

.pon-figure .map {
  stroke: #d95a17;
  stroke-width: 1.5;
  stroke-dasharray: 4 3;
}

circle.map {
  fill: #d95a17;
  stroke: none;
}

circle.report {
  fill: #257de0;
}

.dba {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-text-3);
}

.dba.on {
  stroke: #d95a17;
  stroke-width: 2;
}

ol {
  margin: 12px 0 0;
  padding-left: 20px;
  font-size: 14px;
  line-height: 22px;
}

li {
  margin: 0;
  padding: 2px 6px;
  border-radius: 4px;
}

li.on {
  background: var(--vp-c-brand-soft);
}
</style>
