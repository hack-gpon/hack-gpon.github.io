<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import { computed } from 'vue'
import type { Chipset } from '../lib/firmware'
import { realtekDie } from '../lib/realtekDies.js'

/**
 * Devices of the current chipset family page, from the `Chipset` row of their specifications.
 * On the Realtek page `die` keeps only the devices with a chip of that die, or with an "unknown" one.
 */
const props = defineProps<{ die?: string }>()
const { page, theme } = useData()

const chipset = computed(() => {
  const url = '/' + page.value.relativePath.replace(/(^|\/)index\.md$/, '$1')
  return ((theme.value.chipsets ?? []) as Chipset[]).find((c) => c.url === url)
})
const devices = computed(() => (chipset.value?.devices ?? []).filter((d) => !props.die || realtekDie(d.model) === props.die))
</script>

<template>
  <table v-if="devices.length" class="chipset-devices">
    <thead>
      <tr>
        <th>Device</th>
        <th>Type</th>
        <th>Chipset</th>
        <th>System</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="d in devices" :key="d.url + d.model">
        <td><a :href="withBase(d.url)">{{ d.title }}</a></td>
        <td>{{ d.type }}</td>
        <td>{{ d.model }}</td>
        <td>{{ d.system }}</td>
      </tr>
    </tbody>
  </table>
  <p v-else>{{ die ? 'No device of this site has a chip of this die yet.' : 'No device links this chipset family yet.' }}</p>
</template>
