<script setup lang="ts">
import { computed, onMounted, ref, useId } from 'vue'
import { listPage, listUrl, parseIdentities, repository, searchIdentities } from '../lib/ontIdentities.js'

/** The identities of the original ONTs, read from the repository of Peter-Pon when the page opens. */
const id = useId()
const rows = ref<ReturnType<typeof parseIdentities>>([])
const state = ref<'loading' | 'ready' | 'error'>('loading')
const text = ref('')
const found = computed(() => searchIdentities(rows.value, text.value))

async function load() {
  state.value = 'loading'
  try {
    const response = await fetch(listUrl)
    if (!response.ok) throw new Error(String(response.status))
    rows.value = parseIdentities(await response.json())
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
}
onMounted(load)
</script>

<template>
  <div class="ont-identities">
    <p v-if="state === 'loading'" role="status">Loading the list from GitHub…</p>
    <p v-else-if="state === 'error'" role="alert">
      The list cannot be loaded now. <button type="button" class="btn" @click="load">Try again</button> or open it <a :href="listPage" target="_blank" rel="noreferrer">on GitHub</a>.
    </p>
    <template v-else>
      <div class="search">
        <label :for="id">Name, ISP or value</label>
        <input :id="id" v-model="text" class="form-control" type="search" placeholder="Huawei, Movistar…" />
        <span aria-live="polite"><b>{{ found.length }}</b> of {{ rows.length }}</span>
      </div>
      <div v-if="found.length" class="results" tabindex="0" role="region" aria-label="Identities of the original ONTs">
        <table>
          <thead>
            <tr>
              <th>ONT</th>
              <th>ISP</th>
              <th>Vendor ID</th>
              <th>Equipment ID</th>
              <th>Hardware version</th>
              <th>Software version</th>
              <th>OMCC version</th>
              <th>Port</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in found" :key="r.id">
              <td class="name">{{ r.label }}<small>{{ r.source }}</small></td>
              <td>{{ r.isps.join(', ') }}</td>
              <td><code v-if="r.vendor">{{ r.vendor }}</code></td>
              <td><code v-if="r.equipment">{{ r.equipment }}</code></td>
              <td><code v-if="r.hardware">{{ r.hardware }}</code></td>
              <td><code v-for="s in r.software" :key="s">{{ s }}</code></td>
              <td><code v-if="r.omcc">{{ r.omcc }}</code></td>
              <td>{{ r.port }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else>No ONT in the list matches.</p>
    </template>
    <p class="credits">
      Credits: <a :href="listPage" target="_blank" rel="noreferrer">list</a> of <a :href="repository" target="_blank" rel="noreferrer">Peter-Pon</a> and its contributors, licence GPL-2.0-only. Some entries come from <a href="https://github.com/Anime4000/RTL960x" target="_blank" rel="noreferrer">RTL960x</a>. Your browser reads it from GitHub, hack-gpon.org has no copy.
    </p>
  </div>
</template>

<style scoped>
.search {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.search label {
  font-weight: 500;
}

.search .form-control {
  flex: 1 1 180px;
  height: 38px;
  padding: 0 8px;
  font-family: inherit;
  font-size: 14px;
}

.results {
  max-height: 480px;
  margin-top: 12px;
  overflow: auto;
  border: 1px solid var(--vp-c-divider);
}

.results table {
  display: table;
  width: 100%;
  margin: 0;
  font-size: 13px;
  line-height: 1.4;
}

.results th,
.results td {
  padding: 5px 7px;
}

.results th {
  position: sticky;
  top: 0;
  z-index: 1;
}

.results code {
  display: table;
  font-size: 12px;
  white-space: nowrap;
}

.name {
  min-width: 170px;
}

.name small {
  display: block;
  color: var(--vp-c-text-2);
  overflow-wrap: anywhere;
}

.credits {
  font-size: 13px;
  color: var(--vp-c-text-2);
}
</style>
