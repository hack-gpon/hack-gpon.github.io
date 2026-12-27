<script setup lang="ts">
import PonFigure from './PonFigure.vue'

/** Wavelengths of each PON on the same axis: the ones that do not overlap can share a fibre. */
defineProps<{ caption?: string }>()
const x = (nm: number) => 8 + (nm - 1250) * 0.926
const rows = [
  { name: 'GPON', up: [1260, 1360], upLabel: '1310 nm', down: [1480, 1500], downLabel: '1490 nm' },
  { name: 'XG-PON, XGS-PON', up: [1260, 1280], upLabel: '1270 nm', down: [1575, 1580], downLabel: '1577 nm' },
  { name: 'EPON', up: [1260, 1360], upLabel: '1310 nm', down: [1480, 1500], downLabel: '1490 nm' },
  { name: '10G-EPON, 10/1', up: [1260, 1360], upLabel: '1310 nm', down: [1575, 1580], downLabel: '1577 nm' },
  { name: '10G-EPON, 10/10', up: [1260, 1280], upLabel: '1270 nm', down: [1575, 1580], downLabel: '1577 nm' }
].map((r, i) => ({ ...r, y: 34 + i * 44, wide: r.up[1] - r.up[0] > 50 }))
const ticks = [1300, 1400, 1500, 1600]
</script>

<template>
  <PonFigure :caption="caption">
    <svg viewBox="0 0 340 292" role="img" aria-label="GPON and EPON receive at 1490 nm and send at 1310 nm. XGS-PON and 10G-EPON receive at 1577 nm and send at 1270 nm, 10G-EPON 10/1 sends at 1310 nm">
      <rect class="video" :x="x(1550)" y="20" :width="x(1560) - x(1550)" height="232" />
      <text :x="x(1555)" y="13" class="small">TV (RF)</text>
      <path v-for="t in ticks" :key="t" class="tick" :d="`M${x(t)} 20V252`" />
      <g v-for="r in rows" :key="r.name">
        <text x="8" :y="r.y" class="name">{{ r.name }}</text>
        <rect class="up" :x="x(r.up[0])" :y="r.y + 6" :width="x(r.up[1]) - x(r.up[0])" height="18" rx="2" />
        <text v-if="r.wide" :x="x((r.up[0] + r.up[1]) / 2)" :y="r.y + 19" class="small inside">{{ r.upLabel }}</text>
        <text v-else :x="x(r.up[1]) + 5" :y="r.y + 19" class="small start">{{ r.upLabel }}</text>
        <rect class="down" :x="x(r.down[0])" :y="r.y + 6" :width="x(r.down[1]) - x(r.down[0])" height="18" rx="2" />
        <text :x="x(r.down[0]) - 5" :y="r.y + 19" class="small end">{{ r.downLabel }}</text>
      </g>
      <text v-for="t in ticks" :key="t" :x="Math.min(x(t), 322)" y="265" class="small">{{ t }}</text>
      <rect class="down" x="66" y="276" width="12" height="12" rx="2" /><text x="83" y="286" class="small start">Download</text>
      <rect class="up" x="150" y="276" width="12" height="12" rx="2" /><text x="167" y="286" class="small start">Upload</text>
      <rect class="video" x="222" y="276" width="12" height="12" rx="2" /><text x="239" y="286" class="small start">TV</text>
    </svg>
  </PonFigure>
</template>

<style scoped>
.pon-figure svg .small { font-size: 11px; }
.pon-figure svg .name { font-weight: 600; text-anchor: start; }
.pon-figure svg .start { text-anchor: start; }
.pon-figure svg .end { text-anchor: end; }
.pon-figure svg .inside { fill: #0b0b0b; font-weight: 600; }
.down { fill: #257de0; }
.up { fill: #f47230; }
.video { fill: var(--vp-c-text-3); opacity: 0.4; }
.tick { fill: none; stroke: var(--vp-c-divider); }
</style>
