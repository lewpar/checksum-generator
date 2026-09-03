<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  files: [File[]]
}>()

const isDragOver = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)

function onDragOver(e: DragEvent) {
  e.preventDefault()
  isDragOver.value = true
}

function onDragLeave() {
  isDragOver.value = false
}

function onDrop(e: DragEvent) {
  e.preventDefault()
  isDragOver.value = false
  if (e.dataTransfer?.files) {
    emit('files', [...e.dataTransfer.files])
  }
}

function onClick() {
  fileInputRef.value?.click()
}

function onBrowseClick(e: Event) {
  e.stopPropagation()
  fileInputRef.value?.click()
}

function onFileChange(e: Event) {
  const target = e.target as HTMLInputElement
  if (target.files) {
    emit('files', [...target.files])
    target.value = ''
  }
}
</script>

<template>
  <div
    class="drop-zone"
    :class="{ 'drag-over': isDragOver }"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
    @click="onClick"
  >
    <span class="drop-icon">⬡</span>
    <p class="drop-main">Drop files here to generate hashes</p>
    <p class="drop-sub">Multiple files supported — nothing leaves your device</p>
    <button class="browse-btn" @click="onBrowseClick">Browse files</button>
    <input ref="fileInputRef" type="file" multiple style="display: none" @change="onFileChange" />
  </div>
</template>
