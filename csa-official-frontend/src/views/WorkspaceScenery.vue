<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import type { MemberScene } from '@/lib/member-scenes'

const props = defineProps<{ scene: MemberScene }>()
const artwork = import.meta.glob<string>('../assets/member-sky/*.webp', { eager: true, import: 'default' })
function source(width: number) { return artwork['../assets/member-sky/' + props.scene + '-' + width + '.webp'] }
const compact = computed(() => source(792))
const large = computed(() => source(1584))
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
        <picture>
          <source media="(max-width: 700px)" :srcset="compact" />
          <img :src="large" alt="" width="1584" height="528" decoding="sync" fetchpriority="high" />
        </picture>
        <span class="scene-effect"><i class="scene-spark"></i></span>
      </div>
    </div>
  </div>
</template>

<style src="./member-scenery.css"></style>
