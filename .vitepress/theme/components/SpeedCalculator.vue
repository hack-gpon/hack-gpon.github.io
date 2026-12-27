<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import { ethernetSpeed, formatMbps, ponSpeed, protocols } from '../lib/speed.js'
import PonPath from './PonPath.vue'

const ethernetLinks = [10, 100, 200, 500, 1000, 2500, 5000, 10000]
const pons = { gpon: 'GPON', xgs: 'XG-PON / XGS-PON', epon: 'EPON', '10g-epon': '10G-EPON' }
const groups = { data: 'Data', ip: 'IP and TCP', eth: 'Ethernet', line: 'Line' }
type Group = keyof typeof groups

const form = reactive({ pon: 'gpon', link: 2500, ip: 4, protocol: 'pppoe', vlan: true, timestamps: false, fec: false, mtu: 1500, allocations: 32 })
watch(
  () => form.ip,
  () => {
    if (!(form.protocol in protocols[form.ip as 4 | 6])) form.protocol = 'ipoe'
  }
)

const linkName = (mbps: number) => (mbps >= 1000 ? `${mbps / 1000} Gbps` : `${mbps} Mbps`)
const between = (value: unknown, min: number, max: number) => typeof value === 'number' && value >= min && value <= max
const valid = computed(() => between(form.mtu, 1000, 10000) && between(form.allocations, 1, 128) && Number.isInteger(form.allocations))
const links = computed(() => {
  if (!valid.value) return []
  return [
    { id: 'fibre', name: pons[form.pon as keyof typeof pons], where: 'on the fibre', ...ponSpeed(form.pon, form) },
    { id: 'cable', name: `${linkName(form.link)} Ethernet`, where: 'between the stick and the router', ...ethernetSpeed(form.link, form) }
  ]
})
const limit = computed(() => (links.value[0].speed < links.value[1].speed ? links.value[0] : links.value[1]))
const percent = (share: number) => `${(share * 100).toFixed(1)}%`
</script>

<template>
  <div class="speed">
    <fieldset class="hg-choice">
      <legend>Fibre</legend>
      <label v-for="(name, id) in pons" :key="id" :class="{ active: form.pon === id }">
        <input v-model="form.pon" type="radio" name="pon" :value="id" />{{ name }}
      </label>
    </fieldset>
    <fieldset class="hg-choice">
      <legend>Ethernet or SFP interface</legend>
      <label v-for="mbps in ethernetLinks" :key="mbps" :class="{ active: form.link === mbps }">
        <input v-model="form.link" type="radio" name="link" :value="mbps" />{{ linkName(mbps) }}
      </label>
    </fieldset>
    <fieldset class="hg-choice">
      <legend>Internet connection</legend>
      <label v-for="v in [4, 6]" :key="v" :class="{ active: form.ip === v }">
        <input v-model="form.ip" type="radio" name="ip" :value="v" />IPv{{ v }}
      </label>
      <b aria-hidden="true" />
      <label v-for="(name, id) in protocols[form.ip as 4 | 6]" :key="id" :class="{ active: form.protocol === id }">
        <input v-model="form.protocol" type="radio" name="protocol" :value="id" />{{ name }}
      </label>
    </fieldset>
    <div class="options">
      <label><input v-model="form.vlan" type="checkbox" /> VLAN tag</label>
      <label><input v-model="form.timestamps" type="checkbox" /> TCP timestamps</label>
      <label v-if="form.pon === 'gpon'"><input v-model="form.fec" type="checkbox" /> FEC on the fibre</label>
      <label>MTU <input v-model.number="form.mtu" type="number" min="1000" max="10000" /></label>
      <label v-if="!form.pon.includes('epon')">ONTs on the line <input v-model.number="form.allocations" type="number" min="1" max="128" /></label>
    </div>

    <p v-if="!valid" class="error" role="alert">The MTU goes from 1000 to 10000, the ONTs from 1 to 128.</p>
    <section v-else>
      <p class="hero" aria-live="polite">
        <strong>{{ formatMbps(limit.speed) }}</strong>
        <span>maximum download, limited {{ limit.id === 'fibre' ? `by the ${limit.name} line` : `by the ${limit.name} link` }}</span>
      </p>
      <PonPath :fibre="formatMbps(links[0].speed)" :cable="formatMbps(links[1].speed)" :limit="limit.id as 'fibre' | 'cable'" />

      <ul class="legend">
        <li v-for="(name, id) in groups" :key="id" :class="id"><i />{{ name }}</li>
      </ul>
      <article v-for="link in links" :key="link.id">
        <h3>{{ link.name }}<small>{{ link.where }}</small></h3>
        <p class="figures"><strong>{{ link.speed.toFixed(2) }} Mbps</strong> of {{ link.mbps }} Mbps, overhead {{ percent(1 - link.shares.data) }}</p>
        <div class="bar" role="img" :aria-label="Object.entries(groups).map(([id, name]) => `${name} ${percent(link.shares[id as Group])}`).join(', ')">
          <span
            v-for="(name, id) in groups"
            :key="id"
            :class="id"
            :style="{ flexGrow: link.shares[id] }"
            :title="`${name}: ${percent(link.shares[id])}, ${formatMbps(link.shares[id] * link.mbps)}`"
          >
            <template v-if="id === 'data'">{{ percent(link.shares.data) }}</template>
          </span>
        </div>
        <ol>
          <li v-for="p in link.parts" :key="p.id" :class="p.group" :title="p.text">
            <b>{{ p.name }}</b><span>{{ p.bytes }}</span>
          </li>
        </ol>
      </article>
    </section>
  </div>
</template>

<style scoped>
.speed {
  --data: #257de0;
  --ip: #f47230;
  --eth: #00b894;
  --line: #f2a600;
}

.dark .speed {
  --data: #338ced;
  --ip: #e76624;
  --eth: #00a888;
  --line: #d28e05;
}

.data {
  --part: var(--data);
}

.ip {
  --part: var(--ip);
}

.eth {
  --part: var(--eth);
}

.line {
  --part: var(--line);
}

.hg-choice b {
  width: 1px;
  background: var(--vp-c-divider);
}

.options {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 24px;
  align-items: center;
  font-size: 14px;
}

.options input[type='number'] {
  width: 84px;
  margin-left: 4px;
  padding: 4px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-alt);
}

.error {
  color: var(--vp-c-red-1);
}

section {
  margin-top: 24px;
  padding: 24px 16px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
}

.hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 0 0 24px;
  text-align: center;
}

.hero strong {
  font-size: 44px;
  line-height: 52px;
}

.hero span,
.figures {
  font-size: 14px;
  color: var(--vp-c-text-2);
}

ul,
ol {
  display: flex;
  flex-wrap: wrap;
  margin: 0;
  padding: 0;
  list-style: none;
}

.speed li {
  margin: 0;
}

.legend {
  gap: 4px 16px;
  margin-top: 24px;
  font-size: 13px;
}

.legend i {
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-right: 6px;
  border-radius: 3px;
  background: var(--part);
}

h3 {
  margin: 20px 0 0;
  font-size: 16px;
}

h3 small {
  margin-left: 8px;
  font-size: 13px;
  font-weight: 400;
  color: var(--vp-c-text-2);
}

.figures {
  margin: 0 0 8px;
  line-height: 22px;
}

.figures strong {
  color: var(--vp-c-text-1);
}

.bar {
  display: flex;
  gap: 2px;
  height: 24px;
}

.bar span {
  flex-basis: 0;
  min-width: 2px;
  font-size: 13px;
  font-weight: 600;
  line-height: 24px;
  text-align: center;
  color: #fff;
  background: var(--part);
  transition: flex-grow 0.3s;
}

.bar span:last-child {
  border-radius: 0 4px 4px 0;
}

ol {
  gap: 4px;
  margin-top: 8px;
}

ol li {
  display: flex;
  flex: 1 0 auto;
  flex-direction: column;
  padding: 4px 8px;
  border-top: 3px solid var(--part);
  border-radius: 4px;
  font-size: 12px;
  line-height: 18px;
  text-align: center;
  background: var(--vp-c-bg-soft);
}

ol .data {
  flex-grow: 6;
}

ol span {
  color: var(--vp-c-text-2);
}

@media (prefers-reduced-motion: reduce) {
  .bar span {
    transition: none;
  }
}
</style>
