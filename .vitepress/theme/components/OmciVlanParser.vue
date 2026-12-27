<script setup lang="ts">
import { computed, ref } from 'vue'
import { vlanExample, vlanFieldMeaning, vlanRuleExplain, vlanTableParse } from '../lib/omciVlan.js'
import PonPath from './PonPath.vue'

const fields = [
  'Filter outer priority',
  'Filter outer VID',
  'Filter outer TPID',
  'Filter inner priority',
  'Filter inner VID',
  'Filter inner TPID',
  'Filter ether type',
  'Treatment tags to remove',
  'Treatment outer priority',
  'Treatment outer VID',
  'Treatment outer TPID',
  'Treatment inner priority',
  'Treatment inner VID',
  'Treatment inner TPID',
  'Filter extended criteria'
]
const actions: Record<string, string> = { swap: 'swap', add: 'add', remove: 'remove', pass: 'pass', discard: 'discard', delete: 'deleted' }
const colors = 6

const hex = ref('')
const parsed = computed<{ rules: number[][]; error: string }>(() => {
  if (!hex.value.trim()) return { rules: [], error: '' }
  try {
    return { rules: vlanTableParse(hex.value), error: '' }
  } catch (e) {
    return { rules: [], error: (e as Error).message }
  }
})
const lanes = computed(() => {
  // the rows of zeros are the empty ones
  const rules = parsed.value.rules.filter((rule) => rule.some(Boolean)).map((rule) => ({ rule, ...vlanRuleExplain(rule) }))
  // the services have a color, the default rules are at the end in gray
  return [...rules.filter((r) => !r.isDefault), ...rules.filter((r) => r.isDefault)].map((r, i) => ({
    ...r,
    color: r.isDefault || r.action === 'delete' || i >= colors ? 'gray' : `c${i + 1}`
  }))
})
const label = (tags: { label: string }[]) => tags.map((t) => t.label).join(' + ') || 'untagged'
</script>

<template>
  <div class="vlan-parser">
    <label class="hg-dump">
      <span>VLAN table in HEX</span>
      <textarea v-model="hex" class="form-control" rows="4" spellcheck="false" placeholder="f8 00 00 00 …" />
    </label>
    <div class="actions">
      <button type="button" class="btn btn-primary" @click="hex = vlanExample">Try an example</button>
      <button v-if="hex" type="button" class="btn" @click="hex = ''">Clear</button>
    </div>
    <p v-if="parsed.error" class="error" role="alert">{{ parsed.error }}</p>

    <section v-if="lanes.length" class="map">
      <PonPath />
      <ol>
        <li v-for="(lane, i) in lanes" :key="i" :class="[lane.color, lane.action]">
          <h3>{{ lane.title }}<small v-if="lane.isDefault">default</small></h3>
          <div class="lane">
            <span class="tag">{{ lane.action === 'discard' || lane.action === 'delete' ? '—' : label(lane.operator) }}</span>
            <span class="action">{{ actions[lane.action] }}</span>
            <span class="tag">{{ lane.action === 'delete' ? '—' : label(lane.router) }}</span>
          </div>
          <p>{{ lane.text }}</p>
          <details>
            <summary>All the fields</summary>
            <table>
              <tbody>
                <tr v-for="(name, j) in fields" :key="name">
                  <td>{{ name }}</td>
                  <td>{{ lane.rule[j] }}</td>
                  <td>{{ vlanFieldMeaning(j, lane.rule[j]) }}</td>
                </tr>
              </tbody>
            </table>
          </details>
        </li>
      </ol>
    </section>
  </div>
</template>

<style scoped>
.vlan-parser {
  --c1: #257de0;
  --c2: #f47230;
  --c3: #00b894;
  --c4: #f2a600;
  --c5: #ee7fac;
  --c6: #008a17;
}

.dark .vlan-parser {
  --c1: #338ced;
  --c2: #e76624;
  --c3: #00a888;
  --c4: #d28e05;
  --c5: #e24d8b;
  --c6: #0aac23;
}

.actions {
  display: flex;
  gap: 8px;
  margin: 8px 0 16px;
}

.error {
  color: var(--vp-c-red-1);
}

.map {
  padding: 24px 16px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
}

/* the dotted lines go down from the three ends of the path */
ol {
  margin: 0;
  padding: 16px 0 0;
  list-style: none;
  background: repeating-linear-gradient(var(--vp-c-divider) 0 5px, transparent 5px 10px) calc(100% / 6) 0 / 2px 100% no-repeat,
    repeating-linear-gradient(var(--vp-c-divider) 0 5px, transparent 5px 10px) 50% 0 / 2px 100% no-repeat,
    repeating-linear-gradient(var(--vp-c-divider) 0 5px, transparent 5px 10px) calc(500% / 6) 0 / 2px 100% no-repeat;
}

li {
  --lane: var(--vp-c-text-3);
  margin: 0 0 24px;
}

.c1 {
  --lane: var(--c1);
}

.c2 {
  --lane: var(--c2);
}

.c3 {
  --lane: var(--c3);
}

.c4 {
  --lane: var(--c4);
}

.c5 {
  --lane: var(--c5);
}

.c6 {
  --lane: var(--c6);
}

h3 {
  width: fit-content;
  margin: 0 0 8px;
  padding-right: 8px;
  font-size: 16px;
  line-height: 24px;
  background: var(--vp-c-bg);
}

h3 small {
  margin-left: 8px;
  font-size: 12px;
  font-weight: 400;
  color: var(--vp-c-text-2);
}

.lane {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  align-items: center;
  justify-items: center;
}

.lane::before {
  content: '';
  position: absolute;
  inset: calc(50% - 3px) 0;
  height: 6px;
  border-radius: 3px;
  background: var(--lane);
}

.discard .lane::before {
  left: 50%;
}

.tag,
.action {
  z-index: 1;
  padding: 4px 14px;
  border: 2.5px solid var(--lane);
  border-radius: 18px;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  text-align: center;
  background: var(--vp-c-bg);
}

.action {
  padding: 2px 12px;
  background: color-mix(in srgb, var(--lane) 22%, var(--vp-c-bg));
}

.discard .tag:first-child,
.delete .tag {
  border-style: dashed;
  color: var(--vp-c-text-2);
}

p,
details {
  width: fit-content;
  max-width: 100%;
  margin: 8px 0 0;
  padding-right: 8px;
  font-size: 14px;
  line-height: 22px;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg);
}

summary {
  font-size: 13px;
  cursor: pointer;
}

table {
  margin: 8px 0;
}

@media (max-width: 640px) {
  .map {
    padding: 16px 8px 0;
  }

  .tag,
  .action {
    padding: 3px 8px;
    font-size: 12px;
    line-height: 16px;
  }
}
</style>
