<script setup lang="ts">
import { computed, ref } from 'vue'
import { pinUse, serialSticks, serialWires, sfpPins } from '../lib/sfpSerial.js'

/**
 * Wiring of the serial console of a stick: pins of the SFP connector and where each wire goes.
 * With `name` it is the drawing for the page of that stick, otherwise the stick can be chosen.
 */
const props = defineProps<{ name?: string }>()
const selected = ref(props.name ?? 'Huawei MA5671A')
const stick = computed(() => serialSticks.find((s) => s.name === selected.value)!)
const wires = computed(() => serialWires(stick.value))
// the page has a table for RX and TX: the drawing only shows where the serial is, not to contradict it
const neutral = computed(() => !!props.name && stick.value.table)
const uses = computed<Record<string, string>>(() => ({
  rx: neutral.value ? 'serial' : 'to RX',
  tx: neutral.value ? 'serial' : 'to TX',
  ground: 'GND',
  power: '3.3 V'
}))
const label = computed(() =>
  neutral.value
    ? `Serial console on pins ${stick.value.rx} and ${stick.value.tx}, ground on pins 10 and 14, 3.3 V on pins 15 and 16`
    : wires.value.map((w) => `${w.from}: ${w.to}`).join(', ')
)
const rows = [sfpPins.slice(0, 10), sfpPins.slice(10)]
</script>

<template>
  <div class="sfp-serial">
    <label v-if="!name" class="stick">
      <span>Stick</span>
      <select v-model="selected" class="form-control">
        <option v-for="s in serialSticks" :key="s.name">{{ s.name }}</option>
      </select>
    </label>

    <template v-if="name">
      <p v-if="stick.access === 'pads'" class="message">The console is on pads of the PCB: the SFP connector is only used to power the stick.</p>
      <p v-else-if="stick.access === 'bridge'" class="message">These pins carry the console only after bridging the points on the PCB.</p>
    </template>
    <p v-else-if="stick.access === 'pads'" class="message">
      The console is on pads of the PCB, not on the SFP connector: their position is on the <a :href="stick.link + '/#serial'">page of the stick</a>. The
      connector is only used to power it.
    </p>
    <p v-else-if="stick.access === 'bridge'" class="message">
      Two points of the PCB must be bridged first, or the pins are not connected: see the <a :href="stick.link + '/#serial'">page of the stick</a>.
    </p>
    <p v-if="stick.reported" class="message">
      Pins 2 and 7 are reported by the <a href="https://github.com/tomav/gpon-sfp-serial-console">GPON SFP Serial Console</a> guide{{
        stick.access === 'pads' ? ' too' : ''
      }}, not confirmed here.
    </p>

    <div class="pins" role="img" :aria-label="label">
      <div v-for="(row, i) in rows" :key="i" class="row">
        <div v-for="pin in row" :key="pin.number" :class="['pin', pinUse(stick, pin.number), { neutral }]">
          <strong>{{ pin.number }}</strong>
          <span>{{ pin.name }}</span>
          <em>{{ uses[pinUse(stick, pin.number) ?? ''] }}</em>
        </div>
      </div>
    </div>
    <p class="note">
      The rows are only in order of number: on the breakout boards follow the numbers printed near the headers.
      <template v-if="name">{{ neutral || stick.access === 'pads' ? '' : '"to RX" and "to TX" are the pins of the adapter.' }} How to connect it: <a href="/ttl-uart-adapter/">TTL UART adapter</a>.</template>
    </p>

    <table v-if="!name">
      <thead>
        <tr>
          <th>Wire</th>
          <th>Stick</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="wire in wires" :key="wire.type">
          <td>{{ wire.from }}</td>
          <td>{{ wire.to }}</td>
        </tr>
      </tbody>
    </table>
    <p v-if="stick.unsure && !name">The direction is not certain: if nothing appears swap RX and TX.</p>
    <p v-if="!name">Settings of the terminal: <strong>115200 8-N-1</strong>, no flow control. More details on the page of the <a :href="stick.link + '/'">{{ stick.name }}</a>.</p>
  </div>
</template>

<style scoped>
.stick span {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
}

.stick select {
  max-width: 320px;
}

.message {
  padding: 12px 16px;
  border-radius: 8px;
  background: var(--vp-c-default-soft);
}

.pins {
  display: grid;
  gap: 8px;
  margin-top: 16px;
}

.row {
  display: grid;
  grid-template-columns: repeat(10, minmax(0, 1fr));
  gap: 4px;
}

.pin {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 6px 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  line-height: 1.4;
  color: var(--vp-c-text-2);
}

.pin span {
  font-size: 10px;
}

.pin em {
  min-height: 16px;
  font-size: 11px;
  font-style: normal;
  font-weight: 600;
}

.pin.rx {
  color: var(--vp-c-green-1);
  border-color: var(--vp-c-green-1);
  background: var(--vp-c-green-soft);
}

.pin.tx {
  color: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.pin.neutral.rx,
.pin.neutral.tx {
  color: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.pin.power {
  color: var(--vp-c-red-1);
  border-color: var(--vp-c-red-1);
  background: var(--vp-c-red-soft);
}

.pin.ground {
  color: var(--vp-c-text-1);
  border-color: var(--vp-c-text-2);
  background: var(--vp-c-default-soft);
}

.note {
  margin: 8px 0 16px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}

@media (max-width: 640px) {
  .row {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}
</style>
