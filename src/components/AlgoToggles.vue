<script setup lang="ts">
import type { Algo } from '@/types'
import { ALGO_META, ALL_ALGOS } from '@/types'

const props = defineProps<{
  modelValue: Set<Algo>
}>()

const emit = defineEmits<{
  'update:modelValue': [Set<Algo>]
}>()

function toggle(algo: Algo) {
  const next = new Set(props.modelValue)
  if (next.has(algo)) next.delete(algo)
  else next.add(algo)
  emit('update:modelValue', next)
}
</script>

<template>
  <div class="algo-section">
    <p class="section-label">Algorithms</p>
    <div class="algo-group-row">
      <label
        v-for="algo in ALL_ALGOS"
        :key="algo"
        class="algo-toggle"
        :class="{ active: modelValue.has(algo) }"
        @click.prevent="toggle(algo)"
      >
        <input type="checkbox" :checked="modelValue.has(algo)" tabindex="-1" />
        <span class="dot"></span>
        <span class="label">{{ ALGO_META[algo]!.label }}</span>
        <span v-if="ALGO_META[algo]!.note" class="note">{{ ALGO_META[algo]!.note }}</span>
      </label>
    </div>
  </div>
</template>
