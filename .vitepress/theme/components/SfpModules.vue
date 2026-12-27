<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import { computed } from 'vue'
import type { SfpModule } from '../../pages'

/** SFP and SFP+ modules, from the "Hardware Specifications" tables of the device pages. */
const { theme } = useData()
const modules = computed(() => (theme.value.sfpModules ?? []) as SfpModule[])
</script>

<template>
  <div class="sfp-modules">
    <table>
      <thead>
        <tr>
          <th>Module</th>
          <th>Type</th>
          <th>Manufacturer</th>
          <th>Chipset</th>
          <th>Flash</th>
          <th>RAM</th>
          <th>SFP interfaces</th>
          <th>Optics</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="m in modules" :key="m.url">
          <td><a :href="withBase(m.url)">{{ m.title }}</a></td>
          <td class="nowrap">{{ m.type }}</td>
          <td>
            {{ m.manufacturer || '?' }}
            <span v-if="m.code" class="code">{{ m.code }}</span>
          </td>
          <td>
            <template v-for="(c, i) in m.chips" :key="c.model">
              <template v-if="i">, </template>
              <a v-if="c.family" :href="withBase(c.family)">{{ c.model }}</a>
              <template v-else>{{ c.model }}</template>
            </template>
            <template v-if="!m.chips.length">?</template>
          </td>
          <td class="nowrap">{{ m.flash || '?' }}</td>
          <td>{{ m.ram || '?' }}</td>
          <td>{{ m.interfaces || '?' }}</td>
          <td>{{ m.optics || '?' }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.sfp-modules {
  overflow-x: auto;
}

.sfp-modules table {
  display: table;
  width: 100%;
  margin: 0;
  font-size: 13px;
  line-height: 1.4;
}

.sfp-modules th,
.sfp-modules td {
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
