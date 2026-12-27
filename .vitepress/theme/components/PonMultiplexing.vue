<script setup lang="ts">
import { ref, useId } from 'vue'
import PonFigure from './PonFigure.vue'

/** GEM ports of the OLT, and the ONUs whose filter lets them pass. More ONUs for the same port is multicast. */
defineProps<{ caption?: string }>()
const ports = [[1], [2], [1], [2], [1, 2, 3], [2], [2], [2, 3], [3], [3]]
const selected = ref(0)
const name = useId()
const portY = (i: number) => 16 + i * 24
const onuY = (onu: number) => 44 + (onu - 1) * 80
/** The lines of an ONU arrive one below the other. */
const lineY = (onu: number, port: number) => {
  const own = ports.flatMap((onus, i) => (onus.includes(onu) ? [i] : []))
  return onuY(onu) + (own.indexOf(port) - (own.length - 1) / 2) * 11
}
</script>

<template>
  <PonFigure :caption="caption">
    <fieldset class="hg-choice">
      <legend>Show what passes the filter of</legend>
      <label v-for="n in [0, 1, 2, 3]" :key="n" :class="{ active: selected === n }">
        <input v-model="selected" type="radio" :name="name" :value="n" />{{ n ? `ONU ${n}` : 'All' }}
      </label>
    </fieldset>
    <svg viewBox="0 0 340 250" role="img" aria-label="The OLT sends 10 GEM ports, each ONU keeps only its own. The ports 5 and 8 are multicast: more ONUs keep them">
      <rect class="device" x="2" y="4" width="46" height="240" rx="6" />
      <text x="25" y="128">OLT</text>
      <template v-for="(onus, i) in ports" :key="i">
        <path
          v-for="onu in onus"
          :key="onu"
          :class="['way', `onu${onu}`, { off: selected && selected !== onu }]"
          :d="`M122 ${portY(i)}L236 ${lineY(onu, i)}`"
        />
        <g :class="['port', onus.length === 1 && `onu${onus[0]}`, { multicast: onus.length > 1, off: selected && !onus.includes(selected) }]">
          <rect x="48" :y="portY(i) - 9" width="74" height="18" rx="3" />
          <text x="85" :y="portY(i) + 4">Port {{ i + 1 }}</text>
        </g>
      </template>
      <g v-for="onu in 3" :key="onu" :class="[`onu${onu}`, { off: selected && selected !== onu }]">
        <rect class="device" x="236" :y="onuY(onu) - 34" width="102" height="68" rx="6" />
        <path class="filter" :d="`M284 ${onuY(onu) - 34}v68`" />
        <text x="260" :y="onuY(onu) - 2" class="small">GEM</text>
        <text x="260" :y="onuY(onu) + 11" class="small">filter</text>
        <text x="311" :y="onuY(onu) + 4">ONU {{ onu }}</text>
      </g>
    </svg>
  </PonFigure>
</template>

<style scoped>
.hg-choice {
  margin: 0 0 12px;
}

.pon-figure svg .small {
  font-size: 11px;
}

.way {
  fill: none;
  stroke: var(--onu);
  stroke-width: 1.8;
}

.port rect {
  fill: var(--vp-c-bg);
  stroke: var(--onu, var(--vp-c-text-2));
  stroke-width: 1.5;
}

.port.multicast rect {
  fill: var(--vp-c-default-3);
}

.filter {
  stroke: var(--onu);
  stroke-dasharray: 4 3;
}

.off {
  opacity: 0.18;
}
</style>
