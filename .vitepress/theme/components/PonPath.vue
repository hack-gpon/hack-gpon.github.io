<script setup lang="ts">
/** The path operator, stick, router. The columns are at 1/6, 3/6 and 5/6 of the width. */
defineProps<{ fibre?: string; cable?: string; limit?: 'fibre' | 'cable' | '' }>()
</script>

<template>
  <div class="pon-path">
    <div class="end">
      <i><svg viewBox="0 0 24 24"><path d="M3 21h18M6 21V4h12v17M10 8h1M13 8h1M10 12h1M13 12h1M10 21v-5h4v5" /></svg></i>
      <b>Operator</b><small>OLT</small>
    </div>
    <div :class="['link', 'fibre', { limit: limit === 'fibre' }]"><span>{{ fibre ?? 'fibre' }}</span></div>
    <div class="end">
      <i><svg viewBox="0 0 24 24"><path d="M2 8h14v8H2zM16 10h6v4h-6M5 11h5M19 10v4" /></svg></i>
      <b>Stick</b><small>ONT</small>
    </div>
    <div :class="['link', { limit: limit === 'cable' }]"><span>{{ cable ?? 'SFP' }}</span></div>
    <div class="end">
      <i><svg viewBox="0 0 24 24"><path d="M3 13h18v7H3zM7 13V5M17 13V5M7 16.5h.01M11 16.5h6" /></svg></i>
      <b>Router</b><small>Ethernet</small>
    </div>
  </div>
</template>

<style scoped>
.pon-path {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr 1fr 1fr;
  position: relative;
}

.end {
  grid-row: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 20px;
}

.end:nth-child(1) {
  grid-column: 1 / 3;
}

.end:nth-child(3) {
  grid-column: 3 / 5;
}

.end:nth-child(5) {
  grid-column: 5 / 7;
}

.end small {
  font-size: 12px;
  color: var(--vp-c-text-2);
}

i {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  margin-bottom: 4px;
  border: 1.5px solid var(--vp-c-text-3);
  border-radius: 50%;
}

svg {
  width: 28px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.link {
  grid-row: 1;
  align-self: start;
  height: 29px;
  margin: 0 36px;
  border-bottom: 2px solid var(--vp-c-text-3);
  font-size: 13px;
  line-height: 20px;
  text-align: center;
  white-space: nowrap;
  color: var(--vp-c-text-2);
}

.link:nth-child(2) {
  grid-column: 2 / 4;
}

.link:nth-child(4) {
  grid-column: 4 / 6;
}

.link span {
  display: flex;
  justify-content: center;
}

.fibre {
  border-bottom: 5px double var(--vp-c-brand-1);
}

.limit {
  font-weight: 600;
  color: var(--vp-c-text-1);
}

@media (max-width: 640px) {
  i {
    width: 44px;
    height: 44px;
  }

  svg {
    width: 22px;
  }

  .link {
    height: 23px;
    margin: 0 26px;
    font-size: 11px;
  }
}
</style>
