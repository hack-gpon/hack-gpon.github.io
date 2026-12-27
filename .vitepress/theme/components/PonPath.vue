<script setup lang="ts">
/** The path from the operator to the computer: columns with the same width, with a link between each one and the next. */
withDefaults(
  defineProps<{
    nodes?: ('operator' | 'ont' | 'router' | 'computer' | 'room')[]
    /** Texts over and under each link. */
    links?: string[][]
  }>(),
  { nodes: () => ['operator', 'ont', 'router'], links: () => [['fibre'], ['Ethernet']] }
)

const ends = {
  operator: { name: 'Operator', icon: 'M3 21h18M6 21V4h12v17M10 8h1M13 8h1M10 12h1M13 12h1M10 21v-5h4v5' },
  ont: { name: 'ONT', icon: 'M2 8h14v8H2zM16 10h6v4h-6M5 11h5M19 10v4' },
  router: { name: 'Router', icon: 'M3 13h18v7H3zM7 13V5M17 13V5M7 16.5h.01M11 16.5h6' },
  room: { name: 'Room', icon: 'M4 20V10l8-6 8 6v10zM8.5 13.5a5 5 0 0 1 7 0M12 16.5h.01' },
  computer: { name: 'Computer', icon: 'M3 4h18v12H3zM8 20h8M12 16v4' }
}
</script>

<template>
  <div class="pon-path" :style="{ gridTemplateColumns: `repeat(${nodes.length}, minmax(0, 1fr))` }">
    <div v-for="(node, i) in nodes" :key="node" class="end">
      <div v-if="i" :class="['link', { fibre: nodes[i - 1] === 'operator' || node === 'room' }]">
        <span v-for="text in links[i - 1]" :key="text">{{ text }}</span>
      </div>
      <i><svg viewBox="0 0 24 24"><path :d="ends[node].icon" /></svg></i>
      <b>{{ ends[node].name }}</b>
    </div>
  </div>
</template>

<style scoped>
.pon-path {
  --icon: 56px;
  display: grid;
}

.end {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  font-size: 15px;
  line-height: 20px;
}

i {
  display: grid;
  place-items: center;
  width: var(--icon);
  height: var(--icon);
  margin-bottom: 4px;
  border: 1.5px solid var(--vp-c-text-3);
  border-radius: 50%;
}

svg {
  width: 50%;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* from the circle of the previous column to the one of this column */
.link {
  position: absolute;
  top: 0;
  right: calc(50% + var(--icon) / 2 + 6px);
  left: calc(-50% + var(--icon) / 2 + 6px);
  height: var(--icon);
  font-size: 13px;
  line-height: 18px;
  white-space: nowrap;
  color: var(--vp-c-text-2);
}

.link::before {
  content: '';
  position: absolute;
  inset: calc(50% - 1px) 0 auto;
  border-top: 2px solid var(--vp-c-text-3);
}

.fibre::before {
  inset: calc(50% - 2.5px) 0 auto;
  border-top: 5px double var(--vp-c-brand-1);
}

.link span {
  position: absolute;
  bottom: calc(50% + 4px);
  left: 50%;
  transform: translateX(-50%);
}

.link span + span {
  top: calc(50% + 4px);
  bottom: auto;
}

@media (max-width: 640px) {
  .pon-path {
    --icon: 32px;
  }

  .end {
    font-size: 13px;
  }

  .link {
    right: calc(50% + var(--icon) / 2 + 2px);
    left: calc(-50% + var(--icon) / 2 + 2px);
    font-size: 10.5px;
  }
}
</style>
