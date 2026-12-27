<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import { computed } from 'vue'
import type { OntModule } from '../../pages'
import { connectorClass } from '../lib/modules.js'
import { ponNames } from '../lib/ontFinder.js'
import FirmwareLinks from './FirmwareLinks.vue'

const props = defineProps<{ kind: OntModule['kind'] }>()

/** SFP modules, ONTs, or routers and HGUs, from the "Hardware Specifications" tables of the device pages. */
const { theme } = useData()
const modules = computed(() => ((theme.value.modules ?? []) as OntModule[]).filter((m) => m.kind === props.kind))
</script>

<template>
  <div class="module-list">
    <table>
      <thead>
        <tr>
          <th>Module</th>
          <th v-if="kind === 'hgu'">Open source firmware</th>
          <th>{{ kind === 'hgu' ? 'PON' : 'Type' }}</th>
          <th>Manufacturer</th>
          <th>Chipset</th>
          <th>Flash</th>
          <th>RAM</th>
          <th>{{ kind === 'sfp' ? 'SFP interfaces' : 'Ethernet' }}</th>
          <th v-if="kind === 'hgu'">Wi-Fi</th>
          <th>Optics</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="m in modules" :key="m.url">
          <td><a :href="withBase(m.url)">{{ m.title }}</a></td>
          <td v-if="kind === 'hgu'"><FirmwareLinks :links="m.openFirmwares" /></td>
          <td :class="{ nowrap: kind !== 'hgu' }">{{ ponNames(m.type, m.epon).join(', ') }}</td>
          <td>
            {{ m.manufacturer }}
            <span v-if="m.code" class="code">{{ m.code }}</span>
          </td>
          <td>
            <template v-for="(c, i) in m.chips" :key="c.model">
              <template v-if="i">, </template>
              <a v-if="c.family" :href="withBase(c.family)">{{ c.model }}</a>
              <template v-else>{{ c.model }}</template>
            </template>
          </td>
          <td class="nowrap">{{ m.flash }}</td>
          <td>{{ m.ram }}</td>
          <td>{{ m.interfaces }}</td>
          <td v-if="kind === 'hgu'" class="nowrap">{{ m.wifi }}</td>
          <td><template v-for="(o, i) in m.optics.split(', ')" :key="o">{{ i ? ', ' : '' }}<span :class="connectorClass(o)">{{ o }}</span></template></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.module-list {
  overflow-x: auto;
}

.module-list table {
  display: table;
  width: 100%;
  margin: 0;
  font-size: 13px;
  line-height: 1.4;
}

.module-list th,
.module-list td {
  padding: 5px 7px;
}

.nowrap {
  white-space: nowrap;
}

.code {
  display: block;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
</style>
