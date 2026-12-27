<script setup lang="ts">
import { computed, ref } from 'vue'
import { dbaExample, dbaMoment } from '../lib/ponAnimation.js'
import PonFigure from './PonFigure.vue'

/** Desired bandwidth of a T-CONT, and actual bandwidth allocated by the DBA, during the time. */
defineProps<{ caption?: string }>()
const { fixed, assured, maximum, asked, curve } = dbaExample
const moment = ref(6)

const left = 84
const step = 12.7
const x = (i: number) => left + i * step
const y = (value: number) => 172 - value * 10
const levels = [
  { value: maximum, lines: ['Non-assured /', 'best effort'] },
  { value: assured, lines: ['Assured'] },
  { value: fixed, lines: ['Fixed'] }
]
/** The curve is in units of the drawing: here it becomes in points of the SVG. */
const line = curve.replace(/([MLHVCQ])([^MLHVCQ]*)/g, (_, command: string, values: string) => {
  const points = values.trim().split(/[ ,]+/).map(Number)
  return command + points.map((v, i) => (command === 'V' || (command !== 'H' && i % 2) ? y(v) : x(v)).toFixed(1)).join(' ')
})
const text = computed(() => dbaMoment(moment.value))
</script>

<template>
  <PonFigure :caption="caption">
    <div class="legend"><span class="asked">Desired bandwidth</span><span class="given">Actual bandwidth, allocated by the DBA</span><span class="unused">Allocated, but not used</span></div>
    <svg viewBox="0 0 340 192" role="img" aria-label="The actual bandwidth follows the desired one, never below the fixed one, and it can be lower above the assured one">
      <rect class="cursor" :x="x(moment)" :y="y(maximum)" :width="step" :height="maximum * 10" />
      <rect v-for="(v, i) in asked" :key="i" class="bar" :x="x(i) + 0.5" :y="y(v)" :width="step - 1" :height="v * 10" />
      <g v-for="l in levels" :key="l.value">
        <path class="level" :d="`M${left} ${y(l.value)}H${x(20)}`" />
        <text v-for="(t, i) in l.lines" :key="t" x="78" :y="y(l.value) + 4 + i * 12">{{ t }}</text>
      </g>
      <template v-for="(v, i) in asked" :key="i">
        <rect v-if="v < fixed" class="unused" :x="x(i) + 1" :y="y(fixed)" :width="step - 2" :height="(fixed - v) * 10" />
      </template>
      <path class="line" :d="line" />
      <path class="axis" :d="`M${left} 172H${x(20)}`" />
      <text class="time" :x="x(10)" y="188">Time →</text>
      <rect
        v-for="(v, i) in asked"
        :key="i"
        class="hit"
        :x="x(i)"
        :y="y(maximum)"
        :width="step"
        :height="maximum * 10"
        @mouseenter="moment = i"
        @click="moment = i"
      />
    </svg>
    <input v-model.number="moment" type="range" min="0" :max="asked.length - 1" aria-label="Moment" :aria-valuetext="text" />
    <p>{{ text }}</p>
  </PonFigure>
</template>

<style scoped>
.legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px 16px;
  margin-bottom: 8px;
  font-size: 13px;
}

.legend span::before {
  content: '';
  display: inline-block;
  width: 14px;
  height: 10px;
  margin-right: 6px;
}

.legend .asked::before {
  background: #257de0;
  opacity: 0.45;
}

.legend .given::before {
  height: 3px;
  vertical-align: middle;
  background: #008a6e;
}

.pon-figure svg text {
  font-size: 11px;
  text-anchor: end;
}

.pon-figure svg .time {
  text-anchor: middle;
}

.bar {
  fill: #257de0;
  opacity: 0.45;
}

.line {
  fill: none;
  stroke: #008a6e;
  stroke-width: 2.5;
  stroke-linejoin: round;
}

.legend .unused::before {
  background: #f2b01e;
}

.unused {
  fill: #f2b01e;
}

.level {
  stroke: var(--vp-c-text-2);
  stroke-dasharray: 5 4;
}

.axis {
  stroke: var(--vp-c-text-3);
}

.cursor {
  fill: var(--vp-c-brand-soft);
}

.hit {
  fill: transparent;
}

input {
  display: block;
  width: 100%;
  max-width: 520px;
  margin: 8px auto 0;
  accent-color: var(--vp-c-brand-1);
}

.pon-figure p {
  min-height: 66px;
}
</style>
