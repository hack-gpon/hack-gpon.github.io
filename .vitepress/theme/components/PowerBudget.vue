<script setup lang="ts">
import { computed, reactive } from 'vue'
import { budgetState, classes, lineLoss, splitters } from '../lib/opticalBudget.js'

/** Loss of a line, compared with the one that the optics support. */
type Range = [number, number]
interface OpticalClass { loss: Range; oltTx?: Range }
const form = reactive({ optics: 'GPON|B+', split1: 8, split2: 8, km: 5, connectors: 4 })
const colours = ['#257de0', '#f47230', '#00a888']
const scale = 45

const optics = computed(() => {
  const [pon, name] = form.optics.split('|')
  return (classes as unknown as Record<string, Record<string, OpticalClass>>)[pon][name]
})
const range = computed(() => optics.value.loss)
/** Power that arrives to the ONT, from the weakest to the strongest OLT of the class. */
const received = computed(() => optics.value.oltTx?.map((p) => (p - loss.value.total).toFixed(1)))
const valid = computed(() => [form.km, form.connectors].every((n) => typeof n === 'number' && n >= 0 && n <= 60))
const loss = computed(() => lineLoss(form))
const verdict = computed(() => {
  const [min, max] = range.value
  const spare = (max - loss.value.total).toFixed(1)
  return {
    good: `It works, with ${spare} dB to spare.`,
    edge: `It works, but with only ${spare} dB to spare: a dirty connector or a tight bend can be enough to lose the link.`,
    weak: `Too little light: it is ${(loss.value.total - max).toFixed(1)} dB over the maximum.`,
    strong: `Too much light: it needs at least ${(min - loss.value.total).toFixed(1)} dB more, with an attenuator.`
  }[budgetState(loss.value.total, range.value)]
})
const state = computed(() => budgetState(loss.value.total, range.value))
const share = (db: number) => `${Math.min(100, (db / scale) * 100)}%`
</script>

<template>
  <div class="power-budget">
    <div class="fields">
      <label>Class of the optics
        <select v-model="form.optics" class="form-control">
          <optgroup v-for="(list, pon) in classes" :key="pon" :label="pon">
            <option v-for="(_, name) in list" :key="name" :value="`${pon}|${name}`">{{ pon }}, {{ name }}</option>
          </optgroup>
        </select>
      </label>
      <label>First splitter
        <select v-model="form.split1" class="form-control"><option v-for="(_, n) in splitters" :key="n" :value="+n">{{ +n === 1 ? 'None' : `1:${n}` }}</option></select>
      </label>
      <label>Second splitter
        <select v-model="form.split2" class="form-control"><option v-for="(_, n) in splitters" :key="n" :value="+n">{{ +n === 1 ? 'None' : `1:${n}` }}</option></select>
      </label>
      <label>Fibre, km <input v-model="form.km" class="form-control" type="number" min="0" max="60" step="0.5" /></label>
      <label>Connectors <input v-model="form.connectors" class="form-control" type="number" min="0" max="60" /></label>
    </div>
    <p v-if="!valid" class="verdict weak">The kilometres and the connectors go from 0 to 60.</p>
    <template v-else>
      <div class="scale" role="img" :aria-label="`Loss of ${loss.total.toFixed(1)} dB, the optics support from ${range[0]} to ${range[1]} dB`">
        <div class="allowed" :style="{ left: share(range[0]), width: `${((range[1] - range[0]) / scale) * 100}%` }"><span>{{ range[0] }}</span><span>{{ range[1] }} dB</span></div>
        <div class="bar"><i v-for="(p, i) in loss.parts" :key="p.name" :style="{ width: share(p.loss), background: colours[i] }" /></div>
      </div>
      <p class="legend"><span v-for="(p, i) in loss.parts" :key="p.name"><i :style="{ background: colours[i] }" />{{ p.name }} {{ p.loss.toFixed(1) }} dB</span><b>Total {{ loss.total.toFixed(1) }} dB</b></p>
      <p :class="['verdict', state]" aria-live="polite">{{ verdict }}<template v-if="received"> The ONT should receive from {{ received[0] }} to {{ received[1] }} dBm.</template></p>
    </template>
  </div>
</template>

<style scoped>
.power-budget { margin: 16px 0 24px; padding: 16px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); font-size: 14px; }
.fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 12px; }
.fields label { font-size: 13px; color: var(--vp-c-text-2); }
.fields .form-control { width: 100%; margin-top: 2px; }
.scale { position: relative; margin-top: 20px; padding-top: 26px; overflow: hidden; }
.allowed { position: absolute; top: 0; bottom: 0; display: flex; justify-content: space-between; padding: 0 5px; border: solid var(--vp-c-green-1); border-width: 0 2px; background: var(--vp-c-green-soft); font-size: 12px; line-height: 24px; }
.bar { position: relative; display: flex; gap: 2px; height: 20px; margin-bottom: 8px; }
.bar i { border-radius: 2px; transition: width 0.2s; }
.power-budget p { margin: 12px 0 0; }
.legend { display: flex; flex-wrap: wrap; gap: 4px 16px; font-size: 13px; }
.legend i { display: inline-block; width: 10px; height: 10px; margin-right: 6px; border-radius: 2px; }
.verdict { padding: 8px 12px; border-left: 3px solid var(--vp-c-green-1); background: var(--vp-c-bg); }
.verdict.edge { border-color: var(--vp-c-yellow-1); }
.verdict:is(.weak, .strong) { border-color: var(--vp-c-red-1); }
</style>
