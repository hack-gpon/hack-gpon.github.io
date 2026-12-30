<script setup lang="ts">
import { computed, ref } from 'vue'
import { useClock } from '../lib/clock'
import { activationState, onuStates, scenarios, stepTime } from '../lib/onuActivation.js'
import PonFigure from './PonFigure.vue'

/** Messages between the OLT and the ONU, and the state of the ONU, when it works and when it does not. */
defineProps<{ caption?: string }>()
const { el, time, playing, toggle } = useClock()
const scenario = ref(scenarios[0])
const state = computed(() => activationState(scenario.value.steps, time.value))
const step = computed(() => scenario.value.steps[state.value.index])
const current = computed(() => onuStates.findIndex((s) => s.id === step.value.state))
const messageX = computed(() => 72 + 196 * (step.value.from === 'olt' ? state.value.at : 1 - state.value.at))

function choose(s: (typeof scenarios)[number]) {
  scenario.value = s
  time.value = playing.value ? 0 : stepTime(0)
}
/** Moves by hand: the animation stops, to leave the time to read. */
function move(by: number) {
  if (playing.value) toggle()
  const count = scenario.value.steps.length
  time.value = stepTime((state.value.index + by + count) % count)
}
</script>

<template>
  <PonFigure :caption="caption" animated :playing="playing" @toggle="toggle">
    <div ref="el">
      <div class="choices" role="group" aria-label="What happens">
        <button v-for="s in scenarios" :key="s.id" type="button" :aria-pressed="scenario.id === s.id" @click="choose(s)">{{ s.name }}</button>
      </div>
      <svg :class="{ problem: step.problem }" viewBox="0 0 340 150" role="img" :aria-label="`${scenario.name}: messages between the OLT and the ONU, and state of the ONU`">
        <g v-for="(s, i) in onuStates" :key="s.id" :class="['state', { on: i === current }]">
          <path v-if="i" class="fibre" :d="`M${i * 68 - 3} 22h6`" />
          <rect class="device" :x="3 + i * 68" y="2" width="62" height="40" rx="6" />
          <text :x="34 + i * 68" y="19" class="strong">{{ s.id }}</text>
          <text :x="34 + i * 68" y="34" class="small">{{ s.name }}</text>
        </g>
        <path class="fibre" d="M60 112H280" />
        <rect class="device" x="2" y="84" width="58" height="56" rx="6" />
        <text x="31" y="116">OLT</text>
        <rect class="device onu" x="280" y="84" width="58" height="56" rx="6" />
        <text x="309" y="108">ONU</text>
        <text x="309" y="126" class="strong">{{ step.state }}</text>
        <template v-if="step.message">
          <text x="170" y="84" :class="['strong', { blocked: step.blocked }]">{{ step.message }}</text>
          <path v-if="step.blocked" class="cross" d="M74 104l16 16m0-16l-16 16" />
          <template v-else>
            <path class="arrow" :d="step.from === 'olt' ? 'M130 96h80m-6-4l6 4l-6 4' : 'M210 96h-80m6-4l-6 4l6 4'" />
            <rect class="message" :x="messageX - 8" y="105" width="16" height="14" rx="3" />
          </template>
          <text v-if="step.blocked" x="170" y="134" class="small">not sent</text>
        </template>
      </svg>
      <div class="steps">
        <button type="button" aria-label="Previous step" @click="move(-1)">◀</button>
        <span>{{ state.index + 1 }} / {{ scenario.steps.length }}</span>
        <button type="button" aria-label="Next step" @click="move(1)">▶</button>
      </div>
      <!-- all the texts are in the same place, so the page does not move when they change -->
      <div class="texts" :aria-live="playing ? 'off' : 'polite'">
        <p v-for="(s, i) in scenario.steps" :key="`${scenario.id}${i}`" :class="{ on: i === state.index }"><b>{{ s.state }}</b>: {{ s.text }}</p>
      </div>
    </div>
  </PonFigure>
</template>

<style scoped>
svg { --now: #257de0; }
svg.problem { --now: #d92d20; }
.choices { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
.choices button, .steps button { padding: 2px 10px; border: 1px solid var(--vp-c-divider); border-radius: 8px; font-size: 14px; }
.choices button[aria-pressed='true'] { border-color: var(--vp-c-brand-3); background: var(--vp-c-brand-3); color: #fff; font-weight: 600; }
.steps button:hover { border-color: var(--vp-c-brand-1); }
.steps { display: flex; justify-content: center; align-items: center; gap: 12px; margin-top: 12px; font-size: 14px; font-variant-numeric: tabular-nums; }
.state .device { transition: fill 0.3s; }
.state.on .device { fill: var(--now); stroke: var(--now); }
.pon-figure svg .state.on text { fill: #fff; }
.device.onu { stroke: var(--now); }
.pon-figure svg .strong { font-weight: 600; }
.pon-figure svg .small { font-size: 11px; }
.pon-figure svg .blocked { text-decoration: line-through; }
.message { fill: var(--now); stroke: var(--vp-c-bg); stroke-width: 1.5; }
.arrow { fill: none; stroke: var(--vp-c-text-2); stroke-width: 1.5; }
.cross { stroke: #d92d20; stroke-width: 3; stroke-linecap: round; }
.texts { display: grid; }
.texts p { grid-area: 1 / 1; visibility: hidden; }
.texts p.on { visibility: visible; }
@media (prefers-reduced-motion: reduce) {
  .state .device { transition: none; }
}
</style>
