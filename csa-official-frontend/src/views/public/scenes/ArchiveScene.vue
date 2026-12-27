<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import impactUrl from '../../../assets/scenes/archive-impact.webp'
import wUrl from '../../../assets/scenes/archive-w.webp'
import surfaceUrl from '../../../assets/scenes/archive-surface.webp'
import reassemblyUrl from '../../../assets/scenes/archive-reassembly.webp'
import { createArchiveRenderer, crop } from './archive-renderer'
import { phaseAt, story } from './archive-story'

const props = defineProps<{ active: boolean }>()
const panorama = `${import.meta.env.BASE_URL}brand/csa-optical-archive.webp`
const photo = ref<HTMLImageElement>()
const canvas = ref<HTMLCanvasElement>()
const phase = ref('quiet')
const playback = ref('loading')
let painter: ReturnType<typeof createArchiveRenderer> | undefined
let ctx: CanvasRenderingContext2D | null = null
let frame = 0, elapsed = 0, last = 0
let clock: Animation | undefined, size: ResizeObserver | undefined, preference: MediaQueryList | undefined
let disposed = false

function paint(time: number) {
  const el = canvas.value
  if (!el || !ctx || !painter) return
  ctx.setTransform(1,0,0,1,0,0)
  ctx.clearRect(0,0,el.width,el.height)
  ctx.scale(el.width / crop.w, el.height / crop.h)
  ctx.translate(-crop.x,-crop.y)
  painter(ctx,time)
  phase.value = phaseAt(time)
}
function resize() {
  const el = canvas.value
  if (!el) return
  const density = Math.min(window.devicePixelRatio || 1, 2)
  el.width = Math.max(1, Math.round(el.clientWidth * density))
  el.height = Math.max(1, Math.round(el.clientHeight * density))
  paint(preference?.matches ? story.still : elapsed)
}
function advance(stamp: number) {
  // The browser clock can be paused without losing the time since impact.
  const nativeTime = clock?.currentTime
  elapsed = (typeof nativeTime === 'number' ? nativeTime / 1000 : elapsed + Math.max(0,stamp-last)/1000) % story.period
  last = stamp
  paint(elapsed)
  frame = requestAnimationFrame(advance)
}
function synchronize() {
  if (frame) cancelAnimationFrame(frame)
  frame = 0
  if (!painter) return
  if (preference?.matches) {
    clock?.cancel(); clock = undefined
    playback.value = 'still'
    paint(story.still)
    return
  }
  if (!props.active) {
    clock?.pause()
    playback.value = 'paused'
    return
  }
  if (!clock && canvas.value?.animate) {
    clock = canvas.value.animate([], { duration: story.period * 1000, iterations: Infinity })
    clock.currentTime = elapsed * 1000
  }
  clock?.play()
  last = performance.now()
  playback.value = 'running'
  frame = requestAnimationFrame(advance)
}
async function imageAt(url: string) {
  const image = new Image()
  image.src = url
  await image.decode()
  return image
}
onMounted(async () => {
  if (!photo.value || !canvas.value || typeof CanvasRenderingContext2D === 'undefined') return
  ctx = canvas.value.getContext('2d')
  if (!ctx) return
  preference = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  preference?.addEventListener('change', synchronize)
  if (typeof ResizeObserver !== 'undefined') {
    size = new ResizeObserver(resize); size.observe(canvas.value)
  } else window.addEventListener('resize',resize)
  try {
    const [actor,flare,surface,sequence] = await Promise.all([
      imageAt(wUrl),imageAt(impactUrl),imageAt(surfaceUrl),imageAt(reassemblyUrl),photo.value.decode(),
    ])
    if (disposed || !photo.value) return
    painter = createArchiveRenderer(photo.value,actor,flare,surface,sequence)
    resize()
    synchronize()
  } catch {
    if (!disposed) playback.value = 'poster'
  }
})
watch(() => props.active, synchronize)
onUnmounted(() => {
  disposed = true
  if (frame) cancelAnimationFrame(frame)
  clock?.cancel(); size?.disconnect()
  window.removeEventListener('resize',resize)
  preference?.removeEventListener('change',synchronize)
})
</script>

<template>
  <div class="archive-scene" :data-phase="phase" :data-playback="playback" role="img"
    aria-label="舷窗外，撞击引发金色裂纹，岩块飞入尘带。下方的 W 伸手唤起蓝紫色光带，环绕碎石并把它们聚回星球。">
    <div class="archive-plate">
      <img ref="photo" :src="panorama" alt="" class="archive-photo">
      <canvas ref="canvas" class="archive-window" aria-hidden="true"
        :style="{left: crop.x/1920*100+'%',top:crop.y/685*100+'%',width:crop.w/1920*100+'%',height:crop.h/685*100+'%'}" />
    </div>
  </div>
</template>

<style scoped>
.archive-scene { position:absolute; inset:0; overflow:hidden; container-type:size; pointer-events:none; }
.archive-plate {
  position:absolute; right:0; top:50%; width:max(100cqw,280.3cqh); aspect-ratio:1920 / 685;
  transform:translateY(-46%);
}
.archive-photo { display:block; width:100%; height:100%; }
.archive-window { position:absolute; display:block; }
@media (max-width:620px) {
  .archive-plate { width:max(254cqw,365cqh); top:27%; transform:translateY(-37%); }
}
</style>
