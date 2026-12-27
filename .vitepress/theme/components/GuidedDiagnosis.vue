<script setup lang="ts">
import { withBase } from 'vitepress'
import { computed, nextTick, ref } from 'vue'
import { follow, issueUrl } from '../lib/diagnosis.js'
import PonFigure from './PonFigure.vue'

/** A few questions that lead to the page with the solution. */
type Step = { question?: string; hint?: string; answers?: [string, string][]; title?: string; try?: string[]; links?: [string, string][] }
const answers = ref<number[]>([])
const now = computed(() => follow(answers.value) as { name: string; step: Step; path: [string, string][] })
const heading = ref<HTMLElement>()

function go(list: number[]) {
  answers.value = list
  // the button that had the focus is gone
  nextTick(() => heading.value?.focus({ preventScroll: true }))
}
const href = (link: string) => withBase(link.replace(/^([^#]+?)\/?(#.*)?$/, '$1/$2'))
</script>

<template>
  <PonFigure>
    <ol v-if="now.path.length" class="path">
      <li v-for="([question, answer], i) in now.path" :key="i">
        <span>{{ question }}</span> <b>{{ answer }}</b>
        <button type="button" :aria-label="`Change the answer: ${question}`" @click="go(answers.slice(0, i))">Change</button>
      </li>
    </ol>

    <div :class="['step', { result: now.step.title }]">
      <strong ref="heading" tabindex="-1">{{ now.step.question ?? now.step.title }}</strong>
      <p v-if="now.step.hint" class="hint">{{ now.step.hint }}</p>
      <div v-if="now.step.answers" class="answers" role="group" :aria-label="now.step.question">
        <button v-for="([text], i) in now.step.answers" :key="text" type="button" @click="go([...answers, i])">{{ text }}</button>
      </div>
      <template v-else>
        <ul><li v-for="text in now.step.try" :key="text">{{ text }}</li></ul>
        <p class="links"><a v-for="([text, link], i) in now.step.links" :key="link" :class="['btn', { 'btn-primary': !i }]" :href="href(link)">{{ text }}</a></p>
        <p class="hint">Not solved? <a :href="issueUrl(now as any)" target="_blank" rel="noopener">Open an issue</a> with these answers, or <button type="button" @click="go([])">start again</button>.</p>
      </template>
    </div>
  </PonFigure>
</template>

<style scoped>
.pon-figure .path { margin: 0 0 14px; padding: 0; list-style: none; font-size: 14px; }
.path li { margin: 0 0 4px; }
.path span { color: var(--vp-c-text-2); }
.path button, .hint button { margin-left: 4px; color: var(--vp-c-brand-1); text-decoration: underline; }
.hint button { margin: 0; }
.step { padding: 14px 16px; border-left: 4px solid #7253ed; border-radius: 4px; background: color-mix(in srgb, #7253ed 9%, var(--vp-c-bg)); }
.step.result { border-color: #11b584; background: color-mix(in srgb, #11b584 10%, var(--vp-c-bg)); }
.step strong { display: block; font-size: 18px; line-height: 1.4; outline: none; }
.step ul { margin: 8px 0 0; }
.pon-figure .hint { margin: 6px 0 0; font-size: 14px; color: var(--vp-c-text-2); }
.answers { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.answers button { padding: 6px 14px; border: 1px solid color-mix(in srgb, #7253ed 45%, var(--vp-c-bg)); border-radius: 8px; background: var(--vp-c-bg); font-size: 15px; text-align: left; }
.answers button:hover { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }
.pon-figure .links { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
</style>
