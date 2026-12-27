<script setup lang="ts">
import PonFigure from './PonFigure.vue'

/**
 * Wavelengths of the PONs on the same axis, a row for each pair: two rows with bands in different places can share a
 * fibre. The bands are the ones of the devices of today, `old` is the wider one allowed to the first ONTs.
 */
defineProps<{ caption?: string }>()
const x = (nm: number) => 12 + (nm - 1250) * 1.36
const rows = [
  { name: 'GPON, EPON', bands: [{ kind: 'up', nm: 1310, from: 1290, to: 1330, old: [1260, 1360] }, { kind: 'down', nm: 1490, from: 1480, to: 1500 }] },
  { name: 'XG-PON, XGS-PON, 10G-EPON 10/10', bands: [{ kind: 'up', nm: 1270, from: 1260, to: 1280 }, { kind: 'down', nm: 1577, from: 1575, to: 1580 }] },
  { name: '10G-EPON 10/1', bands: [{ kind: 'up', nm: 1310, from: 1290, to: 1330, old: [1260, 1360] }, { kind: 'down', nm: 1577, from: 1575, to: 1580 }] },
  { name: 'TV, on some networks', bands: [{ kind: 'video', nm: 1555, from: 1550, to: 1560 }] }
].map((r, i) => ({ ...r, y: 52 + i * 62 }))
const ticks = [1300, 1400, 1500, 1600]
</script>

<template>
  <PonFigure :caption="caption">
    <svg class="wavelengths" viewBox="0 0 500 316" role="img" aria-label="GPON and EPON: upload at 1310 nm, download at 1490 nm. XG-PON, XGS-PON and 10G-EPON 10/10: upload at 1270 nm, download at 1577 nm. 10G-EPON 10/1: upload at 1310 nm, download at 1577 nm. TV at 1555 nm">
      <text :x="x(1310)" y="18" class="up-text">▲ Upload, from the ONT</text>
      <text :x="x(1530)" y="18" class="down-text">▼ Download, to the ONT</text>
      <g v-for="r in rows" :key="r.name">
        <text x="12" :y="r.y - 8" class="name">{{ r.name }}</text>
        <rect x="12" :y="r.y" width="476" height="24" rx="4" class="lane" />
        <template v-for="b in r.bands" :key="b.kind">
          <rect v-if="b.old" :x="x(b.old[0])" :y="r.y + 1" :width="x(b.old[1]) - x(b.old[0])" height="22" rx="3" class="old" />
          <rect :class="b.kind" :x="x(b.from)" :y="r.y" :width="x(b.to) - x(b.from)" height="24" rx="2" />
          <text v-if="b.nm === 1310" :x="x(1310)" :y="r.y + 16.5" class="inside">1310</text>
          <text v-else-if="b.kind === 'up'" :x="x(b.to) + 6" :y="r.y + 16.5" class="start">{{ b.nm }}</text>
          <text v-else :x="x(b.from) - 6" :y="r.y + 16.5" class="end">{{ b.nm }}</text>
        </template>
      </g>
      <path class="axis" d="M12 278H488" />
      <g v-for="t in ticks" :key="t">
        <path class="axis" :d="`M${x(t)} 278v5`" />
        <text :x="Math.min(x(t), 470)" y="297">{{ t }}{{ t === 1600 ? ' nm' : '' }}</text>
      </g>
    </svg>
  </PonFigure>
</template>

<style scoped>
.pon-figure .wavelengths { max-width: 640px; }
.pon-figure svg text { font-size: 13px; }
.pon-figure svg .name { font-weight: 600; text-anchor: start; }
.pon-figure svg .start { text-anchor: start; }
.pon-figure svg .end { text-anchor: end; }
.pon-figure svg .inside { fill: #0b0b0b; font-weight: 600; }
.pon-figure svg .up-text, .pon-figure svg .down-text { font-weight: 600; }
.lane { fill: var(--vp-c-default-soft); }
.old { fill: none; stroke: #f47230; stroke-width: 1.5; stroke-dasharray: 4 3; }
.down { fill: #257de0; }
.up { fill: #f47230; }
.video { fill: #9887ef; }
.axis { fill: none; stroke: var(--vp-c-text-3); }
@media (max-width: 640px) {
  .pon-figure svg text { font-size: 15px; }
}
</style>
