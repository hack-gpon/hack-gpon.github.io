<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { uploadBurst } from '../lib/uploadBuffer.js'
import PonFigure from './PonFigure.vue'

/** Why the same line uploads well to a near server and badly to a far one. */
defineProps<{ caption?: string }>()
const id = useId()
const latency = ref(5)
const link = ref(2500)
const line = ref(1000)
const buffer = ref(512_000)
const result = computed(() => uploadBurst({ link: link.value, line: line.value, latency: latency.value, buffer: buffer.value }))
const size = (bytes: number) => (bytes >= 1e6 ? `${(bytes / 1e6).toFixed(2)} MB` : `${Math.round(bytes / 1000)} KB`)
const speed = (mbps: number) => (mbps >= 1000 ? `${mbps / 1000} Gbps` : `${mbps} Mbps`)
const fill = computed(() => (result.value.kept / buffer.value) * 72)
</script>

<template>
  <PonFigure :caption="caption">
    <div class="fields">
      <label :for="`${id}-link`">Link between router and ONT
        <select :id="`${id}-link`" v-model.number="link" class="form-control">
          <option :value="1000">1 Gbps</option>
          <option :value="2500">2.5 Gbps</option>
          <option :value="10000">10 Gbps</option>
        </select>
      </label>
      <label :for="`${id}-line`">Upload of the line
        <select :id="`${id}-line`" v-model.number="line" class="form-control">
          <option v-for="v in [300, 500, 1000, 2500, 8000]" :key="v" :value="v">{{ speed(v) }}</option>
        </select>
      </label>
      <label :for="`${id}-buffer`">Buffer of the ONT
        <select :id="`${id}-buffer`" v-model.number="buffer" class="form-control">
          <option v-for="v in [256_000, 512_000, 1_000_000, 2_000_000, 8_000_000]" :key="v" :value="v">{{ v >= 1e6 ? `${v / 1e6} MB` : `${v / 1000} KB` }}</option>
        </select>
      </label>
    </div>
    <label class="latency" :for="`${id}-latency`">Latency to the server: <b>{{ latency }} ms</b></label>
    <input :id="`${id}-latency`" v-model.number="latency" type="range" min="1" max="60" />

    <svg viewBox="0 0 340 134" role="img" :aria-label="`The burst leaves ${size(result.queue)} in the ONT, that has a buffer of ${size(buffer)}: ${size(result.lost)} are lost`">
      <path class="fast" d="M58 62H132" :stroke-width="Math.sqrt(link) / 3.5" />
      <path class="slow" d="M208 62H284" :stroke-width="Math.sqrt(line) / 3.5" />
      <rect class="device" x="2" y="40" width="58" height="44" rx="6" />
      <text x="31" y="66">Router</text>
      <rect class="device" x="130" y="26" width="80" height="72" rx="6" />
      <rect :class="['fill', { full: result.lost }]" x="131" :y="98 - fill" width="78" :height="fill" rx="5" />
      <text x="170" y="18">ONT buffer</text>
      <text x="170" y="66" class="strong">{{ size(result.kept) }}</text>
      <rect class="device" x="282" y="40" width="56" height="44" rx="6" />
      <text x="310" y="66">OLT</text>
      <text x="95" y="42" class="small">{{ speed(link) }}</text>
      <text x="246" y="42" class="small">{{ speed(line) }}</text>
      <text x="170" y="122" :class="{ lost: result.lost }">{{ result.lost ? `✕ ${size(result.lost)} lost` : '✓ nothing lost' }}</text>
    </svg>
    <p aria-live="polite">
      To fill the line TCP keeps <b>{{ size(result.burst) }}</b> in flight.
      <template v-if="!result.queue">The link is not faster than the line, so they do not stop in the ONT.</template>
      <template v-else>If they arrive in one burst, <b>{{ size(result.queue) }}</b> have to wait in the ONT: {{ result.lost ? 'they do not fit, the rest is dropped and TCP slows down.' : 'they fit in the buffer.' }}</template>
    </p>
    <p class="note">It is the worst case, to show the idea: the real bursts are usually smaller, and the sizes of the buffer are only examples.</p>
  </PonFigure>
</template>

<style scoped>
.fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
  margin-bottom: 12px;
}

.fields label,
.latency {
  font-size: 13px;
}

.fields select {
  display: block;
  width: 100%;
  margin-top: 4px;
  padding: 8px;
  font-family: inherit;
  font-size: 14px;
  appearance: auto;
}

input[type='range'] {
  display: block;
  width: 100%;
  margin: 4px 0 12px;
  accent-color: var(--vp-c-brand-1);
}

.fast,
.slow {
  stroke: #257de0;
}

.fill {
  fill: #257de0;
  opacity: 0.35;
}

.fill.full {
  fill: #d92d20;
}

.pon-figure svg .small {
  font-size: 11px;
}

.pon-figure svg .strong {
  font-weight: 600;
}

.pon-figure svg .lost {
  font-weight: 600;
  fill: var(--vp-c-red-1);
}

.pon-figure .note {
  font-size: 13px;
  color: var(--vp-c-text-2);
}
</style>
