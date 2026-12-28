<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * Full screen view of what is in the slot, used by the images and by the diagrams: click to zoom and scroll around, Esc to
 * close. The content gets `zoomed` to know its size. Show it with `v-if`.
 */
defineProps<{ label?: string }>()
const emit = defineEmits<{ close: [] }>()

const zoomed = ref(false)
const scroller = ref<HTMLElement>()
const button = ref<HTMLButtonElement>()
let before: Element | null = null

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') emit('close')
}

// Zooms in keeping the clicked point in the middle of the screen
async function toggleZoom(event: MouseEvent) {
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const x = (event.clientX - rect.left) / rect.width
  const y = (event.clientY - rect.top) / rect.height
  zoomed.value = !zoomed.value
  if (!zoomed.value || !scroller.value) return
  await nextTick()
  const el = scroller.value
  el.scrollLeft = x * el.scrollWidth - el.clientWidth / 2
  el.scrollTop = y * el.scrollHeight - el.clientHeight / 2
}

onMounted(() => {
  before = document.activeElement
  document.documentElement.style.overflow = 'hidden'
  window.addEventListener('keydown', onKeydown)
  button.value?.focus({ preventScroll: true })
})

onBeforeUnmount(() => {
  document.documentElement.style.overflow = ''
  window.removeEventListener('keydown', onKeydown)
  if (before instanceof HTMLElement || before instanceof SVGElement) before.focus({ preventScroll: true })
})
</script>

<template>
  <Teleport to="body">
    <div class="lightbox" role="dialog" aria-modal="true" :aria-label="label">
      <div ref="scroller" class="lightbox-scroller" @click.self="emit('close')">
        <slot :zoomed="zoomed" :toggle-zoom="toggleZoom" />
      </div>
      <button ref="button" class="lightbox-close" type="button" aria-label="Close" @click="emit('close')">×</button>
    </div>
  </Teleport>
</template>

<style scoped>
.lightbox {
  position: fixed;
  inset: 0;
  z-index: 200;
  background-color: rgba(0, 0, 0, 0.9);
}

.lightbox-scroller {
  width: 100%;
  height: 100%;
  display: flex;
  overflow: auto;
}

.lightbox-close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  font-size: 28px;
  line-height: 40px;
  color: #fff;
  background-color: rgba(0, 0, 0, 0.5);
}

.lightbox-close:hover {
  background-color: rgba(255, 255, 255, 0.2);
}
</style>
