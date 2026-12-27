<script setup lang="ts">
import { withBase } from 'vitepress'
import type { FirmwareLink } from '../../pages'

/** Links of the "Open source firmware" row of a device. */
defineProps<{ links: FirmwareLink[] }>()
</script>

<template>
  <template v-for="(f, i) in links" :key="f.url"><template v-if="i">, </template><a :href="withBase(f.url)" :target="f.url.startsWith('http') ? '_blank' : undefined" rel="noreferrer">{{ f.title }}</a></template>
</template>
