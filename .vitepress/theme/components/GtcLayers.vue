<script setup lang="ts">
import PonFigure from './PonFigure.vue'

/** `timing`: the downstream and the upstream frame; `sequence`: the downstream frames and their GEM frames. */
defineProps<{ kind: 'timing' | 'sequence'; caption?: string }>()
const bursts = [{ x: 54, w: 86 }, { x: 146, w: 94 }, { x: 246, w: 86 }]
const frames = ['n − 1', 'n', 'n + 1']
</script>

<template>
  <PonFigure :caption="caption">
    <svg v-if="kind === 'timing'" viewBox="0 0 340 172" role="img" aria-label="Both frames last 125 µs. The downstream one has the header and the payload, the upstream one starts later and has one burst for each ONU">
      <path class="arrow" d="M4 20H290M4 15v10M290 15v10" />
      <text x="147" y="14">Downstream GTC frame, 125 µs</text>
      <rect class="box header" x="4" y="28" width="78" height="32" />
      <text x="43" y="41" class="small">GTC header</text>
      <text x="43" y="54" class="small">(PCBd)</text>
      <rect class="box" x="82" y="28" width="208" height="32" />
      <text x="186" y="48">Downstream GTC payload</text>
      <path class="shift" d="M4 60L50 98M290 60L336 98" />
      <path class="arrow" d="M50 98H336M50 93v10M336 93v10" />
      <text x="193" y="91">Upstream GTC frame, 125 µs</text>
      <g v-for="(b, i) in bursts" :key="i" :class="`onu${i + 1}`">
        <text :x="b.x + b.w / 2" y="118" class="small">ONU {{ i + 1 }} burst</text>
        <rect class="box header" :x="b.x" y="124" width="28" height="32" />
        <text :x="b.x + 14" y="144" class="tiny">PLOu</text>
        <rect class="box" :x="b.x + 28" y="124" :width="b.w - 28" height="32" />
        <text :x="b.x + 14 + b.w / 2" y="138" class="tiny">Allocation</text>
        <text :x="b.x + 14 + b.w / 2" y="150" class="tiny">intervals</text>
      </g>
      <path class="line" d="M2 160H338" />
    </svg>
    <svg v-else viewBox="0 0 340 130" role="img" aria-label="Three downstream frames in a row, each one with the PCBd and the payload. The payload is made of GEM frames">
      <g v-for="(f, i) in frames" :key="f">
        <path class="arrow" :d="`M${2 + i * 112} 20H${114 + i * 112}M${2 + i * 112} 15v10M${114 + i * 112} 15v10`" />
        <text :x="58 + i * 112" y="13">Frame {{ f }}</text>
        <rect class="box header" :x="2 + i * 112" y="28" width="34" height="28" />
        <text :x="19 + i * 112" y="46" class="small">PCBd</text>
        <rect :class="['box', { open: i === 1 }]" :x="36 + i * 112" y="28" width="78" height="28" />
        <text :x="75 + i * 112" y="46" class="small">GTC payload</text>
      </g>
      <path class="shift" d="M148 56L40 92M226 56L300 92" />
      <rect class="box open" x="40" y="92" width="72" height="28" />
      <rect class="box open" x="112" y="92" width="112" height="28" />
      <rect class="box open" x="224" y="92" width="76" height="28" />
      <text x="76" y="110" class="small">GEM frame</text>
      <text x="168" y="110" class="small">GEM frame</text>
      <text x="262" y="110" class="small">GEM frame</text>
    </svg>
  </PonFigure>
</template>

<style scoped>
.pon-figure svg .small {
  font-size: 11px;
}

.pon-figure svg .tiny {
  font-size: 10px;
}

.box {
  fill: var(--vp-c-bg);
  stroke: var(--onu, var(--vp-c-text-2));
}

.header {
  fill: var(--vp-c-bg-soft);
}

.open {
  fill: var(--vp-c-brand-soft);
  stroke: var(--vp-c-brand-1);
}

.arrow,
.line {
  fill: none;
  stroke: var(--vp-c-text-2);
}

.shift {
  fill: none;
  stroke: var(--vp-c-text-3);
  stroke-dasharray: 4 3;
}
</style>
