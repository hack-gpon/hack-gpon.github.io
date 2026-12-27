<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  applySpeed,
  baseChecksum,
  checksumAddress,
  describeModule,
  hex,
  i2cCommands,
  isDiagnosticsDump,
  linuxModes,
  parseDump,
  sfpFields,
  sfpSpeeds
} from '../lib/sfpEeprom.js'
import LantiqEeprom from './LantiqEeprom.vue'

/**
 * Decoder of the EEPROM of a SFP module, and values to write for each speed: with a dump also the new checksum and
 * the changes.
 */
const groups = [...new Set(sfpSpeeds.map((s) => s.group))]
const selected = ref('2500BASE-X')
const speed = computed(() => sfpSpeeds.find((s) => s.id === selected.value)!)
const dump = ref('')
const bus = ref(0)

const parsed = computed<{ bytes?: number[]; error?: string }>(() => {
  if (!dump.value.trim()) return {}
  try {
    return { bytes: parseDump(dump.value) }
  } catch (e) {
    return { error: (e as Error).message }
  }
})
// a dump has the serial ID (0xA0) followed by the diagnostics (0xA2) from the byte 256, or only the diagnostics
const diagnosticsOnly = computed(() => isDiagnosticsDump(dump.value))
const bytes = computed(() => (diagnosticsOnly.value ? undefined : parsed.value.bytes?.slice(0, 256)))
const diagnostics = computed(() => (diagnosticsOnly.value ? parsed.value.bytes : parsed.value.bytes?.slice(256, 512)))
const tab = ref('A0')
const areas = computed(() => [
  ...(bytes.value ? [{ id: 'A0', name: 'A0: serial ID', bytes: bytes.value }] : []),
  ...(diagnostics.value?.length ? [{ id: 'A2', name: 'A2: diagnostics', bytes: diagnostics.value }] : [])
])
const tabs = computed(() => [...areas.value, { id: 'speed', name: 'Change the speed' }])
/** Decoded area, none when the tab is the one of the speed or there is no dump. */
const shown = computed(() => (tab.value === 'speed' ? undefined : (areas.value.find((a) => a.id === tab.value) ?? areas.value[0])))
const patched = computed(() => bytes.value && applySpeed(bytes.value, speed.value))
const info = computed(() => bytes.value && describeModule(bytes.value))
const badChecksum = computed(() => bytes.value && baseChecksum(bytes.value) !== bytes.value[checksumAddress])

const rows = computed(() => [
  ...sfpFields.map((field, i) => ({ ...field, value: hex(speed.value.values[i]) })),
  { address: checksumAddress, name: 'Checksum', value: patched.value ? hex(patched.value[checksumAddress]) : 'computed' }
])
const changed = (address: number) => !!bytes.value && bytes.value[address] !== patched.value![address]
const grid = computed(() => {
  const all = patched.value?.slice(0, 128) ?? []
  return Array.from({ length: Math.ceil(all.length / 16) }, (_, i) => all.slice(i * 16, i * 16 + 16))
})
const commands = computed(() => i2cCommands(speed.value, Math.max(0, Math.trunc(Number(bus.value) || 0)), bytes.value))

async function load(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const data = new Uint8Array(await file.slice(0, 65536).arrayBuffer())
  // a text dump saved to a file, or the binary of `ethtool -m <if> raw on`
  const text = data.every((b) => b === 9 || b === 10 || b === 13 || (b >= 32 && b < 127))
  dump.value = text ? new TextDecoder().decode(data) : [...data.slice(0, 512)].map(hex).join(' ').replace(/(.{47}) /g, '$1\n')
  input.value = ''
}

function example() {
  const b = Array(128).fill(0)
  const put = (at: number, values: number[]) => values.forEach((v, i) => (b[at + i] = v))
  const text = (s: string, size: number) => [...s.padEnd(size)].map((c) => c.charCodeAt(0))
  put(0, [0x03, 0x04, 0x01, 0, 0, 0, 0x02, 0, 0, 0, 0, 0x03, 0x0d, 0, 0x14, 0xc8])
  put(20, text('EXAMPLE', 16))
  put(40, text('GPON-STICK', 16))
  put(56, text('1.0', 4))
  b[checksumAddress] = baseChecksum(b)
  dump.value = b.map(hex).join(' ').replace(/(.{47}) /g, '$1\n')
}

function download() {
  const url = URL.createObjectURL(new Blob([Uint8Array.from(patched.value!)], { type: 'application/octet-stream' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `eeprom-${selected.value.replace(/[^\w.-]+/g, '-').replace(/-$/, '')}.bin`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url))
}
</script>

<template>
  <div class="sfp-eeprom">
    <label class="hg-dump">
      <span>Dump of the EEPROM</span>
      <textarea
        v-model="dump"
        class="form-control"
        rows="6"
        spellcheck="false"
        placeholder="Paste the output of: ethtool -m <interface> hex on, i2cdump, hexdump -C or xxd"
      />
    </label>
    <div class="actions">
      <label class="btn file">Open a file<input type="file" @change="load" /></label>
      <button type="button" class="btn" @click="example">Try an example</button>
      <button v-if="dump" type="button" class="btn" @click="dump = ''">Clear</button>
    </div>
    <p class="note">The dump is not sent anywhere: everything happens in the browser.</p>

    <p v-if="parsed.error" class="message error" role="alert">{{ parsed.error }}</p>
    <p v-if="badChecksum" class="message error" role="alert">
      The checksum of this dump is wrong: check that it is complete. Linux refuses a module with a wrong checksum.
    </p>
    <p v-if="info" class="message">
      <strong>{{ [info.vendor, info.model, info.revision].filter(Boolean).join(' ') || 'Unnamed module' }}</strong>
      <br />Linux sees: <strong>{{ linuxModes(bytes!).join(', ') || 'no speed' }}</strong>
    </p>

    <fieldset v-if="areas.length" class="hg-choice">
      <legend>Show</legend>
      <label v-for="t in tabs" :key="t.id" :class="{ active: t.id === (shown?.id ?? 'speed') }">
        <input type="radio" name="sfp-tab" :value="t.id" :checked="t.id === (shown?.id ?? 'speed')" @change="tab = t.id" />{{ t.name }}
      </label>
    </fieldset>
    <LantiqEeprom v-if="shown" type="eeprom-decoded" :area="shown.id" :bytes="shown.bytes" />

    <template v-else>
      <fieldset v-for="group in groups" :key="group" class="hg-choice">
        <legend>{{ group }}</legend>
        <label v-for="s in sfpSpeeds.filter((s) => s.group === group)" :key="s.id" :class="{ active: s.id === selected }">
          <input v-model="selected" type="radio" name="sfp-speed" :value="s.id" />{{ s.id }}
        </label>
      </fieldset>

      <p v-if="patched" class="message">
        Linux will see: <strong>{{ linuxModes(patched).join(', ') }}</strong>
      </p>
      <table>
        <thead>
          <tr>
            <th>Address</th>
            <th>Field</th>
            <th v-if="bytes">Now</th>
            <th>{{ selected }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.address" :class="{ changed: changed(row.address) }">
            <td><code>0x{{ hex(row.address) }}</code></td>
            <td>{{ row.name }}</td>
            <td v-if="bytes"><code>{{ hex(bytes[row.address]) }}</code></td>
            <td><code>{{ row.value }}</code></td>
          </tr>
        </tbody>
      </table>

      <template v-if="patched">
        <p class="caption">New EEPROM, the changed bytes are highlighted</p>
        <div class="grid" tabindex="0">
          <div v-for="(line, i) in grid" :key="i">
            <span class="offset">{{ hex(i * 16) }}</span>
            <span v-for="(b, j) in line" :key="j" :class="{ changed: changed(i * 16 + j) }">{{ hex(b) }}</span>
          </div>
        </div>
        <button type="button" class="btn" @click="download">Download the new EEPROM</button>
      </template>

      <label class="bus">
        <span>I2C bus of the SFP port</span>
        <input v-model="bus" class="form-control" type="number" min="0" />
      </label>
      <p v-if="!commands.length" class="message">The module already has these values: there is nothing to write.</p>
      <div v-else class="language-sh">
        <button title="Copy Code" class="copy" />
        <span class="lang">sh</span>
        <pre><code>{{ commands.join('\n') }}</code></pre>
      </div>
    </template>
  </div>
</template>

<style scoped>
.sfp-eeprom {
  margin: 16px 0;
}

.bus > span,
.caption {
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
}

.bus {
  display: block;
  margin-top: 16px;
}

.bus > span {
  display: block;
}

.file:focus-within {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.file input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.bus input {
  width: 96px;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.file {
  position: relative;
  font-size: 14px;
  cursor: pointer;
}

.note {
  margin: 8px 0 0;
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.message {
  padding: 12px 16px;
  border-radius: 8px;
  background: var(--vp-c-default-soft);
}

.message.error {
  background: var(--vp-c-danger-soft);
}

tr.changed td,
.grid .changed {
  background: var(--vp-c-green-soft);
}

.grid {
  margin-bottom: 12px;
  padding: 12px;
  overflow-x: auto;
  border-radius: 8px;
  background: var(--vp-code-block-bg);
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  line-height: 22px;
  white-space: nowrap;
}

.grid span {
  display: inline-block;
  padding: 0 4px;
  border-radius: 4px;
}

.grid .changed {
  font-weight: 700;
  color: var(--vp-c-green-1);
}

.grid .offset {
  margin-right: 8px;
  color: var(--vp-c-text-3);
}
</style>
