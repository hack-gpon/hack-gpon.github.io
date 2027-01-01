<script setup lang="ts">
import { computed, reactive, ref, useSlots } from 'vue'
import { ONT_PASSWORD_VARIANTS, ontPassword } from '../lib/ontPassword.js'

/**
 * Default-credential generator for ONTs whose password is derived from a public
 * identifier. The `variant` selects the algorithm and the input fields from
 * ontPassword.js. If a default slot is provided (the original Python script),
 * the component shows a "Generator" / "Original script" tab switch.
 */
const props = defineProps<{
  variant: string
  /** Language of the script in the default slot, to label its tab. */
  scriptLang?: 'python' | 'bash'
}>()

const variant = computed(() => ONT_PASSWORD_VARIANTS[props.variant])
const slots = useSlots()
const hasScript = computed(() => !!slots.default)
const scriptLabel = computed(() =>
  props.scriptLang === 'python' ? 'Script Python'
    : props.scriptLang === 'bash' ? 'Script Bash'
    : 'Script'
)
const tab = ref<'generator' | 'script'>('generator')

const values = reactive<Record<string, string>>({})
const results = ref<{ label: string; value: string }[]>([])
const validated = ref(false)

function generate(event: Event) {
  validated.value = true
  if (!(event.target as HTMLFormElement).checkValidity()) return
  results.value = ontPassword(props.variant, { ...values })
}
</script>

<template>
  <div v-if="variant" class="ont-password">
    <div v-if="hasScript" class="ont-password-tabs" role="tablist">
      <button
        type="button"
        role="tab"
        :aria-selected="tab === 'generator'"
        :class="{ active: tab === 'generator' }"
        @click="tab = 'generator'"
      >
        Generator
      </button>
      <button
        type="button"
        role="tab"
        :aria-selected="tab === 'script'"
        :class="{ active: tab === 'script' }"
        @click="tab = 'script'"
      >
        {{ scriptLabel }}
      </button>
    </div>

    <form
      v-show="tab === 'generator'"
      class="hg-form"
      :class="{ validated }"
      novalidate
      @submit.prevent="generate"
    >
      <label v-for="field in variant.fields" :key="field.name">
        <span>{{ field.label }}</span>
        <input
          v-model="values[field.name]"
          type="text"
          :placeholder="field.placeholder"
          :pattern="field.pattern"
          required
        />
        <small class="invalid">{{ field.invalid }}</small>
      </label>

      <div class="actions">
        <button type="submit" class="btn btn-primary">Generate!</button>
      </div>

      <label v-for="row in results" :key="row.label">
        <span>{{ row.label }}</span>
        <input :value="row.value" type="text" readonly />
      </label>
    </form>

    <div v-show="tab === 'script'" class="ont-password-script">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.ont-password-tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 12px;
}

.ont-password-tabs button {
  padding: 6px 14px;
  border: 1px solid var(--vp-c-divider);
  border-bottom: none;
  border-radius: 8px 8px 0 0;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 0.85em;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.25s, background-color 0.25s;
}

.ont-password-tabs button.active {
  color: var(--vp-c-brand-1);
  background: var(--vp-c-bg);
  border-color: var(--vp-c-brand-1);
}

.ont-password-script :deep(div[class*='language-']) {
  margin: 0;
}
</style>
