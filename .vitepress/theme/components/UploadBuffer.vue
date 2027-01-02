<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { useClock } from '../lib/clock'
import { uploadBurst, uploadDots, uploadState, uploadTimeline } from '../lib/uploadBuffer.js'
import PonFigure from './PonFigure.vue'

/** Why the same line uploads well to a near server and badly to a far one. */
defineProps<{ caption?: string }>()
const id = useId()
const latency = ref(5)
const link = ref(2500)
const line = ref(1000)
const buffer = ref(512_000)
const pause = ref(false)
const params = computed(() => ({ link: link.value, line: line.value, latency: latency.value, buffer: buffer.value, pause: pause.value }))
const result = computed(() => uploadBurst(params.value))
const timeline = computed(() => uploadTimeline(params.value))
const stopped = computed(() => timeline.value.points.some((p) => p.step === 'hold'))
const lost = computed(() => timeline.value.points.at(-1)!.lost)

const { el, time, playing, toggle } = useClock(timeline.value.peak)
// a new choice shows at once what it changes: the moment when all the burst has arrived
watch(timeline, (t) => (time.value = t.peak))
const now = computed(() => uploadState(timeline.value.points, time.value))
const dots = computed(() =>
  uploadDots(timeline.value.points, params.value, time.value).map((d) => {
    if (d.part === 'lost') return { ...d, x: 142 - 8 * d.at, y: 100 + 26 * d.at, opacity: 1 - d.at }
    return { ...d, x: d.part === 'link' ? 60 + 70 * d.at : 210 + 72 * d.at, y: 62, opacity: 1 }
  })
)
const steps = computed(() => ({
  fill: result.value.queue ? 'They arrive faster than they leave' : 'They leave as fast as they arrive',
  drop: 'The buffer is full: the rest is dropped',
  hold: 'Pause frames: the rest waits in the router',
  drain: 'The buffer empties at the speed of the line',
  end: lost.value ? 'TCP sees the losses and slows down' : 'All the burst has arrived'
}))
const size = (bytes: number) => (bytes >= 1e6 ? `${(bytes / 1e6).toFixed(2)} MB` : `${Math.round(bytes / 1000)} KB`)
const speed = (mbps: number) => (mbps >= 1000 ? `${mbps / 1000} Gbps` : `${mbps} Mbps`)
const fill = computed(() => (now.value.level / buffer.value) * 72)
const left = computed(() => (now.value.left / result.value.burst) * 44)
</script>

<template>
  <PonFigure :caption="caption" animated :playing="playing" @toggle="toggle">
    <div ref="el">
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
    <label class="pause"><input v-model="pause" type="checkbox" /> The ONT sends pause frames, and the router accepts them</label>

    <svg viewBox="0 0 340 172" role="img" :aria-label="`The burst leaves ${size(result.queue)} to wait, the ONT has a buffer of ${size(buffer)}: ${size(lost)} are lost`">
      <path class="cable" d="M58 62H132" :stroke-width="Math.sqrt(link) / 3.5" />
      <path class="cable" d="M208 62H284" :stroke-width="Math.sqrt(line) / 3.5" />
      <circle v-for="d in dots" :key="d.key" :class="['dot', d.part]" :cx="d.x" :cy="d.y" r="3.5" :opacity="d.opacity" />
      <rect class="device" x="2" y="40" width="58" height="44" rx="6" />
      <rect class="fill" x="3" :y="84 - left" width="56" :height="left" rx="5" />
      <text x="31" y="66">Router</text>
      <text x="31" y="100" class="small">{{ size(now.left) }}</text>
      <rect class="device" x="130" y="26" width="80" height="72" rx="6" />
      <rect :class="['fill', { full: now.step === 'drop' }]" x="131" :y="98 - fill" width="78" :height="fill" rx="5" />
      <text x="170" y="18">ONT buffer</text>
      <text x="170" y="66" class="strong">{{ size(now.level) }}</text>
      <rect class="device" x="282" y="40" width="56" height="44" rx="6" />
      <text x="310" y="66">OLT</text>
      <text x="95" y="42" class="small">{{ speed(link) }}</text>
      <text x="246" y="42" class="small">{{ speed(line) }}</text>
      <text v-if="now.step === 'hold'" x="95" y="86" class="small strong">◀ pause</text>
      <text x="170" y="138" :class="{ lost: now.lost }">{{ now.lost ? `${size(now.lost)} lost` : 'nothing lost' }}</text>
      <text x="170" y="164">{{ steps[now.step as keyof typeof steps] }}</text>
      <text x="338" y="12" class="small clock">{{ now.ms.toFixed(1) }} ms</text>
    </svg>
    <p aria-live="polite">
      To fill the line TCP keeps <b>{{ size(result.burst) }}</b> in flight.
      <template v-if="!result.queue">The link is not faster than the line, so they do not stop in the ONT.</template>
      <template v-else-if="stopped">If they arrive in one burst, <b>{{ size(result.queue) }}</b> have to wait: before its buffer is full the ONT stops the router, and the rest waits there. Nothing is lost.</template>
      <template v-else>If they arrive in one burst, <b>{{ size(result.queue) }}</b> have to wait in the ONT: {{ result.lost ? 'they do not fit, the rest is dropped and TCP slows down.' : 'they fit in the buffer.' }}</template>
    </p>
    <p class="note">It is the worst case, to show the idea: the real bursts are usually smaller, and the sizes of the buffer are only examples. The drawing is in slow motion, the real time is in the corner, and the line sends without the pauses between its turns.</p>
    </div>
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

.pause {
  display: block;
  margin-bottom: 12px;
  font-size: 13px;
}

.pause input {
  margin-right: 4px;
  vertical-align: -2px;
  accent-color: var(--vp-c-brand-1);
}

.cable {
  stroke: #257de0;
  opacity: 0.3;
}

.dot {
  fill: #257de0;
}

.dot.lost {
  fill: #d92d20;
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

.pon-figure svg .clock {
  text-anchor: end;
  font-variant-numeric: tabular-nums;
}

.pon-figure svg text.lost {
  font-weight: 600;
  fill: var(--vp-c-red-1);
}

.pon-figure .note {
  font-size: 13px;
  color: var(--vp-c-text-2);
}
</style>
