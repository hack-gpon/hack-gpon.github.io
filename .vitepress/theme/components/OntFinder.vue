<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import { computed, onMounted, reactive, useId } from 'vue'
import type { Firmware, OntModule } from '../../pages'
import { eponSpeeds, ponNames, matches, settings } from '../lib/ontFinder.js'
import FirmwareLinks from './FirmwareLinks.vue'

/** Search of the documented ONTs by what they are and by what can be changed. */
const { theme } = useData()
const id = useId()
const firmwares = (theme.value.firmwares ?? []) as Firmware[]
const devices = ((theme.value.modules ?? []) as OntModule[])
  // the routers without a PON have nothing to search for here
  .filter((m) => m.kind !== 'hgu' || m.type)
  .map((m) => ({ ...m, firmwares: [...m.openFirmwares, ...firmwares.filter((f) => f.badge !== 'stock' && f.devices.some((d) => d.url === m.url && ['works', 'procedure', 'reported'].includes(d.status)))] }))

const empty = () => ({ type: '', kind: '', speed: '', uni: '', settings: [] as string[], firmware: false, access: false, text: '' })
const filters = reactive(empty())
// the home page and the tags open the search with a PON or a speed already chosen
onMounted(() => {
  const query = new URLSearchParams(location.search)
  const pon = query.get('pon')
  const speed = query.get('speed')
  if (speed && ['1G', '2.5G', '10G'].includes(speed)) filters.speed = speed
  if (pon && ['GPON', 'XGS-PON', 'EPON'].includes(pon)) filters.type = pon
})
const found = computed(() => devices.filter((d) => matches(d, filters)))
</script>

<template>
  <div class="ont-finder">
    <form @submit.prevent>
      <div class="fields">
        <label :for="`${id}-text`">Name or chipset
          <input :id="`${id}-text`" v-model="filters.text" class="form-control" type="search" placeholder="Nokia, RTL9601D…" />
        </label>
        <label :for="`${id}-type`">PON
          <select :id="`${id}-type`" v-model="filters.type" class="form-control">
            <option value="">All</option>
            <option v-for="t in ['GPON', 'XGS-PON', 'EPON', ...eponSpeeds.map((s) => `EPON ${s}`)]" :key="t">{{ t }}</option>
          </select>
        </label>
        <label :for="`${id}-kind`">Form
          <select :id="`${id}-kind`" v-model="filters.kind" class="form-control">
            <option value="">All</option>
            <option value="sfp">SFP or SFP+</option>
            <option value="ont">Ethernet port</option>
            <option value="hgu">Router or HGU</option>
          </select>
        </label>
        <label :for="`${id}-speed`">Ethernet side
          <select :id="`${id}-speed`" v-model="filters.speed" class="form-control">
            <option value="">All</option>
            <option value="1G">At least 1 Gbps</option>
            <option value="2.5G">At least 2.5 Gbps</option>
            <option value="10G">10 Gbps</option>
          </select>
        </label>
        <label :for="`${id}-uni`">Port for the OLT
          <select :id="`${id}-uni`" v-model="filters.uni" class="form-control">
            <option value="">All</option>
            <option value="PPTP">PPTP (SFU)</option>
            <option value="VEIP">VEIP (HGU)</option>
          </select>
        </label>
      </div>
      <fieldset>
        <legend>The page explains how to change</legend>
        <label v-for="s in settings" :key="s.id" class="check"><input v-model="filters.settings" type="checkbox" :value="s.id" /> {{ s.label }}</label>
      </fieldset>
      <fieldset>
        <legend>It has</legend>
        <label class="check"><input v-model="filters.firmware" type="checkbox" /> A community firmware</label>
        <label class="check"><input v-model="filters.access" type="checkbox" /> SSH, Telnet or serial</label>
      </fieldset>
    </form>

    <p class="count">
      <span aria-live="polite"><b>{{ found.length }}</b> of {{ devices.length }} ONTs</span>
      <button type="button" class="btn" @click="Object.assign(filters, empty())">Clear the filters</button>
    </p>

    <div v-if="found.length" class="results">
      <table>
        <thead>
          <tr>
            <th>ONT</th>
            <th>PON</th>
            <th>Ethernet side</th>
            <th>PPTP or VEIP</th>
            <th>Chipset</th>
            <th>What can be changed</th>
            <th>Access</th>
            <th>Community firmware</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="d in found" :key="d.url">
            <td><a :href="withBase(d.url)">{{ d.title }}</a></td>
            <td>{{ ponNames(d.type, d.epon).join(', ') }}</td>
            <td class="nowrap">{{ d.speed && `${parseFloat(d.speed)} Gbps` }}</td>
            <td>{{ d.uni.join(', ') }}</td>
            <td>{{ d.chips.map((c) => c.model).join(', ') }}</td>
            <td class="links">
              <template v-for="s in settings" :key="s.id">
                <a v-if="d.settings[s.id]" :href="withBase(d.settings[s.id])">{{ s.short }}</a>
              </template>
            </td>
            <td>{{ d.access.join(', ') }}</td>
            <td class="links"><FirmwareLinks :links="d.firmwares" /></td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else>No documented ONT has all of this: remove a filter.</p>
  </div>
</template>

<style scoped>
.ont-finder form {
  padding: 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
}

.fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
}

.fields label,
legend {
  font-size: 13px;
  font-weight: 500;
}

.fields .form-control {
  display: block;
  width: 100%;
  height: 38px;
  margin-top: 4px;
  padding: 0 8px;
  font-family: inherit;
  font-size: 14px;
}

.fields select {
  appearance: auto;
}

fieldset {
  margin: 14px 0 0;
  padding: 0;
  border: 0;
}

.check {
  display: inline-block;
  margin: 4px 16px 0 0;
  font-size: 14px;
  cursor: pointer;
}

.check input {
  accent-color: var(--vp-c-brand-1);
}

.count {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.results {
  margin-bottom: 32px;
  overflow-x: auto;
}

.results table {
  display: table;
  width: 100%;
  margin: 0;
  font-size: 13px;
  line-height: 1.4;
}

.results th,
.results td {
  padding: 5px 7px;
}

.nowrap {
  white-space: nowrap;
}

.links {
  min-width: 130px;
}

.links a:not(:last-child)::after {
  content: ', ';
  display: inline-block;
  white-space: pre;
}
</style>
