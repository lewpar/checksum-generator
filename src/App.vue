<script setup lang="ts">
import { ref, watch } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'
import DropZone from '@/components/DropZone.vue'
import AlgoToggles from '@/components/AlgoToggles.vue'
import FileCard from '@/components/FileCard.vue'
import VerifySection from '@/components/VerifySection.vue'
import type { Algo, FileEntry } from '@/types'
import { computeHash } from '@/utils/hashes'

const activeAlgos = ref<Set<Algo>>(new Set<Algo>(['md5', 'sha1', 'sha256']))
const files = ref<FileEntry[]>([])
const progresses = ref<Record<string, number>>({})
const verifyKey = ref(0) // bump to reset verify section on clear/reload

// Global copy state
const globalCopied = ref(false)

async function recomputeAllHashes() {
  for (const entry of files.value) {
    if (!entry.buffer) continue
    // set computing progress
    progresses.value[entry.id] = 65
    const algosToCompute = [...activeAlgos.value].filter((a) => !entry.hashes[a])
    if (algosToCompute.length === 0) {
      progresses.value[entry.id] = 100
      continue
    }
    await Promise.all(
      algosToCompute.map(async (algo) => {
        entry.hashes[algo] = await computeHash(algo, entry.buffer!)
      }),
    )
    progresses.value[entry.id] = 100
  }
}

watch(
  activeAlgos,
  async (newSet, oldSet) => {
    if (!files.value.length) return
    // If user disabled all algos, do nothing (but keep UI consistent)
    if (newSet.size === 0) return
    // Only recompute if new algos were added; removals are handled reactively via activeAlgos prop
    // But we still want to compute missing hashes
    await recomputeAllHashes()
  },
  { deep: false },
)

async function handleFiles(incoming: File[]) {
  if (!incoming.length) return
  if (activeAlgos.value.size === 0) {
    alert('Enable at least one algorithm first.')
    return
  }

  // Reset state
  files.value = []
  progresses.value = {}
  verifyKey.value++

  // Need to allow Vue to clear DOM before re-adding
  await new Promise<void>((r) => setTimeout(r, 0))

  for (const file of incoming) {
    const id = 'card-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8)
    const entry: FileEntry = {
      id,
      name: file.name,
      size: file.size,
      buffer: null,
      hashes: {},
    }
    files.value.push(entry)
    progresses.value[id] = 5

    // Slight delay to show initial bar animation
    setTimeout(() => {
      if (progresses.value[id] === 5) progresses.value[id] = 65
    }, 40)

    entry.buffer = await file.arrayBuffer()

    await Promise.all(
      [...activeAlgos.value].map(async (algo) => {
        entry.hashes[algo] = await computeHash(algo, entry.buffer!)
      }),
    )

    progresses.value[id] = 100
    // Force reactivity for nested hashes object
    files.value = [...files.value]
  }
}

async function copyAllHashes() {
  if (!files.value.length) return
  const blocks = files.value.map((entry) => {
    const lines = [`File: ${entry.name}`]
    for (const algo of activeAlgos.value) {
      const hash = entry.hashes[algo]
      if (hash) lines.push(`${algo.toUpperCase().padEnd(8)} ${hash}`)
    }
    return lines.join('\n')
  })
  await navigator.clipboard.writeText(blocks.join('\n\n'))
  globalCopied.value = true
  setTimeout(() => (globalCopied.value = false), 1800)
}

function clearAll() {
  files.value = []
  progresses.value = {}
  verifyKey.value++
}
</script>

<template>
  <div class="shell">
    <AppHeader />

    <DropZone @files="handleFiles" />

    <AlgoToggles v-model="activeAlgos" />

    <div v-if="files.length" id="results">
      <div class="results-header">
        <span class="section-label" style="margin: 0">// computed hashes</span>
        <div class="result-actions">
          <button class="action-btn" @click="copyAllHashes">
            {{ globalCopied ? '✓ copied' : 'copy all' }}
          </button>
          <button class="action-btn danger" @click="clearAll">clear</button>
        </div>
      </div>

      <div id="cards">
        <FileCard
          v-for="entry in files"
          :key="entry.id"
          :entry="entry"
          :active-algos="activeAlgos"
          :progress="progresses[entry.id] ?? 0"
        />
      </div>

      <VerifySection :key="verifyKey" :files="files" />
    </div>

    <AppFooter />
  </div>
</template>
