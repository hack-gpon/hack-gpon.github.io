<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import { computed, ref } from 'vue'
import type { OntModule } from '../../pages'
import { nokiaKey, nokiaModel, nokiaName, nokiaOthers } from '../lib/nokiaName.js'
import PonFigure from './PonFigure.vue'

/** Meaning of the name of a Nokia ONT: of `name` in its page, or, with `pon`, of the chosen model and all the codes. */
const props = defineProps<{ name?: string; pon?: 'GPON' | 'XGS-PON' }>()
const { theme } = useData()
type Model = { name: string; maker?: string; link?: string }
const pages = (theme.value.modules as OntModule[])
  .filter((m) => nokiaModel(m.title))
  .map((m) => ({ name: nokiaModel(m.title)!, maker: m.manufacturer, link: m.url, type: m.type }))
  // the old names, `I` and `O`, after the others
  .sort((a, b) => Number(/^[IO]/.test(a.name)) - Number(/^[IO]/.test(b.name)) || a.name.localeCompare(b.name))
const choices: Model[] = props.pon ? [...pages.filter((m) => m.type === props.pon), ...(nokiaOthers[props.pon] as Model[])] : pages
const chosen = ref(props.name ?? choices[0]?.name ?? '')
const parts = computed(() => nokiaName(chosen.value))
const model = computed(() => choices.find((m) => m.name === chosen.value))
/** Real manufacturer, when it is known and it is not Nokia. */
const maker = computed(() => (model.value?.maker && !/nokia/i.test(model.value.maker) ? model.value.maker : ''))
</script>

<template>
  <PonFigure :caption="name ? undefined : 'Names of the Nokia / Alcatel-Lucent ONTs'">
    <div v-if="!name" class="models" role="group" aria-label="Model">
      <button v-for="m in choices" :key="m.name" type="button" :aria-pressed="chosen === m.name" @click="chosen = m.name">{{ m.name }}</button>
    </div>
    <ul class="parts" aria-live="polite">
      <template v-for="p in parts" :key="p.id">
        <li v-if="p.id === 'phones' || p.id === 'maker'" class="dash" aria-hidden="true">-</li>
        <li :class="p.id"><b>{{ p.code }}</b><span><small>{{ p.title }}</small>{{ p.text }}{{ p.id === 'maker' && maker ? `: ${maker}` : '' }}</span></li>
      </template>
    </ul>
    <a v-if="name" class="more" :href="withBase(name.startsWith('XS') ? '/xgs/ont-nokia/#naming' : '/ont-nokia/#naming')">How the Nokia names work</a>
    <template v-else>
      <a v-if="model?.link" class="more" :href="withBase(model.link)">Page of the {{ chosen }}</a>
      <p v-else class="more">No page yet for the {{ chosen }}</p>
      <div class="key">
        <section v-for="k in nokiaKey" :key="k.id" :class="k.id">
          <strong>{{ k.title }}</strong>
          <dl><div v-for="[code, text] in k.codes" :key="code"><dt>{{ code }}</dt><dd>{{ text }}</dd></div></dl>
        </section>
      </div>
    </template>
  </PonFigure>
</template>

<style scoped>
.models { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; }
.models button { padding: 2px 10px; border: 1px solid var(--vp-c-divider); border-radius: 8px; font-size: 14px; }
.models button[aria-pressed='true'] { border-color: var(--vp-c-brand-3); background: var(--vp-c-brand-3); color: #fff; font-weight: 600; }
.pon-figure .parts { display: flex; justify-content: center; margin: 0; padding: 0; list-style: none; }
.parts li { display: flex; flex: 1 1 0; flex-direction: column; max-width: 130px; margin: 0; text-align: center; }
.parts .dash { flex: 0 0 18px; font-size: 26px; line-height: 44px; color: var(--vp-c-text-3); }
.parts b { border-bottom: 4px solid var(--part); background: color-mix(in srgb, var(--part) 14%, var(--vp-c-bg)); font-size: 26px; line-height: 40px; }
.parts span { padding: 6px 4px 0; font-size: 13px; line-height: 18px; overflow-wrap: anywhere; }
.parts small { display: block; font-size: 12px; color: var(--vp-c-text-2); }
.pon { --part: #7253ed; }
.phones { --part: #2c84fa; }
.lan { --part: #11b584; }
.rf { --part: #f47230; }
.port { --part: #ee7fac; }
.maker { --part: #e7af06; }
.parts .maker { flex-grow: 1.4; max-width: 170px; }
.pon-figure .more { display: block; margin: 10px 0 0; font-size: 13px; text-align: right; }
.key { columns: 3 180px; column-gap: 12px; margin-top: 14px; }
.key section { break-inside: avoid; margin-bottom: 12px; padding: 8px 10px; border-top: 4px solid var(--part); background: color-mix(in srgb, var(--part) 10%, var(--vp-c-bg)); font-size: 13px; line-height: 20px; }
.key dl { margin: 4px 0 0; }
.key dl div { display: flex; gap: 8px; }
.key dt { flex: 0 0 30px; font-weight: 600; }
.key dd { margin: 0; }
@media (max-width: 640px) {
  .pon-figure .parts { flex-direction: column; gap: 6px; }
  .parts li, .parts .maker { flex: none; flex-direction: row; align-items: center; gap: 10px; max-width: none; text-align: left; }
  .parts .dash { display: none; }
  .parts b { flex: 0 0 48px; border-bottom: 0; border-left: 4px solid var(--part); font-size: 20px; line-height: 38px; text-align: center; }
  .parts span { padding: 0; }
}
</style>
