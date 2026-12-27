<script setup lang="ts">
import { computed, ref } from 'vue'
import { paths, runs } from '../lib/congestionRuns.js'
import PonFigure from './PonFigure.vue'

/** Speed second by second of CUBIC and BBR on the same line, measured on Linux: see the note of the page. */
defineProps<{ caption?: string }>()
const path = ref(paths[1].id)
const connections = ref(1)
const names = { cubic: 'CUBIC', bbr: 'BBR' }
const lines = computed(() =>
  (['cubic', 'bbr'] as const).map((id) => ({ id, name: names[id], ...runs.find((r) => r.path === path.value && r.cc === id && r.connections === connections.value)! }))
)
const x = (second: number) => 44 + second * 30
const y = (speed: number) => 170 - Math.min(speed, 1000) * 0.15
</script>

<template>
  <PonFigure :caption="caption">
    <div class="choices" role="group" aria-label="Path">
      <button v-for="p in paths" :key="p.id" type="button" :aria-pressed="path === p.id" @click="path = p.id">{{ p.name }}</button>
    </div>
    <div class="choices" role="group" aria-label="Connections">
      <button v-for="n in [1, 8]" :key="n" type="button" :aria-pressed="connections === n" @click="connections = n">{{ n === 1 ? '1 connection' : `${n} connections` }}</button>
    </div>
    <svg viewBox="0 0 340 196" role="img" :aria-label="lines.map((l) => `${l.name}: ${l.average} Mbps on average`).join(', ')">
      <g v-for="s in [0, 250, 500, 750, 1000]" :key="s">
        <path class="grid" :d="`M44 ${y(s)}H330`" />
        <text x="38" :y="y(s) + 4" class="scale">{{ s }}</text>
      </g>
      <text v-for="s in 10" :key="s" :x="x(s - 1) + 8" y="186" class="small">{{ s }}</text>
      <g v-for="l in lines" :key="l.id" :class="l.id">
        <polyline :points="l.speeds.map((v, i) => `${x(i) + 8},${y(v)}`).join(' ')" />
        <circle v-for="(v, i) in l.speeds" :key="i" :cx="x(i) + 8" :cy="y(v)" r="4"><title>{{ l.name }}, second {{ i + 1 }}: {{ v }} Mbps</title></circle>
      </g>
    </svg>
    <p class="axis">Mbps received in each second of the test</p>
    <ul class="result" aria-live="polite">
      <li v-for="l in lines" :key="l.id" :class="l.id"><i aria-hidden="true" />{{ l.name }}: <b>{{ l.average }} Mbps</b> on average, {{ l.resent }}% sent again</li>
    </ul>
  </PonFigure>
</template>

<style scoped>
.choices { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
.choices button { padding: 2px 10px; border: 1px solid var(--vp-c-divider); border-radius: 8px; font-size: 14px; }
.choices button[aria-pressed='true'] { border-color: var(--vp-c-brand-3); background: var(--vp-c-brand-3); color: #fff; font-weight: 600; }
.cubic { --line: #d95a17; }
.bbr { --line: #257de0; }
.grid { stroke: var(--vp-c-divider); }
polyline { fill: none; stroke: var(--line); stroke-width: 2; }
circle { fill: var(--line); stroke: var(--vp-c-bg); stroke-width: 1.5; }
.pon-figure svg .scale { font-size: 10px; text-anchor: end; fill: var(--vp-c-text-2); }
.pon-figure svg .small { font-size: 10px; fill: var(--vp-c-text-2); }
.pon-figure .axis { margin: 0; font-size: 13px; text-align: center; color: var(--vp-c-text-2); }
.pon-figure .result { margin: 10px 0 0; padding: 0; list-style: none; font-size: 14px; }
.result li { margin: 2px 0; }
.result i { display: inline-block; width: 12px; height: 12px; margin-right: 8px; border-radius: 3px; background: var(--line); vertical-align: -1px; }
</style>
