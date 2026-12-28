<script setup lang="ts">
import { useData } from 'vitepress'
import { computed, onMounted, ref, watch } from 'vue'
import Lightbox from './Lightbox.vue'

const props = defineProps<{ code: string }>()

const { isDark } = useData()
const svg = ref('')
const svgId = ref('')
const open = ref(false)
let counter = 0

async function render() {
  const { default: mermaid } = await import('mermaid')
  const { fontFamily } = getComputedStyle(document.body)
  // the boxes are measured on the text: the font of the site has to be there before
  await Promise.all(['400', '700'].map((weight) => document.fonts.load(`${weight} 16px ${fontFamily}`))).catch(() => {})
  mermaid.initialize({
    startOnLoad: false,
    theme: isDark.value ? 'dark' : 'default',
    fontFamily,
    themeVariables: { fontFamily }
  })
  const id = `mermaid-${Math.random().toString(36).slice(2)}-${counter++}`
  const { svg: result } = await mermaid.render(id, decodeURIComponent(props.code))
  svgId.value = id
  svg.value = result
}

// The same drawing again, with its own ids, and its size to fit the screen
const large = computed(() => svg.value.replaceAll(svgId.value, `${svgId.value}-large`))
const size = computed(() => {
  const [, width, height] = svg.value.match(/viewBox="\S+ \S+ (\S+) (\S+)"/) ?? []
  return { '--width': `${width}px`, '--ratio': Number(width) / Number(height) }
})

// The links in a diagram keep working
function show(event: Event) {
  if (svg.value && !(event.target as Element).closest('a')) open.value = true
}

onMounted(render)
watch(isDark, render)
</script>

<template>
  <div class="mermaid-box">
    <div class="mermaid" @click="show" v-html="svg" />
    <button v-if="svg" type="button" class="enlarge" title="Enlarge the diagram" aria-label="Enlarge the diagram" @click="open = true">
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" fill="none" stroke="currentColor" stroke-width="2" />
      </svg>
    </button>
  </div>

  <Lightbox v-if="open" v-slot="{ zoomed, toggleZoom }" label="Diagram" @close="open = false">
    <div class="mermaid-large" :class="{ zoomed }" :style="size" @click="toggleZoom" v-html="large" />
  </Lightbox>
</template>

<style scoped>
.mermaid-box {
  position: relative;
  margin: 16px 0;
}

.mermaid {
  overflow-x: auto;
  cursor: zoom-in;
}

.enlarge {
  position: absolute;
  top: 0;
  right: 0;
  padding: 7px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  color: var(--vp-c-text-2);
  background-color: var(--vp-c-bg);
}

.enlarge:hover {
  color: var(--vp-c-brand-1);
}

/* with a mouse the button is shown only on the diagram */
@media (hover: hover) {
  .enlarge {
    opacity: 0;
    transition: opacity 0.2s;
  }

  .mermaid-box:hover .enlarge,
  .enlarge:focus-visible {
    opacity: 1;
  }
}

.mermaid-large {
  --fit: min(100vw - 48px, (100vh - 48px) * var(--ratio), var(--width) * 2.5);
  flex: none;
  box-sizing: content-box;
  width: var(--fit);
  aspect-ratio: var(--ratio);
  margin: auto;
  padding: 16px;
  border-radius: 8px;
  background-color: var(--vp-c-bg);
  cursor: zoom-in;
}

.mermaid-large.zoomed {
  width: max(var(--fit) * 2, var(--width));
  cursor: zoom-out;
}

.mermaid-large :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
  max-width: none !important;
}
</style>
