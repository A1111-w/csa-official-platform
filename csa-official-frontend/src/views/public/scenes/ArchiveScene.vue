<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { loadSurface } from '@/art/surfaces'
import { createArchiveRenderer, crop } from './archive-renderer'
import { phaseAt, story } from './archive-story'
// Keep the effect in the lazy resource route. Failed module imports otherwise
// remain failed in the browser's module map, even after a successful reconnect.
import { createImpact } from './archive-radiance'
import ArchiveWalker from './ArchiveWalker.vue'

const props = defineProps<{ active: boolean }>()
const plate = ref<HTMLCanvasElement>()
const canvas = ref<HTMLCanvasElement>()
const phase = ref('quiet')
const playback = ref('loading')
let painter: ReturnType<typeof createArchiveRenderer> | undefined
let ctx: CanvasRenderingContext2D | null = null
let frame = 0, elapsed = 0, last = 0
let clock: Animation | undefined, size: ResizeObserver | undefined, preference: MediaQueryList | undefined
let disposed = false
let stillLayers: [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement] | undefined
let loadingStill = false, loadingMotion = false
let motionReady = false

// The restored view needs the cabin, the globe and its guide. Only request
// the large impact sequence for an active viewer who enables animation.
async function prepareMotion() {
  if (!stillLayers || loadingMotion || disposed) return
  loadingMotion = true
  playback.value = 'loading'
  try {
    const [impact, sequence] = await Promise.all([
      loadSurface('scenes/archive-impact'),
      loadSurface('scenes/archive-reassembly'),
    ])
    if (disposed || preference?.matches || !props.active) return
    const effects=createImpact(stillLayers[2],impact,sequence)
    const playbackRenderer = createArchiveRenderer(...stillLayers,effects)
    painter?.dispose()
    painter=playbackRenderer
    motionReady = true
    synchronize()
  } catch {
    if (!disposed && !preference?.matches) playback.value = 'poster'
  } finally {
    loadingMotion = false
  }
}

function paint(time: number) {
  const el = canvas.value
  if (!el || !ctx || !painter) return
  ctx.setTransform(1,0,0,1,0,0)
  ctx.clearRect(0,0,el.width,el.height)
  ctx.scale(el.width / crop.w, el.height / crop.h)
  ctx.translate(-crop.x,-crop.y)
  const current = motionReady ? time : story.still
  painter.draw(ctx,current)
  phase.value = phaseAt(current)
}
function resize() {
  const el = canvas.value
  if (!el) return
  // A 4K or highly zoomed tab should not allocate a full second panorama.
  const density = Math.min(window.devicePixelRatio || 1, 2, 1680/Math.max(1,el.clientWidth))
  el.width = Math.max(1, Math.round(el.clientWidth * density))
  el.height = Math.max(1, Math.round(el.clientHeight * density))
  paint(preference?.matches ? story.still : elapsed)
}
function advance(stamp: number) {
  // The browser clock can be paused without losing the time since impact.
  const nativeTime = clock?.currentTime
  const before=elapsed
  elapsed = (typeof nativeTime === 'number' ? nativeTime / 1000 : elapsed + Math.max(0,stamp-last)/1000) % story.period
  last = stamp
  // Identical frames after a manual seek and the quiet portion of the loop
  // do not need to re-upload geometry or composite the glass again.
  const settled=(t:number)=>t>11.89||t<story.entry
  if(before!==elapsed&&!(settled(before)&&settled(elapsed)))paint(elapsed)
  frame = requestAnimationFrame(advance)
}
function synchronize() {
  if (frame) cancelAnimationFrame(frame)
  frame = 0
  if (!painter) {
    // A reconnection while this banner was out of view has no renderer
    // to resume. Retry the foreground layers on return, even in still mode.
    if(props.active&&playback.value==='poster')void prepareStill()
    return
  }
  if (preference?.matches) {
    clock?.cancel(); clock = undefined
    if(motionReady&&stillLayers){
      painter.dispose()
      motionReady=false
      painter=createArchiveRenderer(...stillLayers)
      if(canvas.value)delete canvas.value.dataset.debris
    }
    playback.value = 'still'
    paint(story.still)
    return
  }
  if (!props.active) {
    clock?.pause()
    playback.value = 'paused'
    return
  }
  if (!motionReady) {
    void prepareMotion()
    return
  }
  if (!clock && canvas.value?.animate) {
    clock = canvas.value.animate([], { duration: story.period * 1000, iterations: Infinity })
    clock.currentTime = elapsed * 1000
  }
  paint(elapsed)
  clock?.play()
  last = performance.now()
  playback.value = 'running'
  frame = requestAnimationFrame(advance)
}
onMounted(() => {
  if (!plate.value || !canvas.value || typeof CanvasRenderingContext2D==='undefined') return
  ctx = canvas.value.getContext('2d')
  if (!ctx) return
  preference = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  preference?.addEventListener('change', synchronize)
  if (typeof ResizeObserver !== 'undefined') {
    size = new ResizeObserver(resize); size.observe(canvas.value)
  } else window.addEventListener('resize',resize)
  window.addEventListener('online',recover)
  void prepareStill()
})
async function prepareStill(){
  if(disposed||loadingStill||stillLayers)return
  loadingStill=true
  try {
    stillLayers = await Promise.all([
      loadSurface('brand/csa-optical-archive').then(background => {
        // Show the cabin immediately, even if an animation layer is delayed.
        if (!disposed && plate.value) {
          plate.value.getContext('2d')?.drawImage(background, 0, 0)
          plate.value.dataset.drawn = 'optical-archive'
        }
        return background
      }),
      loadSurface('scenes/archive-w'),
      loadSurface('scenes/archive-surface'),
    ])
    if (disposed) return
    painter = createArchiveRenderer(...stillLayers)
    resize()
    synchronize()
  } catch {
    if (!disposed) playback.value = 'poster'
  } finally {
    loadingStill = false
  }
}
function recover(){
  if(disposed||!props.active||playback.value!=='poster')return
  if(!stillLayers)void prepareStill()
  else synchronize()
}
watch(() => props.active, synchronize)
onUnmounted(() => {
  disposed = true
  painter?.dispose()
  if (frame) cancelAnimationFrame(frame)
  clock?.cancel(); size?.disconnect()
  window.removeEventListener('resize',resize)
  window.removeEventListener('online',recover)
  preference?.removeEventListener('change',synchronize)
})
function replay(){
  if(!props.active||preference?.matches)return
  if(!stillLayers)void prepareStill()
  else if(!motionReady)void prepareMotion()
  elapsed=story.entry
  if(clock)clock.currentTime=elapsed*1000
  paint(elapsed)
}
defineExpose({replay})
</script>

<template>
  <div class="archive-scene" :data-phase="phase" :data-playback="playback" role="img"
    aria-label="巡检员走过玻璃长廊。舷窗外，撞击引发金色裂纹，岩块飞入尘带。下方的 W 伸手唤起蓝紫色光带，环绕碎石并把它们聚回星球。">
    <div class="archive-plate">
      <canvas ref="plate" class="archive-photo" width="1920" height="685"
        data-surface="brand/csa-optical-archive" aria-hidden="true" />
      <canvas ref="canvas" class="archive-window" aria-hidden="true"
        :style="{left: crop.x/1920*100+'%',top:crop.y/685*100+'%',width:crop.w/1920*100+'%',height:crop.h/685*100+'%'}" />
      <ArchiveWalker :active="active" />
    </div>
  </div>
</template>

<style scoped>
.archive-scene { position:absolute; inset:0; overflow:hidden; container-type:size; pointer-events:none; }
.archive-plate {
  position:absolute; right:0; top:50%; width:max(100cqw,280.3cqh); aspect-ratio:1920 / 685;
  transform:translateY(-50%);
}
.archive-photo { display:block; width:100%; height:100%; }
.archive-window { position:absolute; display:block; }
/* The surrounding banner reaches its height limit at 2052 CSS pixels.
   Stop enlarging the scene there so the walkway remains in frame. */
@media (min-width:2052px) {
  .archive-plate {
    width:2052px;
    mask-image:linear-gradient(to right,transparent,#000 24%);
  }
}
@media (max-width:620px) {
  .archive-plate { width:clamp(788px,212cqw,1030px); top:-8%; transform:none; }
}
</style>
