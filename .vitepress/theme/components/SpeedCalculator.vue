<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import { ethernetSpeed, formatMbps, formatShort, fttrSpeed, lanSpeed, ponSpeed, pons, profileSpeed, protocols } from '../lib/speed.js'
import PonPath from './PonPath.vue'

const none = 'none'
const custom = 'custom'
const fttr = 'fttr'
const ethernetLinks = [1000, 2500, 5000, 10000]
const profiles = [100, 200, 300, 500, 1000, 2500, 5000, 10000]
const groups = { data: 'Data', ip: 'IP and TCP', eth: 'Ethernet', line: 'Line' }
type Group = keyof typeof groups
type Result = ReturnType<typeof ethernetSpeed>

const form = reactive({
  pon: 'gpon',
  link: 2500 as number | string,
  linkCustom: 1000,
  lan: 2500 as number | string,
  lanCustom: 1000,
  units: 4,
  down: none as number | string,
  downCustom: 1000,
  up: none as number | string,
  upCustom: 300,
  ip: 4,
  protocol: 'pppoe',
  vlan: true,
  timestamps: false,
  fec: false,
  mtu: 1500,
  onts: 32
})
watch(
  () => form.ip,
  () => {
    if (!(form.protocol in protocols[form.ip as 4 | 6])) form.protocol = 'ipoe'
  }
)

type Choice = 'link' | 'lan' | 'down' | 'up'
/** Speed in Mbps, `Infinity` when there is no limit. */
const chosen = (choice: Choice) => (form[choice] === custom ? form[`${choice}Custom`] : form[choice] === none ? Infinity : Number(form[choice]))
const isItu = computed(() => form.pon !== none && !form.pon.includes('epon'))
const linkName = (mbps: number) => (mbps >= 1000 ? `${mbps / 1000} Gbps` : `${mbps} Mbps`)
const between = (value: unknown, min: number, max: number) => typeof value === 'number' && value >= min && value <= max
const error = computed(() => {
  if (!between(form.mtu, 1000, 10000)) return 'The MTU goes from 1000 to 10000.'
  if (isItu.value && !(between(form.onts, 1, 128) && Number.isInteger(form.onts))) return 'The ONTs go from 1 to 128.'
  if (form.lan === fttr && !(between(form.units, 1, 32) && Number.isInteger(form.units))) return 'The FTTR units go from 1 to 32.'
  const speeds = (['link', 'lan', ...(form.pon === none ? [] : ['down', 'up'])] as Choice[]).filter((c) => form[c] === custom).map((c) => form[`${c}Custom`])
  if (speeds.some((v) => !between(v, 1, 100000))) return 'The custom speeds go from 1 to 100000 Mbps.'
  if (form.pon === none && form.link === none && form.lan === none) return 'Choose at least the fibre, the interface of the ONT or the LAN.'
  return ''
})

/** What can limit the speed, with the result in the two directions. */
const links = computed(() => {
  if (error.value) return []
  const list: { id: string; name: string; where: string; down: Result; up: Result }[] = []
  if (form.pon !== none) {
    const name = pons[form.pon as keyof typeof pons]
    list.push({ id: 'fibre', name, where: 'between the operator and the ONT', down: ponSpeed(form.pon, form), up: ponSpeed(form.pon, form, 'up') })
  }
  if (form.link !== none) {
    const both = ethernetSpeed(chosen('link'), form)
    list.push({ id: 'link', name: `${linkName(chosen('link'))} Ethernet`, where: 'between the ONT and the router', down: both, up: both })
  }
  if (form.lan !== none) {
    const from = form.pon !== none && form.link === none ? 'ONT' : 'router'
    if (form.lan === fttr) {
      list.push({ id: 'lan', name: 'FTTR', where: `between the ${from} and the room`, down: fttrSpeed(form.units, form), up: fttrSpeed(form.units, form, 'up') })
    } else {
      const both = lanSpeed(chosen('lan'), form)
      list.push({ id: 'lan', name: `${linkName(chosen('lan'))} LAN`, where: `between the ${from} and the computer`, down: both, up: both })
    }
  }
  return list
})
/** The profile is a limit of the fibre, on one or both directions. */
const profile = computed(() => ({
  down: form.pon === none || form.down === none ? undefined : profileSpeed(chosen('down'), form),
  up: form.pon === none || form.up === none ? undefined : profileSpeed(chosen('up'), form)
}))
const directions = { down: 'Download', up: 'Upload' } as const
const totals = computed(() =>
  (['down', 'up'] as const).map((direction) => {
    const limit = links.value.reduce((slow, link) => (link[direction].speed < slow[direction].speed ? link : slow))
    const sold = profile.value[direction]?.speed ?? Infinity
    return sold < limit[direction].speed ? { direction, speed: sold, name: 'profile' } : { direction, speed: limit[direction].speed, name: limit.name }
  })
)
/** Ends of the links to draw: without the interface of the ONT the computer is connected to the ONT, that is also a router. */
const path = computed(() => {
  const nodes = [form.pon !== none && 'operator', (form.pon !== none || form.link !== none) && 'ont', form.link !== none && 'router', form.lan !== none && (form.lan === fttr ? 'room' : 'computer')]
  const speed = (link: { id: string; down: Result; up: Result }, direction: 'down' | 'up') =>
    Math.min(link[direction].speed, (link.id === 'fibre' && profile.value[direction]?.speed) || Infinity)
  return {
    nodes: nodes.filter(Boolean) as ('operator' | 'ont' | 'router' | 'computer' | 'room')[],
    links: links.value.map((l) => [`↓ ${formatShort(speed(l, 'down'))}`, `↑ ${formatShort(speed(l, 'up'))}`])
  }
})
/** One bar when the two directions are equal. */
const bars = (link: { down: Result; up: Result }) =>
  link.down.mbps === link.up.mbps && link.down.speed === link.up.speed
    ? [{ id: 'both', name: 'Download and upload', ...link.down }]
    : [
        { id: 'down', name: 'Download', ...link.down },
        { id: 'up', name: 'Upload', ...link.up }
      ]
const percent = (share: number) => `${(share * 100).toFixed(1)}%`
</script>

<template>
  <div class="speed">
    <fieldset class="hg-choice">
      <legend>Fibre</legend>
      <label v-for="(name, id) in { none: 'None', ...pons }" :key="id" :class="{ active: form.pon === id }">
        <input v-model="form.pon" type="radio" name="pon" :value="id" />{{ name }}
      </label>
    </fieldset>
    <div v-if="form.pon !== none" class="options">
      <b>Profile</b>
      <span v-for="(name, id) in directions" :key="id">
        <label>
          {{ name }}
          <select v-model="form[id]">
            <option :value="none">No limit</option>
            <option v-for="mbps in profiles" :key="mbps" :value="mbps">{{ linkName(mbps) }}</option>
            <option :value="custom">Custom</option>
          </select>
        </label>
        <label v-if="form[id] === custom">
          <input v-model.number="form[`${id}Custom`]" type="number" min="1" max="100000" :aria-label="`${name} of the profile in Mbps`" /> Mbps
        </label>
      </span>
    </div>
    <fieldset class="hg-choice">
      <legend>From the ONT to the router, Ethernet or SFP</legend>
      <label v-for="mbps in [none, ...ethernetLinks, custom]" :key="mbps" :class="{ active: form.link === mbps }">
        <input v-model="form.link" type="radio" name="link" :value="mbps" />{{ mbps === none ? 'None' : mbps === custom ? 'Custom' : linkName(Number(mbps)) }}
      </label>
    </fieldset>
    <div v-if="form.link === custom" class="options">
      <label>Ethernet speed <input v-model.number="form.linkCustom" type="number" min="1" max="100000" /> Mbps</label>
    </div>
    <fieldset class="hg-choice">
      <legend>LAN, from the router to the computer</legend>
      <label v-for="mbps in [none, ...ethernetLinks, fttr, custom]" :key="mbps" :class="{ active: form.lan === mbps }">
        <input v-model="form.lan" type="radio" name="lan" :value="mbps" />{{ mbps === none ? 'None' : mbps === fttr ? 'FTTR 2.5 Gbps' : mbps === custom ? 'Custom' : linkName(Number(mbps)) }}
      </label>
    </fieldset>
    <div v-if="form.lan === fttr" class="options">
      <label>Units in the rooms <input v-model.number="form.units" type="number" min="1" max="32" /></label>
    </div>
    <div v-if="form.lan === custom" class="options">
      <label>LAN speed <input v-model.number="form.lanCustom" type="number" min="1" max="100000" /> Mbps</label>
    </div>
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
      <label v-if="isItu">ONTs on the line <input v-model.number="form.onts" type="number" min="1" max="128" /></label>
    </div>

    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <section v-else>
      <div class="totals" aria-live="polite">
        <p v-for="total in totals" :key="total.direction" class="hero">
          <span>{{ total.direction === 'down' ? '↓' : '↑' }} {{ directions[total.direction] }}</span>
          <strong>{{ formatMbps(total.speed) }}</strong>
          <span v-if="links.length > 1 || total.name === 'profile'">limit: {{ total.name }}</span>
        </p>
      </div>
      <PonPath v-if="links.length > 1" :nodes="path.nodes" :links="path.links" />

      <ul class="legend">
        <li v-for="(name, id) in groups" :key="id" :class="id"><i />{{ name }}</li>
      </ul>
      <article v-for="link in links" :key="link.id">
        <h3>{{ link.name }}<small>{{ link.where }}</small></h3>
        <template v-for="bar in bars(link)" :key="bar.id">
          <p class="figures">
            {{ bar.name }}: <strong>{{ bar.speed.toFixed(2) }} Mbps</strong> of {{ bar.mbps }} Mbps, overhead {{ percent(1 - bar.shares.data) }}
          </p>
          <div class="bar" role="img" :aria-label="Object.entries(groups).map(([id, name]) => `${name} ${percent(bar.shares[id as Group])}`).join(', ')">
            <span
              v-for="(name, id) in groups"
              v-show="bar.shares[id] > 0"
              :key="id"
              :class="id"
              :style="{ flexGrow: bar.shares[id] }"
              :title="`${name}: ${percent(bar.shares[id])}, ${formatMbps(bar.shares[id] * bar.mbps)}`"
            >
              <template v-if="id === 'data'">{{ percent(bar.shares.data) }}</template>
            </span>
          </div>
        </template>
        <p v-if="link.id === 'fibre' && (profile.down || profile.up)" class="figures">
          With the profile:
          <template v-if="profile.down">download <strong>{{ profile.down.speed.toFixed(2) }} Mbps</strong> of {{ profile.down.mbps }}</template>
          <template v-if="profile.down && profile.up">, </template>
          <template v-if="profile.up">upload <strong>{{ profile.up.speed.toFixed(2) }} Mbps</strong> of {{ profile.up.mbps }}</template>
        </p>
        <ol>
          <li v-for="p in link.down.parts" :key="p.id" :class="p.group" :title="p.text">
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

.options select {
  margin-left: 4px;
  padding: 4px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-alt);
  appearance: auto;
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
  margin: 0;
  text-align: center;
}

.totals {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 24px;
}

.hero strong {
  font-size: clamp(24px, 6vw, 40px);
  line-height: 1.3;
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
  margin: 8px 0 4px;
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
