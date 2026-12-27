<script setup lang="ts">
import { classes } from '../lib/opticalBudget.js'

/** Table of the classes with their power. The others, only with the loss, are in a second table. */
type Range = [number, number]
interface OpticalClass { loss: Range; oltTx?: Range; ontRx: Range; ontTx: Range; oltRx: Range }
const props = defineProps<{ kind: 'power' | 'loss' }>()
const rows = Object.entries(classes as unknown as Record<string, Record<string, OpticalClass>>).flatMap(([pon, list]) =>
  Object.entries(list).filter(([, c]) => (props.kind === 'power') === !!c.oltTx).map(([name, c]) => ({ pon, name, ...c }))
)
const sign = (n: number) => (n > 0 ? `+${n}` : String(n))
const range = ([a, b]: Range) => `${sign(a)} to ${sign(b)}`
</script>

<template>
  <table class="optical-classes">
    <thead v-if="kind === 'power'">
      <tr><th rowspan="2">PON</th><th rowspan="2">Class</th><th rowspan="2">Loss, dB</th><th colspan="2">Download, dBm</th><th colspan="2">Upload, dBm</th></tr>
      <tr><th>The OLT sends</th><th>The ONT receives</th><th>The ONT sends</th><th>The OLT receives</th></tr>
    </thead>
    <thead v-else><tr><th>PON</th><th>Class</th><th>Loss, dB</th></tr></thead>
    <tbody>
      <tr v-for="r in rows" :key="r.pon + r.name">
        <td>{{ r.pon }}</td><td><b>{{ r.name }}</b></td><td>{{ r.loss[0] }} to {{ r.loss[1] }}</td>
        <template v-if="kind === 'power'"><td>{{ range(r.oltTx!) }}</td><td class="ont">{{ range(r.ontRx) }}</td><td class="ont">{{ range(r.ontTx) }}</td><td>{{ range(r.oltRx) }}</td></template>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.optical-classes { font-variant-numeric: tabular-nums; }
.optical-classes td { white-space: nowrap; }
.ont { background: var(--vp-c-brand-soft); font-weight: 600; }
</style>
