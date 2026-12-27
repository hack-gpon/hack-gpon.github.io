<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { bands, bandWidths, fitLink, fromQuery, isValid, linkRate, mcsTable, mloRate, modulationName, modulations, standards, subcarriers, widths } from '../lib/wifiSpeed.js'

/** Link speed of the Wi-Fi as a multiplication, with a drawing for each part. */
type Std = 4 | 5 | 6 | 7
interface Link { std: Std; band: string; width: number; streams: number; mcs: number }
interface Setup { link: Link; extra: { band: string; width: number; on: boolean }[]; together: boolean }

const wifi7: Link = { std: 7, band: '5', width: 160, streams: 2, mcs: 13 }
const wifi6: Link = { std: 6, band: '5', width: 160, streams: 2, mcs: 11 }
const extras = () => bands.map((band) => ({ band, width: bandWidths(7, band).at(-1)!, on: false }))
const now = reactive<Setup>({ link: { ...wifi7 }, extra: extras(), together: true })
const before = ref<Setup>({ link: { ...wifi6 }, extra: extras(), together: true })
const touched = ref(false)

const s = computed(() => standards[now.link.std])
const m = computed(() => mcsTable[now.link.mcs])
const change = (part: Partial<Link>) => {
  touched.value = true
  Object.assign(now.link, fitLink({ ...now.link, ...part }))
}
/** A new standard or band keeps the best modulation and channel when the old one had them. */
function setStandard(std: Std) {
  const top = now.link.mcs === s.value.mcs - 1
  change({ std, mcs: top ? standards[std].mcs - 1 : now.link.mcs })
}
function setBand(band: string) {
  const widest = now.link.width === bandWidths(now.link.std, now.link.band).at(-1)
  change({ band, width: widest ? 320 : now.link.width })
}
const setModulation = (bits: number) => change({ mcs: mcsTable.findLastIndex((x, i) => x.bits === bits && i < s.value.mcs) })
function setMcs(event: Event) {
  const input = event.target as HTMLInputElement
  let mcs = +input.value
  // 802.11ac leaves out some steps: jump over them in the direction of the slider
  if (!isValid({ ...now.link, mcs }) && mcs > now.link.mcs && mcs < s.value.mcs - 1) mcs++
  change({ mcs })
  input.value = String(now.link.mcs)
}
const linksOf = (x: Setup): Link[] => [x.link, ...(x.link.std === 7 ? x.extra.filter((e) => e.on && e.band !== x.link.band).map((e) => ({ ...x.link, band: e.band, width: e.width })) : [])]
const links = computed(() => linksOf(now))
const others = computed(() => now.extra.filter((e) => e.band !== now.link.band))
const total = computed(() => mloRate(links.value, now.together))
const totalBefore = computed(() => mloRate(linksOf(before.value), before.value.together))

const format = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u202f')
const factors = (l: Link) => {
  const x = mcsTable[l.mcs]
  return [
    { name: 'subcarriers', part: 'channel', value: String(subcarriers(l)) },
    { name: 'modulation', part: 'modulation', value: `${x.bits} ${x.bits === 1 ? 'bit' : 'bits'}` },
    { name: 'encoding', part: 'encoding', value: `${x.useful}/${x.total}` },
    { name: 'streams', part: 'mimo', value: String(l.streams) },
    { name: 'time of a symbol', part: 'symbol', value: `${standards[l.std].symbol} µs` }
  ]
}
const parts = computed(() => {
  const old = factors(before.value.link)
  return factors(now.link).map((f, i) => ({ ...f, old: old[i].value, changed: old[i].value !== f.value }))
})
const mloText = (x: Setup) => {
  const l = linksOf(x)
  return l.length > 1 ? ` + MLO ${l.slice(1).map((e) => `${e.band} GHz ${e.width} MHz`).join(' + ')}${x.together ? '' : ', in turn'}` : ''
}
const describe = (x: Setup) => `${standards[x.link.std].name}, ${x.link.band} GHz, ${x.link.width} MHz, ${x.link.streams}x${x.link.streams}, ${modulationName(mcsTable[x.link.mcs].bits)} ${mcsTable[x.link.mcs].useful}/${mcsTable[x.link.mcs].total}${mloText(x)}`
const compared = computed(() => {
  const max = Math.max(total.value, totalBefore.value)
  return [
    { id: 'now', label: 'Now', text: describe(now), rate: total.value, share: total.value / max },
    { id: 'before', label: 'Before', text: describe(before.value), rate: totalBefore.value, share: totalBefore.value / max }
  ]
})
const reason = computed(() => {
  const list = parts.value.filter((p) => p.changed).map((p) => `${p.name} from ${p.old} to ${p.value}`)
  if (mloText(now) !== mloText(before.value)) list.push(mloText(now) ? 'the links of the MLO' : 'no MLO')
  if (!list.length) return 'The speed is the same: change something above.'
  const ratio = total.value / totalBefore.value
  const percent = Math.round((ratio - 1) * 100)
  const effect = percent === 0 ? 'The speed is the same' : percent >= 100 ? `The speed is ${ratio.toFixed(1)} times the one before` : `The speed is ${Math.abs(percent)}% ${percent > 0 ? 'higher' : 'lower'}`
  return `What changes: ${list.join(', ')}. ${effect}.`
})
const copy = (x: Setup): Setup => JSON.parse(JSON.stringify(x))
function example() {
  Object.assign(now, { link: { ...wifi7 }, extra: extras(), together: true })
  before.value = { link: { ...wifi6 }, extra: extras(), together: true }
}

/** Dots of a constellation, as one path. */
function dots(cx: number, cy: number, size: number, cols: number, rows: number) {
  const step = size / Math.max(cols, rows)
  const r = Math.min(6, step * 0.24)
  let d = ''
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++)
      d += `M${(cx + (i - (cols - 1) / 2) * step - r).toFixed(2)} ${(cy + (j - (rows - 1) / 2) * step).toFixed(2)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`
  return d
}
const constellation = computed(() => {
  const { bits } = m.value
  const side = bits === 1 ? 2 : 2 ** (bits / 2)
  const lens = side >= 8
  const x = lens ? 80 : 170
  return { x, lens, full: side > 32 ? '' : dots(x, 66, 120, side, bits === 1 ? 1 : side), corner: lens ? dots(260, 66, 116, side / 8, side / 8) : '' }
})
const waves = computed(() => Array.from({ length: now.link.streams }, (_, i) => 72 + (i - (now.link.streams - 1) / 2) * (now.link.streams > 4 ? 16 : 28)))

const columns = computed(() => bandWidths(now.link.std, now.link.band))
const grid = computed(() => {
  const top = linkRate({ ...now.link, width: columns.value.at(-1)!, mcs: s.value.mcs - 1 })
  return Array.from({ length: s.value.mcs }, (_, i) => s.value.mcs - 1 - i).map((mcs) => ({
    mcs,
    name: `${modulationName(mcsTable[mcs].bits)} ${mcsTable[mcs].useful}/${mcsTable[mcs].total}`,
    cells: columns.value.map((width) => {
      const link = { ...now.link, width, mcs }
      const rate = isValid(link) ? linkRate(link) : 0
      return { width, rate, tint: `${Math.round(6 + 40 * Math.sqrt(rate / top))}%` }
    })
  }))
})

// a speed of the statistics page opens here with its values
onMounted(() => {
  const link = fromQuery(location.search) as Link | undefined
  if (link) Object.assign(now.link, link)
})
watch(() => now.link.std, (std) => { if (std !== 7) now.extra.forEach((e) => (e.on = false)) })
</script>

<template>
  <div class="wifi-speed">
    <div class="top">
      <div class="seg" role="group" aria-label="Standard">
        <button v-for="(x, std) in standards" :key="std" type="button" :aria-pressed="now.link.std === +std" @click="setStandard(+std as Std)">{{ x.name }}</button>
      </div>
      <div class="seg" role="group" aria-label="Band">
        <button v-for="b in bands" :key="b" type="button" :aria-pressed="now.link.band === b" :disabled="!s.bands[b]" @click="setBand(b)"><i class="dot" :data-band="b" />{{ b }} GHz</button>
      </div>
    </div>
    <p class="note">{{ s.name }} ({{ s.code }}) at {{ now.link.band }} GHz: channels up to <b>{{ columns.at(-1) }} MHz</b>, up to <b>{{ s.streams }} streams</b> and <b>{{ modulationName(mcsTable[s.mcs - 1].bits) }}</b>.</p>

    <div class="cards">
      <section class="card part channel" aria-label="Channel">
        <div class="head"><span>Channel</span><b>{{ subcarriers(now.link) }} subcarriers</b></div>
        <svg viewBox="0 0 340 150" role="img" :aria-label="`${now.link.width} MHz used, ${columns.at(-1)} MHz allowed`">
          <rect v-for="i in 16" :key="i" :x="i * 20 - 10" :y="i <= now.link.width / 20 ? 24 : 90" width="18" :height="i <= now.link.width / 20 ? 80 : 14" rx="3" :class="i <= now.link.width / 20 ? 'on' : i <= columns.at(-1)! / 20 ? 'free' : 'out'" />
          <text x="170" y="130" text-anchor="middle">{{ now.link.width }} MHz of the {{ columns.at(-1) }} allowed at {{ now.link.band }} GHz</text>
        </svg>
        <div class="seg" role="group" aria-label="Channel width">
          <button v-for="w in widths" :key="w" type="button" :aria-pressed="now.link.width === w" :disabled="!columns.includes(w)" @click="change({ width: w })">{{ w }}</button>
          <span class="unit">MHz</span>
        </div>
        <p>A wider channel carries more at the same time, but leaves less room to the other networks.</p>
      </section>

      <section class="card part mimo" aria-label="MIMO">
        <div class="head"><span>MIMO</span><b>× {{ now.link.streams }}</b></div>
        <svg viewBox="0 0 340 150" role="img" :aria-label="`${now.link.streams} streams`">
          <template v-for="y in waves" :key="y">
            <path :d="`M62 ${y}q18 -14 36 0t36 0t36 0t36 0t36 0t36 0`" class="wave" />
            <circle cx="54" :cy="y" r="5" class="antenna" /><circle cx="286" :cy="y" r="5" class="antenna" />
          </template>
          <text x="4" y="146">Router</text><text x="336" y="146" text-anchor="end">Device</text>
        </svg>
        <div class="seg" role="group" aria-label="Streams">
          <button v-for="n in [1, 2, 3, 4, 8]" :key="n" type="button" :aria-pressed="now.link.streams === n" :disabled="n > s.streams" @click="change({ streams: n })">{{ n }}x{{ n }}</button>
        </div>
        <p>Each stream sends other data on the same channel. The smaller side counts: a 4x4 router with a 2x2 phone uses 2.</p>
      </section>

      <section class="card part modulation" aria-label="Modulation">
        <div class="head"><span>Modulation</span><b>{{ m.bits }} {{ m.bits === 1 ? 'bit' : 'bits' }}</b></div>
        <svg viewBox="0 0 340 150" role="img" :aria-label="`${modulationName(m.bits)}, ${2 ** m.bits} points`">
          <rect :x="constellation.x - 62" y="4" width="124" height="124" rx="4" class="frame" />
          <path v-if="constellation.full" :d="constellation.full" class="on" />
          <rect v-else :x="constellation.x - 60" y="6" width="120" height="120" class="on dense" />
          <template v-if="constellation.lens">
            <rect x="125" y="6" width="15" height="15" class="lens" />
            <path d="M140 6L198 4M140 21L198 128" class="ray" />
            <rect x="198" y="4" width="124" height="124" rx="4" class="frame lens-frame" />
            <path :d="constellation.corner" class="on" />
            <text x="260" y="146" text-anchor="middle">the same corner, larger</text>
          </template>
          <text :x="constellation.x" y="146" text-anchor="middle">{{ 2 ** m.bits }} points</text>
        </svg>
        <div class="seg small" role="group" aria-label="Modulation">
          <button v-for="x in modulations" :key="x.bits" type="button" :aria-pressed="m.bits === x.bits" :disabled="x.since > now.link.std" :title="x.since > 4 ? `From Wi-Fi ${x.since}` : undefined" @click="setModulation(x.bits)">{{ x.name }}</button>
        </div>
        <p>Each signal is one of these points. More points carry more bits, but they are closer and the noise mixes them up.</p>
      </section>

      <section class="card part encoding" aria-label="Encoding">
        <div class="head"><span>Encoding</span><b>{{ m.useful }}/{{ m.total }}</b></div>
        <svg viewBox="0 0 340 150" role="img" :aria-label="`${m.useful} useful bits of ${m.total}`">
          <rect v-for="i in m.total" :key="i" :x="20 + ((i - 1) * 300) / m.total" y="40" :width="300 / m.total - 4" height="50" rx="5" :class="i <= m.useful ? 'on' : 'repair'" />
          <text x="170" y="118" text-anchor="middle">{{ m.useful }} useful, {{ m.total - m.useful }} to repair the errors</text>
        </svg>
        <p>Some bits only repair the errors. With a good signal fewer are needed. It changes together with the modulation: each step is an MCS.</p>
      </section>
    </div>

    <label class="card distance">
      <span class="head"><span>Distance from the router</span><b>MCS {{ now.link.mcs }} of {{ s.mcs - 1 }}</b></span>
      <input type="range" min="0" :max="s.mcs - 1" :value="now.link.mcs" :aria-valuetext="`${modulationName(m.bits)} ${m.useful}/${m.total}`" @input="setMcs" />
      <span class="ends"><span>Far: few points, more repair</span><span>Near: many points, less repair</span></span>
    </label>

    <section class="card mlo" :class="{ off: now.link.std !== 7 }" aria-label="MLO">
      <div class="head"><span>MLO: more bands together</span><b v-if="links.length > 1">{{ links.length }} links</b></div>
      <p v-if="now.link.std !== 7">Only from Wi-Fi 7. Before, a device uses one band at a time.</p>
      <template v-else>
        <div v-for="e in others" :key="e.band" class="link">
          <label><input v-model="e.on" type="checkbox" /> <i class="dot" :data-band="e.band" />{{ e.band }} GHz</label>
          <div class="seg small" role="group" :aria-label="`Channel width at ${e.band} GHz`">
            <button v-for="w in bandWidths(7, e.band)" :key="w" type="button" :aria-pressed="e.width === w" :disabled="!e.on" @click="e.width = w">{{ w }}</button>
            <span class="unit">MHz</span>
          </div>
          <span class="add">{{ e.on ? `${now.together ? '+ ' : ''}${format(linkRate({ ...now.link, band: e.band, width: e.width }))} Mbps` : '' }}</span>
        </div>
        <div v-if="links.length > 1" class="seg small" role="group" aria-label="Use of the links">
          <button type="button" :aria-pressed="now.together" @click="now.together = true">All at the same time (STR)</button>
          <button type="button" :aria-pressed="!now.together" @click="now.together = false">One at a time (eMLSR)</button>
        </div>
        <p>The speeds are added only if the device can use the bands at the same time. If it uses them in turn, the speed is the one of the fastest band, but it can choose the free one.</p>
      </template>
    </section>

    <div class="formula">
      <template v-for="(p, i) in parts" :key="p.name">
        <span v-if="i" class="sign">{{ i === 4 ? '÷' : '×' }}</span>
        <div :class="[p.part, { changed: p.changed }]">{{ p.value }}<small>{{ p.name }}</small></div>
      </template>
    </div>
    <p v-if="links.length > 1" class="sum">{{ links.map((l) => `${l.band} GHz: ${format(linkRate(l))}`).join(now.together ? ' + ' : ' or ') }}</p>
    <p class="result" aria-live="polite">{{ format(total) }} <small>Mbps</small></p>

    <div class="compare">
      <div v-for="c in compared" :key="c.id" class="bar">
        <span><b>{{ c.label }}</b>: {{ c.text }}</span>
        <span class="track"><i :class="c.id" :style="{ width: `calc((100% - 96px) * ${c.share})` }" />{{ format(c.rate) }} Mbps</span>
      </div>
      <p class="why">{{ reason }}</p>
      <button type="button" class="btn" @click="before = copy(now)">Compare from here</button>
      <button type="button" class="btn" @click="example">Iliadbox: Wi-Fi 6 and Wi-Fi 7</button>
    </div>

    <p class="note">All the speeds of {{ s.name }} at {{ now.link.band }} GHz with {{ now.link.streams }}x{{ now.link.streams }}, in Mbps. Go up when you come near the router, go right with a wider channel. Click on a speed to see it above.</p>
    <div class="grid">
      <table>
        <thead><tr><th scope="col">Modulation</th><th v-for="w in columns" :key="w" scope="col" class="channel"><span>{{ w }} MHz</span></th></tr></thead>
        <tbody>
          <tr v-for="row in grid" :key="row.mcs">
            <th scope="row" class="modulation"><span>{{ row.name }}</span></th>
            <td v-for="c in row.cells" :key="c.width">
              <button v-if="c.rate" type="button" :aria-pressed="c.width === now.link.width && row.mcs === now.link.mcs" :style="{ '--tint': c.tint }" @click="change({ width: c.width, mcs: row.mcs })">{{ format(c.rate) }}</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.wifi-speed { margin: 20px 0 32px; font-size: 14px; }
.wifi-speed p { margin: 0; line-height: 1.5; }
/* one colour for each part of the multiplication: drawing, buttons, formula and headers of the table */
.wifi-speed { --blue: #257de0; --orange: #f47230; --aqua: #00b894; --yellow: #f2a600; }
.dark .wifi-speed { --blue: #338ced; --orange: #e76624; --aqua: #00a888; --yellow: #d28e05; }
.channel { --part: var(--blue); }
.mimo { --part: var(--orange); }
.modulation { --part: var(--aqua); }
.encoding { --part: var(--yellow); }
.symbol { --part: var(--vp-c-text-3); }
.dot { display: inline-block; width: 8px; height: 8px; margin-right: 6px; border-radius: 50%; background: var(--vp-c-yellow-1); }
.dot[data-band='5'] { background: var(--vp-c-green-1); }
.dot[data-band='6'] { background: var(--vp-c-indigo-1); }
.top [aria-pressed='true'] .dot { box-shadow: 0 0 0 2px var(--vp-c-bg); }
.top { display: flex; flex-wrap: wrap; gap: 10px 20px; }
.wifi-speed .note { margin: 12px 0; font-size: 13px; color: var(--vp-c-text-2); }
.seg { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; }
.seg button { padding: 4px 11px; border: 1px solid var(--vp-c-divider); border-radius: 7px; background: var(--vp-c-bg); font-size: 13px; }
.seg.small button { padding: 2px 8px; font-size: 12px; }
.seg button[aria-pressed='true'] { border-color: var(--vp-c-brand-1); background: var(--vp-c-brand-1); color: var(--vp-c-bg); font-weight: 600; }
.seg button:disabled { opacity: 0.4; cursor: not-allowed; }
.unit { font-size: 12px; color: var(--vp-c-text-2); }
.wifi-speed :is(button, input):focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.card { display: flex; flex-direction: column; gap: 8px; min-width: 0; padding: 14px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.card p { font-size: 13px; color: var(--vp-c-text-2); }
.card svg { width: 100%; height: 150px; }
.part { border-color: color-mix(in srgb, var(--part) 45%, var(--vp-c-bg)); border-top: 4px solid var(--part); background: color-mix(in srgb, var(--part) 9%, var(--vp-c-bg)); }
.part .seg button[aria-pressed='true'] { border-color: var(--part); box-shadow: inset 0 0 0 1px var(--part); background: color-mix(in srgb, var(--part) 28%, var(--vp-c-bg)); color: var(--vp-c-text-1); }
.head { display: flex; justify-content: space-between; gap: 8px; font-weight: 600; }
.head b { color: var(--vp-c-brand-1); }
.part .head b { padding: 0 9px; border-radius: 10px; background: color-mix(in srgb, var(--part) 28%, var(--vp-c-bg)); color: var(--vp-c-text-1); }
svg text { font-size: 12px; fill: var(--vp-c-text-2); }
.on { fill: var(--part); }
.dense { opacity: 0.45; }
.free { fill: var(--vp-c-text-3); }
.out { fill: none; stroke: var(--vp-c-divider); stroke-dasharray: 3 2; }
.wave { fill: none; stroke: var(--part); stroke-width: 3; }
.antenna { fill: var(--vp-c-text-1); }
.frame { fill: var(--vp-c-bg); stroke: var(--vp-c-divider); }
.lens, .lens-frame { stroke: var(--vp-c-text-1); stroke-width: 2; }
.lens { fill: none; }
.ray { fill: none; stroke: var(--vp-c-text-2); stroke-dasharray: 3 3; }
.repair { fill: none; stroke: var(--part); stroke-width: 2; stroke-dasharray: 5 4; }
.distance, .mlo { margin-top: 12px; }
.distance input { width: 100%; accent-color: var(--vp-c-brand-1); }
.ends { display: flex; justify-content: space-between; gap: 12px; font-size: 12px; color: var(--vp-c-text-2); }
.link { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; }
.link label { min-width: 80px; cursor: pointer; }
.link input { accent-color: var(--vp-c-brand-1); }
.add { margin-left: auto; font-weight: 600; font-variant-numeric: tabular-nums; }
.formula { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 20px; }
.formula div { padding: 5px 11px; border: 1px solid color-mix(in srgb, var(--part) 45%, var(--vp-c-bg)); background: color-mix(in srgb, var(--part) 18%, var(--vp-c-bg)); border-radius: 9px; font-weight: 600; text-align: center; }
.formula .changed { border-color: var(--part); box-shadow: 0 0 0 2px var(--part); }
.formula small { display: block; font-size: 11px; font-weight: 400; color: var(--vp-c-text-2); }
.sign { align-self: center; font-size: 17px; color: var(--vp-c-text-2); }
.wifi-speed .sum { margin-top: 10px; text-align: center; color: var(--vp-c-text-2); }
.wifi-speed .result { margin: 8px 0 20px; font-size: 42px; font-weight: 700; line-height: 1.2; text-align: center; color: var(--vp-c-brand-1); }
.result small { font-size: 18px; }
.bar { display: grid; grid-template-columns: 230px minmax(0, 1fr); align-items: center; gap: 2px 12px; margin: 8px 0; font-size: 13px; line-height: 1.4; }
.track { display: flex; align-items: center; gap: 8px; white-space: nowrap; }
.track i { height: 20px; min-width: 2px; border-radius: 0 4px 4px 0; transition: width 0.3s; }
.track .now { background: var(--vp-c-brand-1); }
.track .before { background: var(--vp-c-text-3); }
.wifi-speed .why { margin: 12px 0; padding: 9px 14px; border-left: 3px solid var(--vp-c-brand-1); border-radius: 0 8px 8px 0; background: var(--vp-c-bg-soft); }
.compare .btn { margin: 0 6px 6px 0; }
.compare { margin-bottom: 28px; }
.grid { overflow-x: auto; }
.grid table { display: table; width: 100%; margin: 0; border-collapse: separate; border-spacing: 2px; font-size: 13px; }
.grid :is(tr, th, td) { border: 0; background: none; }
.grid th { padding: 3px 6px; font-weight: 500; text-align: left; white-space: nowrap; color: var(--vp-c-text-2); }
.grid th span { display: block; padding-left: 7px; border-left: 3px solid var(--part); }
.grid td { padding: 0; }
.grid button { width: 100%; min-width: 64px; padding: 5px; border-radius: 5px; background: color-mix(in srgb, var(--vp-c-brand-1) var(--tint), var(--vp-c-bg)); font-variant-numeric: tabular-nums; color: var(--vp-c-text-1); }
.grid button[aria-pressed='true'] { box-shadow: inset 0 0 0 2px var(--vp-c-text-1); font-weight: 700; }
@media (max-width: 640px) {
  .cards, .bar { grid-template-columns: minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) {
  .track i { transition: none; }
}
</style>
