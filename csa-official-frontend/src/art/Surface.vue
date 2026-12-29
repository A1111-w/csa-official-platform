<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { dimensions, surfaceImage } from './surfaces'

const props = defineProps<{ name: string, label?: string, lazy?: boolean, retryOn?: number | null }>()
const emit = defineEmits<{ready: [canvas: HTMLCanvasElement], failed: []}>()
const canvas = ref<HTMLCanvasElement>()
const size = computed(() => dimensions(props.name))
let observer: IntersectionObserver | undefined
let serial = 0

async function draw() {
  const node = canvas.value
  if (!node) return
  const id = ++serial
  if(node.dataset.drawn)node.getContext('2d')?.clearRect(0,0,node.width,node.height)
  delete node.dataset.drawn
  delete node.dataset.missing
  try {
    const art = await surfaceImage(props.name,props.lazy ? 'low' : 'high')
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
function recover() {
  if(canvas.value?.dataset.missing)void draw()
}
watch(() => props.retryOn, recover)
onMounted(() => {
  window.addEventListener('online',recover)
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
  window.removeEventListener('online',recover)
  observer?.disconnect()
})
</script>
<template>
  <canvas ref="canvas" class="csa-surface" :width="size[0]" :height="size[1]" :data-surface="name" aria-hidden="true" />
</template>
<style>
.csa-surface { display:block; width:100%; height:100%; pointer-events:none; }
</style>
