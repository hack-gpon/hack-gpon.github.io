<script setup lang="ts">
import { withBase } from 'vitepress'
import { computed, ref } from 'vue'
import Lightbox from './Lightbox.vue'

/** Image stored in `public/assets/img/`, with an optional caption and link. */
const props = defineProps<{
  file: string
  alt?: string
  caption?: string
  url?: string
  maxWidth?: string | number
}>()

const src = computed(() => withBase(`/assets/img/${props.file.replace(/\\/g, '/')}`))
// The WebP copies are made by scripts/optimize-images.mjs, so they only exist in the built site
const webp = computed(() =>
  import.meta.env.PROD && /\.(jpe?g|png)$/i.test(src.value) ? src.value.replace(/\.(jpe?g|png)$/i, '.webp') : undefined
)
const style = computed(() => (props.maxWidth ? { maxWidth: `${props.maxWidth}px` } : undefined))

// Lightbox with the original image: click to zoom to 100% and scroll around
const open = ref(false)
// The WebP is shown while the original, which can weigh several MB, is loading
const original = ref<string>()

function show() {
  open.value = true
  original.value = undefined
  const img = new Image()
  img.onload = () => {
    if (open.value) original.value = img.src
  }
  img.src = src.value
}
</script>

<template>
  <figure class="image-figure">
    <a v-if="url" :href="url" target="_blank" rel="noopener">
      <picture>
        <source v-if="webp" :srcset="webp" type="image/webp" />
        <img :src="src" :alt="alt" :style="style" loading="lazy" />
      </picture>
    </a>
    <a v-else :href="src" class="zoomable" @click.prevent="show">
      <picture>
        <source v-if="webp" :srcset="webp" type="image/webp" />
        <img :src="src" :alt="alt" :style="style" loading="lazy" />
      </picture>
    </a>
    <figcaption v-if="caption" v-html="caption" />
  </figure>

  <Lightbox v-if="open" v-slot="{ zoomed, toggleZoom }" :label="alt" @close="open = false">
    <img class="lightbox-image" :class="{ zoomed }" :src="original ?? webp ?? src" :alt="alt" @click="toggleZoom" />
  </Lightbox>
</template>

<style scoped>
.image-figure {
  display: table;
  margin: 16px 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
}

.image-figure img {
  display: block;
  max-width: 100%;
}

.image-figure .zoomable {
  cursor: zoom-in;
}

.image-figure figcaption {
  padding: 8px 12px;
  font-size: 14px;
  background-color: var(--vp-c-bg-soft);
}

.lightbox-image {
  margin: auto;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  cursor: zoom-in;
}

.lightbox-image.zoomed {
  max-width: none;
  max-height: none;
  cursor: zoom-out;
}
</style>
