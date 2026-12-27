<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  cableCategories,
  copperSpeeds,
  formatSpeed,
  rj45Pins,
  sfpPinUses,
  sfpSpeeds,
  singlePairPins,
  singlePairSpeeds
} from '../lib/ethernetPins.js'
import Rj45Connector from './Rj45Connector.vue'
import SpeedVolume from './SpeedVolume.vue'

/** What goes through each pin at each speed: `type` is `rj45`, `t1` (single pair) or `sfp`. */
const props = defineProps<{ type: 'rj45' | 't1' | 'sfp' }>()

const copper = props.type === 'rj45'
const speeds = { rj45: copperSpeeds, t1: singlePairSpeeds, sfp: sfpSpeeds }[props.type]
const selected = ref({ rj45: '1000BASE-T', t1: '1000BASE-T1', sfp: 'HSGMII / 2500BASE-X' }[props.type])
const ends = { rj45: ['Computer or router', 'Switch'], t1: ['Device', 'Device'], sfp: ['Host', 'SFP module'] }[props.type]
const wiring = ref('T568B')
const speed = computed(() => speeds.find((s) => s.id === selected.value)!)
const pins = computed(() =>
  copper ? rj45Pins(speed.value, wiring.value) : props.type === 't1' ? singlePairPins(speed.value) : sfpPinUses(speed.value)
)
const active = ref(1)
const activePin = computed(() => pins.value.find((p) => p.number === active.value)!)
const arrows: Record<string, string> = { out: '→', in: '←', both: '↔', none: '' }
const directions = copper
  ? { out: 'sent', in: 'received', both: 'both directions', none: 'no data' }
  : { out: 'from the host to the module', in: 'from the module to the host', both: 'both directions', none: 'no signal' }
</script>

<template>
  <div class="ethernet-pins">
    <fieldset class="hg-choice">
      <legend>Speed</legend>
      <label v-for="s in speeds" :key="s.id" :class="{ active: s.id === selected }">
        <input v-model="selected" type="radio" :name="`speed-${type}`" :value="s.id" /><i :style="{ background: s.color }" />{{ s.id }}
      </label>
    </fieldset>

    <SpeedVolume :all="speeds" :selected="selected" :limits="copper ? cableCategories : undefined" :zoom="type === 't1' ? 15 : undefined" @select="selected = $event" />

    <p class="formula">
      <span>{{ speed.lanes }} {{ speed.lanes > 1 ? 'lanes' : 'lane' }}</span> × <span>{{ +speed.bits.toFixed(2) }} bits per hertz</span> ×
      <span>{{ +speed.mhz.toFixed(2) }} MHz</span> = <strong>{{ formatSpeed(speed.mbps) }}</strong> per direction
    </p>
    <dl>
      <div>
        <dt>Symbol rate</dt>
        <dd>{{ speed.symbols }}</dd>
      </div>
      <div>
        <dt>Coding</dt>
        <dd>{{ speed.coding }}</dd>
      </div>
      <div>
        <dt>{{ type === 'sfp' ? 'Host' : 'Cable' }}</dt>
        <dd>{{ speed.medium }}</dd>
      </div>
    </dl>

    <fieldset v-if="copper" class="hg-choice">
      <legend>Colors of the wires</legend>
      <label v-for="w in ['T568B', 'T568A']" :key="w" :class="{ active: w === wiring }">
        <input v-model="wiring" type="radio" name="wiring" :value="w" />{{ w }}
      </label>
    </fieldset>

    <template v-if="copper">
      <Rj45Connector v-model="active" :pins="(pins as any)" />
      <p class="current" aria-live="polite">
        <strong>Pin {{ activePin.number }}, {{ activePin.name }}</strong> ({{ (activePin as any).wire }}): {{ activePin.text }}
      </p>
    </template>

    <div class="ends"><span v-for="(end, i) in ends" :key="i">{{ end }}</span></div>
    <ol>
      <li v-for="pin in pins" :key="pin.number" :class="[pin.direction, pin.type, { active: copper && pin.number === active }]" @mouseenter="active = pin.number">
        <b>{{ pin.number }}</b>
        <span class="name">{{ pin.name }}</span>
        <span
          :class="['wire', { striped: pin.striped }]"
          :style="{ '--wire': pin.color }"
          role="img"
          :aria-label="[pin.wire, directions[pin.direction]].filter(Boolean).join(', ')"
          :title="[pin.wire, directions[pin.direction]].filter(Boolean).join(', ')"
        >
          <em v-if="arrows[pin.direction]">{{ arrows[pin.direction] }}</em>
        </span>
        <span class="text">{{ pin.text }}</span>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.hg-choice i {
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-right: 6px;
  border-radius: 50%;
}

.formula {
  margin: 8px 0;
  text-align: center;
}

.formula span {
  white-space: nowrap;
}

dl {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 8px;
  margin: 16px 0;
}

dl div {
  padding: 8px 12px;
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}

dt {
  font-size: 13px;
  color: var(--vp-c-text-2);
}

dd {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.current {
  margin: 8px 0 16px;
  text-align: center;
  font-size: 14px;
}

li.active {
  background: var(--vp-c-brand-soft);
}

.ends {
  display: grid;
  grid-template-columns: 124px 130px 1fr;
  gap: 12px;
  margin-top: 16px;
  font-size: 13px;
  font-weight: 600;
  color: var(--vp-c-text-2);
}

.ends span:last-child {
  grid-column: 3;
}

ol {
  margin: 4px 0 16px;
  padding: 0;
  list-style: none;
}

li {
  display: grid;
  grid-template-columns: 28px 84px 130px 1fr;
  gap: 12px;
  align-items: center;
  margin: 0;
  padding: 4px 0;
  border-bottom: 1px solid var(--vp-c-divider);
  font-size: 14px;
  line-height: 20px;
}

li b {
  border-radius: 6px;
  text-align: center;
  background: var(--vp-c-default-soft);
}

.name {
  font-weight: 600;
}

.text {
  color: var(--vp-c-text-2);
}

.wire {
  --wire: var(--vp-c-text-3);
  position: relative;
  height: 8px;
  border-radius: 4px;
  background: var(--wire);
}

li.data .wire {
  --wire: var(--vp-c-brand-1);
}

li.power .wire {
  --wire: var(--vp-c-red-1);
}

li.ground .wire {
  --wire: var(--vp-c-text-1);
}

.striped {
  background: repeating-linear-gradient(115deg, var(--wire) 0 8px, #fff 8px 16px);
  box-shadow: inset 0 0 0 1px var(--wire);
}

.none .wire {
  opacity: 0.35;
}

.wire em {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 24px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  font-style: normal;
  font-weight: 700;
  line-height: 20px;
  text-align: center;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  transform: translate(-50%, -50%);
}

@media (prefers-reduced-motion: no-preference) {
  .out em {
    animation: go 2.4s linear infinite;
  }

  .in em {
    animation: go 2.4s linear infinite reverse;
  }

  .both em {
    animation: go 1.6s ease-in-out infinite alternate;
  }

  .power em,
  .signal em {
    animation: none;
  }
}

@keyframes go {
  from {
    left: 12px;
  }

  to {
    left: calc(100% - 12px);
  }
}

@media (max-width: 640px) {
  .ends {
    grid-template-columns: 1fr 1fr;
  }

  .ends span:last-child {
    grid-column: 2;
    text-align: right;
  }

  li {
    grid-template-columns: 28px 84px 1fr;
  }

  .text {
    grid-column: 1 / -1;
  }
}
</style>
