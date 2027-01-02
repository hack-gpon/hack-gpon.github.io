<script setup lang="ts">
import { computed } from 'vue'
import { ontCaption, ontDrawing } from '../lib/ontDrawings.js'
import DeviceDrawing from './DeviceDrawing.vue'

/** Drawing of an ONT or of a router, with the name used in `lib/ontDrawings.js` and `lib/routerDrawings.js`. It is also in the preview of the links to the page. */
const props = defineProps<{ name: string }>()

const svg = computed(() => ontDrawing(props.name))
</script>

<template>
  <DeviceDrawing :svg="svg" :caption="ontCaption(name)" width="360px" />
</template>
