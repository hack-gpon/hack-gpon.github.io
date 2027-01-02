<script setup lang="ts">
/** Frame, caption and colours of the drawing of a device. */
defineProps<{ svg: string; caption: string; width: string }>()
</script>

<template>
  <figure class="device-figure">
    <div v-html="svg" />
    <figcaption>{{ caption }}</figcaption>
  </figure>
</template>

<style scoped>
.device-figure {
  --sfp-line: #4b2fb5;
  --sfp-metal: #fff;
  --sfp-head: #ece8fe;
  --sfp-hole: #d5cdfa;
  --sfp-recess: #f6f4ff;
  --sfp-plug: #d9d9e0;
  --sfp-dark: #8f8cb0;
  --sfp-board: #a8e3d2;
  max-width: v-bind(width);
  margin: 16px 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
}

.dark .device-figure {
  --sfp-line: #b5a8f7;
  --sfp-metal: #1f1e27;
  --sfp-head: #2f2a49;
  --sfp-hole: #4a4272;
  --sfp-recess: #25233a;
  --sfp-plug: #3a3a44;
  --sfp-dark: #6a6788;
  --sfp-board: #1b5243;
}

.device-figure :deep(svg) {
  display: block;
  width: 100%;
  padding: 16px;
}

.device-figure figcaption {
  padding: 8px 12px;
  font-size: 14px;
  background-color: var(--vp-c-bg-soft);
}
</style>
