<script setup lang="ts">
import { ref } from 'vue'
import type { Algo, FileEntry } from '@/types'
import { formatSize } from '@/utils/hashes'

const props = defineProps<{
  entry: FileEntry
  activeAlgos: Set<Algo>
  progress: number
}>()

const copiedAlgo = ref<Algo | null>(null)
const copiedAll = ref(false)

async function copyHash(algo: Algo) {
  const hash = props.entry.hashes[algo]
  if (!hash) return
  await navigator.clipboard.writeText(hash)
  copiedAlgo.value = algo
  setTimeout(() => (copiedAlgo.value = null), 1500)
}

async function copyAll() {
  const lines = [`File: ${props.entry.name}`]
  for (const algo of props.activeAlgos) {
    const hash = props.entry.hashes[algo]
    if (hash) lines.push(`${algo.toUpperCase().padEnd(8)} ${hash}`)
  }
  await navigator.clipboard.writeText(lines.join('\n'))
  copiedAll.value = true
  setTimeout(() => (copiedAll.value = false), 1800)
}

defineExpose({ copyAll })
</script>

<template>
  <div class="file-card" :id="entry.id">
    <div class="progress-bar-wrap">
      <div
        class="progress-bar"
        :style="{ width: progress + '%', opacity: progress === 100 ? '0' : '1' }"
      ></div>
    </div>

    <div class="file-meta">
      <span class="file-icon">▤</span>
      <span class="file-name" :title="entry.name">{{ entry.name }}</span>
      <span class="file-size">{{ formatSize(entry.size) }}</span>
      <button class="copy-all-btn" :class="{ copied: copiedAll }" @click="copyAll">
        {{ copiedAll ? '✓ copied' : 'copy all' }}
      </button>
    </div>

    <div v-for="algo in activeAlgos" :key="algo" class="hash-row">
      <span class="hash-algo" :class="algo">{{ algo.toUpperCase() }}</span>
      <span class="hash-value" :class="{ computing: !entry.hashes[algo] }">
        {{ entry.hashes[algo] ?? 'computing…' }}
      </span>
      <button
        class="copy-btn"
        :class="{ copied: copiedAlgo === algo }"
        :disabled="!entry.hashes[algo]"
        @click="copyHash(algo)"
      >
        {{ copiedAlgo === algo ? '✓' : '⧉' }}
      </button>
    </div>
  </div>
</template>
