<script setup lang="ts">
import PaintedScene from '@/art/PaintedScene.vue'
import { onMounted, onUnmounted, ref } from 'vue'
import type { MemberScene } from '@/lib/member-scenes'

defineProps<{ scene: MemberScene }>()
const region = ref<HTMLElement | null>(null)
const inView = ref(true)
const pageVisible = ref(!document.hidden)
let observer: IntersectionObserver | undefined
function visibility() { pageVisible.value = !document.hidden }
onMounted(() => {
  document.addEventListener('visibilitychange', visibility)
  if (region.value && typeof IntersectionObserver !== 'undefined') {
    observer = new IntersectionObserver(entries => { inView.value = entries[0]?.isIntersecting ?? false })
    observer.observe(region.value)
  }
})
onUnmounted(() => {
  document.removeEventListener('visibilitychange', visibility)
  observer?.disconnect()
})
</script>

<template>
  <div ref="region" class="workspace-atmosphere" aria-hidden="true" :data-paused="!pageVisible || !inView">
    <div class="scene-window">
      <div :key="scene" class="scene-plane">
        <PaintedScene :name="scene" :frame="[1584,528]"/>
        <span class="scene-effect"><i class="scene-spark"></i></span>
      </div>
    </div>
  </div>
</template>

<style src="./member-scenery.css"></style>
