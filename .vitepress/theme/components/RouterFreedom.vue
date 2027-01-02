<script setup lang="ts">
import { MAP_URL } from '../lib/routerFreedom.js'
import { data } from '../lib/routerFreedom.data'

const labels = {
  free: '🟢 Free choice',
  limited: '🟡 With limits',
  none: '🔴 Not guaranteed',
  unknown: 'See the map'
}
</script>

<template>
  <template v-if="data.countries.length">
    <table>
      <thead>
        <tr>
          <th>Country</th>
          <th>Details</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="country in data.countries" :key="country.name">
          <td>
            <a v-if="country.regulator" :href="country.regulator" target="_blank" rel="noreferrer">{{ country.name }}</a>
            <template v-else>{{ country.name }}</template>
            <span class="status">{{ labels[country.status] }}</span>
          </td>
          <td>
            <template v-for="(part, i) in country.note" :key="i">
              <a v-if="part.url" :href="part.url" target="_blank" rel="noreferrer">{{ part.text }}</a>
              <template v-else>{{ part.text }}</template>
            </template>
            <p v-if="country.siteNote.length" class="site-note">
              <strong>Note of hack-gpon: </strong>
              <template v-for="(part, i) in country.siteNote" :key="i">
                <a v-if="part.url" :href="part.url" target="_blank" rel="noreferrer">{{ part.text }}</a>
                <template v-else>{{ part.text }}</template>
              </template>
            </p>
          </td>
        </tr>
      </tbody>
    </table>
    <p class="source">
      Source: <a :href="MAP_URL" target="_blank" rel="noreferrer">Router Freedom Tracker</a> of the FSFE
      (CC0)<template v-if="data.updated">, data last changed on {{ data.updated }}</template>. The name of each country links to its regulator.
    </p>
  </template>
  <p v-else>
    The list of the countries is not available now: see the
    <a :href="MAP_URL" target="_blank" rel="noreferrer">Router Freedom Tracker</a> of the FSFE.
  </p>
</template>

<style scoped>
.status {
  display: block;
  font-size: 13px;
  white-space: nowrap;
}
.site-note {
  margin: 8px 0 0;
  line-height: inherit;
}
.source {
  font-size: 14px;
  color: var(--vp-c-text-2);
}
</style>
