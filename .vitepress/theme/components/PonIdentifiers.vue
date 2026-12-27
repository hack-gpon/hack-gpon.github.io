<script setup lang="ts">
import PonFigure from './PonFigure.vue'

/** Example of an ONU with its T-CONTs and its GEM ports, each one inside the other. */
defineProps<{ caption?: string }>()
const tconts = [
  {
    name: 'TC0', alloc: 256, speed: '10 Mbps', color: 1,
    ports: [{ id: 256, vlan: 10, use: 'HSI' }, { id: 257, vlan: 11, use: 'Data' }, { id: 258, vlan: 888, use: 'IPTV' }]
  },
  { name: 'TC1', alloc: 257, speed: '2 Mbps', color: 2, ports: [{ id: 259, vlan: 20, use: 'VoIP_1' }, { id: 260, vlan: 21, use: 'VoIP_2' }] }
]
</script>

<template>
  <PonFigure :caption="caption">
    <div class="onu">
      <div class="head"><b>ONU</b><span class="id">ONU-ID <b>12</b></span></div>
      <div v-for="t in tconts" :key="t.name" :class="['tcont', `onu${t.color}`]">
        <div class="head">
          <b>T-CONT {{ t.name }}</b><span class="id">Alloc-ID <b>{{ t.alloc }}</b></span><span class="speed">{{ t.speed }}</span>
        </div>
        <div class="ports">
          <div v-for="p in t.ports" :key="p.id" class="port">
            <span>VLAN {{ p.vlan }}: {{ p.use }}</span><span class="id">GEM Port-ID <b>{{ p.id }}</b></span>
          </div>
        </div>
      </div>
    </div>
    <p>The ONU is identified by the ONU-ID, the T-CONT by the Alloc-ID and the GEM port by the GEM Port-ID. The bandwidth is given to the T-CONT, and its GEM ports share it.</p>
  </PonFigure>
</template>

<style scoped>
.onu {
  max-width: 520px;
  margin: 0 auto;
  padding: 12px;
  border: 2px solid var(--vp-c-text-3);
  border-radius: 10px;
  font-size: 14px;
  line-height: 22px;
  background: var(--vp-c-bg-soft);
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
}

.id {
  padding: 0 8px;
  border: 1px solid var(--onu, var(--vp-c-text-3));
  border-radius: 12px;
  font-size: 13px;
  background: var(--vp-c-bg);
}

.speed {
  margin-left: auto;
}

.tcont {
  margin-top: 12px;
  padding: 10px;
  border: 2px solid var(--onu);
  border-radius: 8px;
  background: var(--vp-c-bg);
}

.port {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 12px;
  margin-top: 6px;
  padding: 5px 8px;
  border-left: 4px solid var(--onu);
  border-radius: 4px;
  background: var(--vp-c-bg-soft);
}
</style>
