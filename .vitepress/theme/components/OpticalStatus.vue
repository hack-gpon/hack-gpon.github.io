<script setup lang="ts">
import { computed, reactive } from 'vue'
import { classes, receiveState } from '../lib/opticalBudget.js'

/** Tells if the power read on an ONT is good for its class. */
type Range = [number, number]
interface OpticalClass { loss: Range; oltTx: Range; ontRx: Range; ontTx: Range }
const all = Object.entries(classes as unknown as Record<string, Record<string, OpticalClass>>).flatMap(([pon, list]) =>
  Object.entries(list).filter(([, c]) => c.oltTx).map(([name, c]) => ({ id: `${pon}, ${name}`, ...c }))
)
const form = reactive({ optics: 'GPON, B+', rx: -20 as number | '', tx: '' as number | '' })
const optics = computed(() => all.find((c) => c.id === form.optics)!)
const isPower = (n: unknown): n is number => typeof n === 'number' && n >= -60 && n <= 20
const state = computed(() => (isPower(form.rx) ? receiveState(form.rx, optics.value.ontRx) : undefined))

const names = { good: 'Good', high: 'High', edge: 'Weak', weak: 'Too weak', strong: 'Too strong' }
const advice = {
  good: 'The ONT is far from its limits.',
  high: 'It works, but it is very near the maximum: an attenuator of 5 dB makes it safe.',
  edge: 'It can work, but with less than 3 dB before the limit: clean the connectors and look for tight bends.',
  weak: 'Below the limit of the class: errors, or no link at all. Clean the connectors, look for tight bends, then call the ISP.',
  strong: 'Over the limit of the class: the receiver can be damaged. Disconnect the fibre and add an attenuator.'
}
const lost = computed(() => (isPower(form.rx) ? optics.value.oltTx.map((p) => (p - (form.rx as number)).toFixed(1)) : undefined))
const sent = computed(() => {
  if (!isPower(form.tx)) return ''
  const [min, max] = optics.value.ontTx
  if (form.tx < min) return `The ONT sends less than the ${min} dBm of the class. If it is not registered this can be normal: in upload the laser is on only when the OLT asks.`
  if (form.tx > max) return `The ONT sends more than the ${max} dBm of the class: do not change the calibration, check that you chose the right class.`
  return 'The power that the ONT sends is right for the class.'
})

const from = -40
const x = (dbm: number) => `${Math.max(0, Math.min(100, ((dbm - from) / -from) * 100))}%`
const zones = computed(() => {
  const [low, high] = optics.value.ontRx
  return [
    { id: 'weak', a: from, b: low },
    { id: 'edge', a: low, b: low + 3 },
    { id: 'good', a: low + 3, b: high - 1 },
    { id: 'high', a: high - 1, b: high },
    { id: 'strong', a: high, b: 0 }
  ]
})
</script>

<template>
  <div class="optical-status">
    <div class="fields">
      <label>Class of the ONT
        <select v-model="form.optics" class="form-control"><option v-for="c in all" :key="c.id">{{ c.id }}</option></select>
      </label>
      <label>Received power (Rx), dBm <input v-model="form.rx" class="form-control" type="number" min="-60" max="20" step="0.1" /></label>
      <label>Sent power (Tx), dBm <input v-model="form.tx" class="form-control" type="number" min="-60" max="20" step="0.1" placeholder="optional" /></label>
    </div>
    <div class="meter" aria-hidden="true">
      <div class="zones"><i v-for="z in zones" :key="z.id" :class="z.id" :style="{ left: x(z.a), width: `calc(${x(z.b)} - ${x(z.a)})` }" /></div>
      <b v-if="state" class="needle" :style="{ left: x(form.rx as number) }" />
      <span v-for="t in [-40, -30, -20, -10, 0]" :key="t" :style="{ left: x(t) }">{{ t }}</span>
    </div>
    <p v-if="!state" class="result weak">Write a received power from -60 to 20 dBm.</p>
    <p v-else :class="['result', state]" aria-live="polite"><b>{{ names[state] }}.</b> {{ advice[state] }} The line loses from {{ lost![0] }} to {{ lost![1] }} dB: it depends on the power of the OLT.</p>
    <p v-if="sent" class="result">{{ sent }}</p>
  </div>
</template>

<style scoped>
.optical-status { margin: 16px 0 24px; padding: 16px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); font-size: 14px; }
.fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; }
.fields label { font-size: 13px; color: var(--vp-c-text-2); }
.fields .form-control { width: 100%; margin-top: 2px; }
.meter { position: relative; height: 52px; margin: 22px 10px 0; }
.zones { position: relative; height: 22px; border-radius: 6px; overflow: hidden; }
.zones i { position: absolute; top: 0; bottom: 0; background: var(--zone); }
.meter span { position: absolute; top: 28px; transform: translateX(-50%); font-size: 12px; color: var(--vp-c-text-2); }
.needle { position: absolute; top: -7px; width: 4px; height: 36px; margin-left: -2px; border-radius: 2px; background: var(--vp-c-text-1); box-shadow: 0 0 0 2px var(--vp-c-bg); transition: left 0.2s; }
.good { --zone: #00a888; }
.high, .edge { --zone: #f2a600; }
.weak, .strong { --zone: #e5484d; }
.optical-status .result { margin: 10px 0 0; padding: 8px 12px; border-left: 4px solid var(--zone, var(--vp-c-text-3)); background: var(--vp-c-bg); line-height: 1.5; }
</style>
