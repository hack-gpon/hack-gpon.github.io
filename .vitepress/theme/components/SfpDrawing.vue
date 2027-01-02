<script setup lang="ts">
import { computed } from 'vue'
import { drawingCaption, sfpDrawing } from '../lib/sfpDrawings.js'
import DeviceDrawing from './DeviceDrawing.vue'

/** Drawing of an SFP stick, with the name used in `lib/sfpDrawings.js`. It is also the preview of the links to the page. */
const props = defineProps<{ name: string }>()

const svg = computed(() => sfpDrawing(props.name))
</script>

<template>
  <DeviceDrawing :svg="svg" :caption="drawingCaption(name)" width="640px" />
</template>
