<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = defineProps<{ name: string; src?: string }>()
const failed = ref(false)
watch(() => props.src, () => { failed.value = false })
const pattern = computed(() => {
  let seed = 2166136261
  for (const char of props.name) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619) >>> 0
  const hue = [160, 208, 252, 286, 18][seed % 5]
  const half = Array.from({ length: 15 }, () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return (seed >>> 30) > 1
  })
  half[7] = true
  return { hue, cells: Array.from({ length: 25 }, (_, i) => half[Math.floor(i / 5) * 3 + Math.min(i % 5, 4 - i % 5)]) }
})
</script>
<template>
  <span class="member-avatar" aria-hidden="true" :style="{ '--avatar-hue': pattern.hue }">
    <img v-if="src && !failed" :src="src" alt="" @error="failed = true" />
    <span v-else class="identicon"><i v-for="(on, i) in pattern.cells" :key="i" :class="{ on }" /></span>
  </span>
</template>
