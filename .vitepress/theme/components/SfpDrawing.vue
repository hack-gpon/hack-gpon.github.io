<script setup lang="ts">
import { computed } from 'vue'
import { drawingCaption, sfpDrawing } from '../lib/sfpDrawings.js'

/** Drawing of an SFP stick, with the name used in `lib/sfpDrawings.js`. It is also the preview of the links to the page. */
const props = defineProps<{ name: string }>()

const svg = computed(() => sfpDrawing(props.name))
</script>

<template>
  <figure class="sfp-figure">
    <div v-html="svg" />
    <figcaption>{{ drawingCaption(name) }}</figcaption>
  </figure>
</template>

<style scoped>
.sfp-figure {
  --sfp-line: #4b2fb5;
  --sfp-metal: #fff;
  --sfp-head: #ece8fe;
  --sfp-hole: #d5cdfa;
  --sfp-recess: #f6f4ff;
  --sfp-plug: #d9d9e0;
  --sfp-dark: #8f8cb0;
  --sfp-board: #a8e3d2;
  max-width: 640px;
  margin: 16px 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
}

.dark .sfp-figure {
  --sfp-line: #b5a8f7;
  --sfp-metal: #1f1e27;
  --sfp-head: #2f2a49;
  --sfp-hole: #4a4272;
  --sfp-recess: #25233a;
  --sfp-plug: #3a3a44;
  --sfp-dark: #6a6788;
  --sfp-board: #1b5243;
}

.sfp-figure :deep(svg) {
  display: block;
  width: 100%;
  padding: 16px;
}

.sfp-figure figcaption {
  padding: 8px 12px;
  font-size: 14px;
  background-color: var(--vp-c-bg-soft);
}
</style>
