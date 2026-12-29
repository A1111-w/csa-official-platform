<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { dimensions, loadSurface } from './surfaces'

const props = defineProps<{ name: string, label?: string, lazy?: boolean }>()
const emit = defineEmits<{ready: [canvas: HTMLCanvasElement], failed: []}>()
const canvas = ref<HTMLCanvasElement>()
const size = computed(() => dimensions(props.name))
let observer: IntersectionObserver | undefined
let serial = 0

async function draw() {
  const node = canvas.value
  if (!node) return
  const id = ++serial
  delete node.dataset.drawn
  delete node.dataset.missing
  try {
    const art = await loadSurface(props.name, draft => {
      if (serial === id && node === canvas.value) {
        node.getContext('2d')?.drawImage(draft,0,0,node.width,node.height)
      }
    })
    if (serial !== id || node !== canvas.value) return
    const g = node.getContext('2d')
    if (!g) return
    g.clearRect(0,0,node.width,node.height)
    g.drawImage(art,0,0)
    node.dataset.drawn = props.label || props.name.split('/').pop()!
    emit('ready',node)
  } catch {
    if (serial !== id || node !== canvas.value) return
    node.dataset.missing = 'true'
    emit('failed')
  }
}
watch(() => props.name, () => {
  if (!observer) void draw()
}, {flush:'post'})
onMounted(() => {
  if (props.lazy && typeof IntersectionObserver !== 'undefined') {
    observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      observer?.disconnect()
      observer = undefined
      void draw()
    },{rootMargin:'240px'})
    observer.observe(canvas.value!)
  } else void draw()
})
onBeforeUnmount(() => {
  serial++
  observer?.disconnect()
})
</script>
<template>
  <canvas ref="canvas" class="csa-surface" :width="size[0]" :height="size[1]" :data-surface="name" aria-hidden="true" />
</template>
<style>
.csa-surface { display:block; width:100%; height:100%; pointer-events:none; }
</style>
