<script setup lang="ts">
/** Frame of the drawings of the GPON page, with the caption and the button to stop the animation. */
defineProps<{ caption?: string; animated?: boolean; playing?: boolean }>()
defineEmits<{ toggle: [] }>()
</script>

<template>
  <figure class="pon-figure">
    <div class="pon-body">
      <button v-if="animated" type="button" class="pon-play" @click="$emit('toggle')">{{ playing ? '❚❚ Pause' : '▶ Play' }}</button>
      <slot />
    </div>
    <figcaption v-if="caption">{{ caption }}</figcaption>
  </figure>
</template>

<style>
.pon-figure {
  margin: 16px 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
}

.pon-body {
  padding: 16px;
}

.pon-figure figcaption {
  padding: 8px 12px;
  font-size: 14px;
  background-color: var(--vp-c-bg-soft);
}

.pon-play {
  display: block;
  width: 88px;
  margin: 0 0 8px auto;
  padding: 2px 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  font-size: 13px;
  line-height: 22px;
}

.pon-play:hover {
  border-color: var(--vp-c-brand-1);
}

.pon-figure .onu1 {
  --onu: #257de0;
}

.pon-figure .onu2 {
  --onu: #d95a17;
}

.pon-figure .onu3 {
  --onu: #008a6e;
}

.pon-figure svg {
  display: block;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
}

.pon-figure svg text {
  font-size: 12px;
  text-anchor: middle;
  fill: var(--vp-c-text-1);
}

.pon-figure .fibre {
  fill: none;
  stroke: var(--vp-c-text-3);
  stroke-width: 2;
}

.pon-figure .device {
  fill: var(--vp-c-bg-soft);
  stroke: var(--onu, var(--vp-c-text-3));
  stroke-width: 1.5;
}

.pon-figure p {
  margin: 12px 0 0;
  font-size: 14px;
  line-height: 22px;
}
</style>
