<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import { computed } from 'vue'
import type { KernelSeriesInfo, SystemDevice, SystemStats } from '../../pages'
import { kernelSeries, sdks } from '../lib/kernel.js'

/** Statistics of the device software, from the `kernel`, `sdk` and `os` front matter keys. */
const { theme } = useData()
const stats = computed(() => theme.value.systemStats as SystemStats)
const devices = computed(() => stats.value.devices)
const types = computed(() => [...new Set(devices.value.map((d) => d.type))])

const seriesOf = (d: SystemDevice) => [...new Set(d.branches.map(kernelSeries))]
const infoBySeries = computed(() => new Map(stats.value.series.map((s) => [s.series, s])))
const familyTitle = computed(() => new Map(stats.value.chipsetFamilies.map((f) => [f.url, f.title])))

const year = (date?: string | null) => (date ? date.slice(0, 4) : '')
const formatDate = (date?: string | null) =>
  date ? new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : ''
const percent = (n: number, total: number) => (total ? Math.round((n / total) * 100) : 0)

const summary = computed(() => {
  const all = devices.value
  const documented = all.filter((d) => d.kernelSource === 'documented').length
  const inferred = all.filter((d) => d.kernelSource === 'sdk').length
  const linuxUnknown = all.filter((d) => d.os === 'linux' && !d.branches.length).length
  const other = all.filter((d) => d.os && d.os !== 'linux').length
  const known = documented + inferred
  const maintained = all.filter((d) => seriesOf(d).some((s) => infoBySeries.value.get(s)?.maintained)).length
  return { total: all.length, documented, inferred, known, linuxUnknown, other, unknown: all.length - known - linuxUnknown - other, maintained }
})

interface SeriesRow extends KernelSeriesInfo {
  documented: number
  inferred: number
  total: number
  byType: Record<string, number>
  devices: SystemDevice[]
}

const seriesRows = computed<SeriesRow[]>(() =>
  stats.value.series.map((info) => {
    const list = devices.value.filter((d) => seriesOf(d).includes(info.series))
    const byType: Record<string, number> = {}
    for (const d of list) byType[d.type] = (byType[d.type] ?? 0) + 1
    return {
      ...info,
      documented: list.filter((d) => d.kernelSource === 'documented').length,
      inferred: list.filter((d) => d.kernelSource === 'sdk').length,
      total: list.length,
      byType,
      devices: list
    }
  })
)
const maxSeries = computed(() => Math.max(1, ...seriesRows.value.map((r) => r.total)))

/** Chipset family x kernel series. Devices with a chip but no family page are grouped by chip. */
const chipRows = computed(() => {
  const rows = new Map<string, { title: string; url?: string; models: Set<string>; bySeries: Record<string, number>; unknown: number; total: number }>()
  for (const d of devices.value) {
    const seen = new Set<string>()
    for (const chip of d.chips) {
      const key = chip.family ?? `chip:${chip.model}`
      if (seen.has(key)) continue
      seen.add(key)
      const row = rows.get(key) ?? {
        title: chip.family ? familyTitle.value.get(chip.family) ?? chip.model : chip.model,
        url: chip.family,
        models: new Set<string>(),
        bySeries: {},
        unknown: 0,
        total: 0
      }
      row.models.add(chip.model)
      row.total++
      const series = seriesOf(d)
      if (!series.length) row.unknown++
      for (const s of series) row.bySeries[s] = (row.bySeries[s] ?? 0) + 1
      rows.set(key, row)
    }
  }
  return [...rows.values()]
    .filter((r) => Object.keys(r.bySeries).length)
    .sort((a, b) => b.total - a.total || a.title.localeCompare(b.title))
})
const chipSeries = computed(() => stats.value.series.filter((s) => chipRows.value.some((r) => r.bySeries[s.series])).map((s) => s.series))
const maxCell = computed(() => Math.max(1, ...chipRows.value.flatMap((r) => Object.values(r.bySeries))))

const sdkRows = computed(() => {
  const rows = new Map<string, { name: string; vendor: string; devices: number; documented: Set<string>; inferred?: string }>()
  for (const d of devices.value) {
    if (!d.sdk) continue
    const sdk = (sdks as Record<string, { vendor: string; kernel?: string }>)[d.sdk]
    const row = rows.get(d.sdk) ?? { name: d.sdk, vendor: sdk.vendor, devices: 0, documented: new Set<string>(), inferred: sdk.kernel }
    row.devices++
    if (d.kernelSource === 'documented') d.branches.forEach((b) => row.documented.add(b))
    rows.set(d.sdk, row)
  }
  return [...rows.values()].sort((a, b) => b.devices - a.devices || a.name.localeCompare(b.name))
})

const osLabel: Record<string, string> = { ecos: 'eCos', rtems: 'RTEMS', 'bare-metal': 'Bare metal (no OS)', linux: 'Linux' }

function kernelText(d: SystemDevice) {
  if (d.kernels.length) return d.kernels.join(', ')
  if (d.kernelSource === 'sdk') return `${d.branches.join(', ')} (from the SDK)`
  if (d.os && d.os !== 'linux') return osLabel[d.os]
  return d.os === 'linux' ? 'Linux, version not documented' : 'Not documented'
}

function statusOf(d: SystemDevice) {
  const infos = seriesOf(d).map((s) => infoBySeries.value.get(s)!).filter(Boolean)
  if (!infos.length) return undefined
  if (infos.some((i) => i.maintained)) return { label: 'Maintained', ok: true }
  const eol = infos.map((i) => i.eol!).sort().at(-1)
  return { label: `End of life ${year(eol)}`, ok: false }
}

function chipText(d: SystemDevice) {
  return d.chips.map((c) => c.model).join(', ')
}
</script>

<template>
  <div class="system-stats">
    <p class="as-of">
      Statistics of the {{ summary.total }} device pages, built on {{ formatDate(stats.date) }}: the end-of-life statuses
      refer to that date.
    </p>

    <div class="cards">
      <div class="card">
        <span class="value">{{ summary.known }}</span>
        <span class="label">with a known Linux kernel</span>
        <span class="detail">{{ summary.documented }} documented, {{ summary.inferred }} inferred from the SDK</span>
      </div>
      <div class="card">
        <span class="value">{{ summary.known - summary.maintained }}</span>
        <span class="label">on a kernel out of upstream support</span>
        <span class="detail">{{ percent(summary.known - summary.maintained, summary.known) }}% of the known kernels</span>
      </div>
      <div class="card">
        <span class="value">{{ summary.linuxUnknown }}</span>
        <span class="label">Linux, version not documented</span>
      </div>
      <div class="card">
        <span class="value">{{ summary.other }}</span>
        <span class="label">without Linux</span>
        <span class="detail">eCos, RTEMS or bare metal</span>
      </div>
      <div class="card">
        <span class="value">{{ summary.unknown }}</span>
        <span class="label">with no system documented</span>
      </div>
    </div>

    <h2 id="linux-kernel-versions" tabindex="-1">Linux kernel versions</h2>
    <p class="legend">
      <span class="swatch documented" /> documented in the device page
      <span class="swatch inferred" /> inferred from the SDK
    </p>
    <div class="table-wrap">
    <table class="series-table">
      <thead>
        <tr>
          <th>Linux</th>
          <th class="bar-col">Devices</th>
          <th v-for="t in types" :key="t" class="num">{{ t }}</th>
          <th>Released</th>
          <th>Upstream support</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="r in seriesRows" :key="r.series">
          <td class="series">{{ r.series }}</td>
          <td class="bar-col">
            <div class="bar">
              <span class="documented" :style="{ width: (r.documented / maxSeries) * 100 + '%' }" />
              <span class="inferred" :style="{ width: (r.inferred / maxSeries) * 100 + '%' }" />
              <span class="count">{{ r.total }}</span>
            </div>
          </td>
          <td v-for="t in types" :key="t" class="num">{{ r.byType[t] || '' }}</td>
          <td>{{ year(r.released) }}</td>
          <td>
            <span v-if="r.maintained" class="pill ok">Maintained</span>
            <span v-else class="pill eol">Ended {{ formatDate(r.eol) }}</span>
          </td>
        </tr>
      </tbody>
    </table>
    </div>

    <h2 id="chipsets-and-kernels" tabindex="-1">Chipsets and kernels</h2>
    <p>Devices by chipset family and Linux series. A device with more than one chip counts once per family.</p>
    <div class="table-wrap">
      <table class="matrix">
        <thead>
          <tr>
            <th>Chipset</th>
            <th v-for="s in chipSeries" :key="s" class="num">{{ s }}</th>
            <th class="num" title="Devices of the family without a known kernel">?</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in chipRows" :key="r.title">
            <td>
              <a v-if="r.url" :href="withBase(r.url)">{{ r.title }}</a>
              <template v-else>{{ r.title }}</template>
              <span class="models" :title="[...r.models].join(', ')">
                {{ r.models.size === 1 ? [...r.models][0] : `${r.models.size} models` }}
              </span>
            </td>
            <td
              v-for="s in chipSeries"
              :key="s"
              class="num cell"
              :class="{ empty: !r.bySeries[s], eol: r.bySeries[s] && !infoBySeries.get(s)?.maintained }"
              :style="r.bySeries[s] ? { '--heat': 0.25 + 0.75 * (r.bySeries[s] / maxCell) } : {}"
            >
              {{ r.bySeries[s] || '' }}
            </td>
            <td class="num unknown">{{ r.unknown || '' }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h2 id="sdks" tabindex="-1">SDKs</h2>
    <table>
      <thead>
        <tr>
          <th>SDK</th>
          <th>Vendor</th>
          <th class="num">Devices</th>
          <th>Documented kernels</th>
          <th>Kernel of the SDK</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="r in sdkRows" :key="r.name">
          <td>{{ r.name }}</td>
          <td>{{ r.vendor }}</td>
          <td class="num">{{ r.devices }}</td>
          <td>{{ [...r.documented].sort().join(', ') }}</td>
          <td>{{ r.inferred ?? '' }}</td>
        </tr>
      </tbody>
    </table>

    <h2 id="all-devices" tabindex="-1">All devices</h2>
    <details>
      <summary>Show the {{ summary.total }} devices</summary>
      <table>
        <thead>
          <tr>
            <th>Device</th>
            <th>Type</th>
            <th>Chip</th>
            <th>SDK</th>
            <th>Kernel</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="d in devices" :key="d.url">
            <td><a :href="withBase(d.url)">{{ d.title }}</a></td>
            <td>{{ d.type }}</td>
            <td>{{ chipText(d) }}</td>
            <td>{{ d.sdk ?? '' }}</td>
            <td :class="{ inferred: d.kernelSource === 'sdk' }">{{ kernelText(d) }}</td>
            <td>
              <span v-if="statusOf(d)" class="pill" :class="statusOf(d)!.ok ? 'ok' : 'eol'">{{ statusOf(d)!.label }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </details>
  </div>
</template>

<style scoped>
.as-of {
  color: var(--vp-c-text-2);
  font-size: 14px;
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
  margin: 16px 0 8px;
}

.card {
  display: flex;
  flex-direction: column;
  padding: 12px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}

.card .value {
  font-size: 28px;
  font-weight: 700;
  line-height: 1.2;
}

.card .label {
  font-size: 13px;
  line-height: 1.4;
}

.card .detail {
  margin-top: 4px;
  font-size: 12px;
  color: var(--vp-c-text-2);
}

.legend {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.swatch {
  display: inline-block;
  width: 14px;
  height: 10px;
  margin-left: 8px;
  border-radius: 2px;
}

.documented {
  background: var(--vp-c-brand-1);
}

.inferred {
  background: repeating-linear-gradient(45deg, var(--vp-c-brand-1) 0 3px, transparent 3px 6px);
  border: 1px solid var(--vp-c-brand-1);
}

.table-wrap {
  overflow-x: auto;
}

.table-wrap table {
  display: table;
  width: 100%;
  margin: 0;
}

.num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.series {
  font-weight: 600;
  white-space: nowrap;
}

.bar-col {
  width: 30%;
  min-width: 120px;
}

.series-table th,
.series-table td,
.matrix th,
.matrix td {
  padding: 6px 10px;
}

.bar {
  position: relative;
  display: flex;
  align-items: center;
  height: 18px;
}

.bar > span:not(.count) {
  height: 100%;
}

.bar .documented {
  border-radius: 2px 0 0 2px;
}

.bar .count {
  margin-left: 6px;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

.pill {
  display: inline-block;
  padding: 0 8px;
  border-radius: 10px;
  font-size: 12px;
  line-height: 20px;
  white-space: nowrap;
}

.pill.ok {
  background: var(--vp-c-green-soft);
  color: var(--vp-c-green-1);
}

.pill.eol {
  background: var(--vp-c-red-soft);
  color: var(--vp-c-red-1);
}

.matrix td.cell:not(.empty) {
  background: color-mix(in srgb, var(--vp-c-brand-1) calc(var(--heat) * 100%), transparent);
  color: var(--vp-c-text-1);
  font-weight: 600;
}

.matrix td.unknown {
  color: var(--vp-c-text-3);
}

.models {
  display: block;
  font-size: 12px;
  color: var(--vp-c-text-2);
  white-space: nowrap;
}

td.inferred {
  background: none;
  border: none;
  font-style: italic;
  color: var(--vp-c-text-2);
}

details summary {
  cursor: pointer;
  margin-bottom: 8px;
}
</style>
