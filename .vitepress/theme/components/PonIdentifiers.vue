<script setup lang="ts">
import PonFigure from './PonFigure.vue'

/** Example of an ONU with its T-CONTs and its GEM ports, and the identifier of each one. */
defineProps<{ caption?: string }>()
const tconts = [
  {
    y: 16, h: 84, bwg: 'BWG1 = 10M', name: 'TC0: 10 Mbps', alloc: 256,
    ports: [{ id: 256, name: 'VLAN 10: HSI' }, { id: 257, name: 'VLAN 11: Data' }, { id: 258, name: 'VLAN 888: IPTV' }]
  },
  { y: 116, h: 74, bwg: 'BWG2 = 2M', name: 'TC1: 2 Mbps', alloc: 257, ports: [{ id: 259, name: 'VLAN 20: VoIP_1' }, { id: 260, name: 'VLAN 21: VoIP_2' }] }
]
const portY = (t: (typeof tconts)[number], i: number) => t.y + t.h / 2 + (i - (t.ports.length - 1) / 2) * 26
</script>

<template>
  <PonFigure :caption="caption">
    <svg viewBox="0 0 340 262" role="img" aria-label="The ONU 12 has two T-CONTs, with Alloc-ID 256 and 257. The first one has the GEM ports 256, 257 and 258, the second one 259 and 260">
      <defs>
        <marker id="pon-id-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
          <path class="tip" d="M0 0L8 4L0 8z" />
        </marker>
      </defs>
      <rect class="onu" x="2" y="4" width="122" height="198" rx="3" />
      <text x="37" y="100" class="white big">ONT-ID:</text>
      <text x="37" y="118" class="white big">12</text>
      <template v-for="t in tconts" :key="t.name">
        <path class="bwg" :d="`M80 ${t.y}h18v${t.h}h-18c-7 0-7-${t.h} 0-${t.h}z`" />
        <text class="dark" :transform="`translate(91 ${t.y + t.h / 2}) rotate(-90)`">{{ t.bwg }}</text>
        <rect class="tcont" x="98" :y="t.y" width="84" :height="t.h" rx="3" />
        <text x="136" :y="t.y + t.h / 2 - 4" class="white">{{ t.name }}</text>
        <text x="136" :y="t.y + t.h / 2 + 11" class="white">Alloc-ID: {{ t.alloc }}</text>
        <template v-for="(p, i) in t.ports" :key="p.id">
          <rect class="port" x="175" :y="portY(t, i) - 10" width="90" height="20" rx="3" />
          <text x="220" :y="portY(t, i) + 4" class="white">{{ p.name }}</text>
          <text x="338" :y="portY(t, i) + 4" class="end">GEM Port: {{ p.id }}</text>
        </template>
      </template>
      <path class="pointer" d="M37 242V206" />
      <text x="2" y="256" class="start">Identified by ONU-ID</text>
      <path class="pointer" d="M146 222V194" />
      <text x="146" y="235">Identified by Alloc-ID</text>
      <path class="pointer" d="M234 200V180" />
      <text x="262" y="213">Identified by GEM Port-ID</text>
    </svg>
  </PonFigure>
</template>

<style scoped>
.pon-figure svg text {
  font-size: 10.5px;
}

.pon-figure svg .big {
  font-size: 14px;
}

.pon-figure svg .white {
  fill: #fff;
}

.pon-figure svg .dark {
  fill: #3c2f00;
}

.pon-figure svg .start {
  text-anchor: start;
}

.pon-figure svg .end {
  text-anchor: end;
}

.onu {
  fill: #2273cf;
}

.bwg {
  fill: #f7c52d;
  stroke: #a87f00;
}

.tcont {
  fill: #3b7d12;
  stroke: var(--vp-c-bg);
}

.port {
  fill: #c2540a;
  stroke: var(--vp-c-bg);
}

.pointer {
  fill: none;
  stroke: var(--vp-c-text-1);
  marker-end: url(#pon-id-arrow);
}

.tip {
  fill: var(--vp-c-text-1);
}
</style>
