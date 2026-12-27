<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import { computed } from 'vue'
import type { WifiDevice, WifiRadio } from '../../pages'
import { wifiGeneration } from '../lib/wifi.js'
import { findLink, toQuery } from '../lib/wifiSpeed.js'
import FirmwareLinks from './FirmwareLinks.vue'

/** Radios of the devices with a "Wi-Fi" table, grouped by device and variant. */
const { theme } = useData()

/** Page of the Wi-Fi speeds, with the values of a radio. */
function calculator(r: WifiRadio) {
  const link = findLink(wifiGeneration(r.standard), r.band.replace(' GHz', ''), parseInt(r.mimo), parseInt(r.rate))
  return link && withBase(`/wifi-speed/?${toQuery(link)}`)
}

const groups = computed(() =>
  ((theme.value.wifiDevices ?? []) as WifiDevice[]).flatMap((d) =>
    [...new Set(d.radios.map((r) => r.variant))].map((variant) => ({
      ...d,
      variant,
      radios: d.radios.filter((r) => r.variant === variant)
    }))
  )
)
</script>

<template>
  <div class="wifi-list">
    <table class="wifi-specs">
      <thead>
        <tr>
          <th>Device</th>
          <th>Open source firmware</th>
          <th>Band</th>
          <th>Standard</th>
          <th>MIMO</th>
          <th>Max PHY rate</th>
          <th>Chipset</th>
        </tr>
      </thead>
      <tbody v-for="g in groups" :key="g.url + g.variant">
        <tr v-for="(r, i) in g.radios" :key="i">
          <td v-if="i === 0" :rowspan="g.radios.length">
            <a :href="withBase(g.url)">{{ g.title }}</a>
            <span v-if="g.variant" class="variant">{{ g.variant }}</span>
          </td>
          <td v-if="i === 0" :rowspan="g.radios.length"><FirmwareLinks :links="r.openFirmwares" /></td>
          <td><span v-if="r.band" class="wifi-band" :data-band="r.band">{{ r.band }}</span></td>
          <td><span v-if="r.standard" class="wifi-standard" :data-generation="wifiGeneration(r.standard)">{{ r.standard }}</span></td>
          <td>{{ r.mimo }}</td>
          <td class="wifi-rate"><a v-if="calculator(r)" :href="calculator(r)">{{ r.rate }}</a><template v-else>{{ r.rate }}</template></td>
          <td>{{ r.chipset }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.wifi-list {
  overflow-x: auto;
}

.wifi-list table {
  display: table;
  width: 100%;
  margin: 0;
  font-size: 13px;
  line-height: 1.4;
}

.wifi-list :is(th, td) {
  padding: 5px 8px;
}

.variant {
  display: block;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
</style>
