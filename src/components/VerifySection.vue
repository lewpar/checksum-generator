<script setup lang="ts">
import { ref, computed } from 'vue'
import type { FileEntry } from '@/types'

const props = defineProps<{
  files: FileEntry[]
}>()

const input = ref('')
const result = ref<{ matched: boolean; message: string } | null>(null)

const hasFiles = computed(() => props.files.length > 0)

function verify() {
  const needle = input.value.trim().toLowerCase()
  if (!needle) {
    result.value = null
    return
  }

  for (const entry of props.files) {
    for (const [algo, hash] of Object.entries(entry.hashes)) {
      if (hash === needle) {
        result.value = {
          matched: true,
          message: `✓  Match — ${algo.toUpperCase()} of "${entry.name}"`,
        }
        return
      }
    }
  }

  result.value = {
    matched: false,
    message: '✗  No match found across any computed hash',
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter') verify()
}
</script>

<template>
  <div class="verify-section">
    <div class="verify-header">◎ &nbsp;Verify Hash</div>
    <div class="verify-body">
      <div class="verify-input-row">
        <input
          v-model="input"
          class="verify-input"
          type="text"
          placeholder="Paste a known hash to check against computed results…"
          :disabled="!hasFiles"
          @keydown="onKeydown"
        />
        <button class="verify-btn" :disabled="!hasFiles" @click="verify">Verify</button>
      </div>
      <div
        v-if="result"
        class="verify-result"
        :class="result.matched ? 'match' : 'no-match'"
      >
        {{ result.message }}
      </div>
    </div>
  </div>
</template>
