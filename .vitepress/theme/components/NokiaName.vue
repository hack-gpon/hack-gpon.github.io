<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import { computed, ref } from 'vue'
import type { OntModule } from '../../pages'
import { nokiaModel, nokiaName } from '../lib/nokiaName.js'
import PonFigure from './PonFigure.vue'

/** Meaning of the name of a Nokia ONT: of `name` in its page, or of the one chosen between the models of a `pon`. */
const props = defineProps<{ name?: string; pon?: 'GPON' | 'XGS-PON' }>()
const { theme } = useData()
const models = (theme.value.modules as OntModule[])
  .map((m) => ({ name: nokiaModel(m.title), type: m.type, maker: m.manufacturer }))
  .filter((m): m is typeof m & { name: string } => !!m.name)
const choices = models.filter((m) => m.type === props.pon)
const chosen = ref(props.name ?? choices[0]?.name ?? '')
const parts = computed(() => nokiaName(chosen.value))
/** Real manufacturer, when its page has it. */
const maker = computed(() => models.find((m) => m.name === chosen.value)?.maker)
</script>

<template>
  <PonFigure :caption="name ? undefined : 'Names of the Nokia / Alcatel-Lucent ONTs'">
    <div v-if="!name" class="models" role="group" aria-label="Model">
      <button v-for="m in choices" :key="m.name" type="button" :aria-pressed="chosen === m.name" @click="chosen = m.name">{{ m.name }}</button>
    </div>
    <ul class="parts" aria-live="polite">
      <template v-for="p in parts" :key="p.id">
        <li v-if="p.id === 'phones' || p.id === 'maker'" class="dash" aria-hidden="true">-</li>
        <li :class="p.id"><b>{{ p.code }}</b><span><small>{{ p.title }}</small>{{ p.text }}<template v-if="p.id === 'maker' && maker && !/nokia/i.test(maker)">{{ p.text === 'another manufacturer' ? `: ${maker}` : `, but this one is made by ${maker}` }}</template></span></li>
      </template>
    </ul>
    <a v-if="name" class="more" :href="withBase(name.startsWith('XS') ? '/xgs/ont-nokia/#naming' : '/ont-nokia/#naming')">How the Nokia names work</a>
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
.more { display: block; margin-top: 10px; font-size: 13px; text-align: right; }
@media (max-width: 640px) {
  .pon-figure .parts { flex-direction: column; gap: 6px; }
  .parts li, .parts .maker { flex: none; flex-direction: row; align-items: center; gap: 10px; max-width: none; text-align: left; }
  .parts .dash { display: none; }
  .parts b { flex: 0 0 48px; border-bottom: 0; border-left: 4px solid var(--part); font-size: 20px; line-height: 38px; text-align: center; }
  .parts span { padding: 0; }
}
</style>
