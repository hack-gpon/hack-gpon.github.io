<script setup lang="ts">
import PonFigure from './PonFigure.vue'

/** Two connectors that touch: with UPC the reflected light goes back in the core, with APC it goes out of it. */
defineProps<{ caption?: string }>()
// half width of the cut at the edge of the tip: 8 degrees are drawn wider, to be visible
const kinds = [
  { id: 'upc', name: 'SC/UPC', cut: 0, back: 'M250 71H142', note: 'The reflected light goes back to the laser' },
  { id: 'apc', name: 'SC/APC', cut: 7, back: 'M250 71L170 42', note: 'The reflected light goes out of the core' }
]
</script>

<template>
  <PonFigure :caption="caption">
    <div class="reflections">
      <svg v-for="k in kinds" :key="k.id" :class="k.id" viewBox="0 0 500 142" role="img" :aria-label="`${k.name}: ${k.note}`">
        <defs>
          <marker v-for="m in ['go', 'back']" :id="`${k.id}-${m}`" :key="m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path :class="`${m}-head`" d="M0 0L10 5L0 10z" /></marker>
        </defs>
        <g class="plug">
          <path d="M8 34h84v74H8z" /><path d="M92 44h18v54H92z" />
          <path d="M408 34h84v74H408z" /><path d="M390 44h18v54H390z" />
        </g>
        <path class="tip" :d="`M110 41H${250 + k.cut}L${250 - k.cut} 101H110z`" />
        <path class="tip" :d="`M390 41H${250 + k.cut}L${250 - k.cut} 101H390z`" />
        <path class="core" d="M8 64h484v16H8z" />
        <path class="face" :d="`M${250 + k.cut} 37L${250 - k.cut} 105`" />
        <path class="go" d="M20 76H476" :marker-end="`url(#${k.id}-go)`" />
        <path class="back" :d="k.back" :marker-end="`url(#${k.id}-back)`" />
        <text x="250" y="20"><tspan class="bold">{{ k.name }}</tspan>, {{ k.id === 'upc' ? 'straight tip' : 'tip cut at 8 degrees' }}</text>
        <text x="250" y="130">{{ k.note }}</text>
      </svg>
    </div>
    <p class="key"><i class="go-key" /> Light of the line <i class="back-key" /> Reflected light</p>
  </PonFigure>
</template>

<style scoped>
.reflections { display: grid; gap: 14px; }
.pon-figure .reflections svg { max-width: 560px; }
.pon-figure svg text { font-size: 14px; }
.bold { font-weight: 700; }
.upc { --plug: #0055d4; }
.apc { --plug: #2a9d63; }
.plug { fill: var(--plug); }
.tip { fill: var(--vp-c-bg); stroke: var(--vp-c-text-3); stroke-width: 1.5; }
.core { fill: #f2a600; opacity: 0.35; }
.face { stroke: var(--vp-c-text-1); stroke-width: 2; }
.go, .back { fill: none; stroke-width: 3; }
.go { stroke: #e5484d; }
.go-head { fill: #e5484d; }
.back { stroke: #8e4ec6; stroke-dasharray: 6 4; }
.back-head { fill: #8e4ec6; }
.key { text-align: center; }
.key i { display: inline-block; width: 26px; margin: 0 4px 4px 12px; border-top: 3px solid #e5484d; }
.key .back-key { border-top: 3px dashed #8e4ec6; }
</style>
