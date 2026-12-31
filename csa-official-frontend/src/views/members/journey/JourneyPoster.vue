<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { loadWorld } from './paint'
import { startWalk, resizeView } from './motion'
import { HEIGHT, WIDTH, type Realm, type World } from './world'
import { changeSky, drawEscort, follow, skyFrame } from './escort'
import { traveller } from './traveller'

const props = defineProps<{ realm: Realm, alternate?: boolean, wide?: boolean }>()
const paper = ref<HTMLCanvasElement>()
const failed = ref(false)
const painted = ref('')
let observer: IntersectionObserver | undefined
let frame = 0
let gone = false
let near = false
let loading = false
let loaded: World | undefined

// One still per visible card. Use the same layer order as the large stage,
// without allocating the live renderer's three full-size backing canvases.
function draw(world: World) {
  const canvas = paper.value
  if (!canvas || gone) return
  const g = canvas.getContext('2d', { alpha:false })
  if (!g) { failed.value = true; return }
  const f = startWalk(world.trail, world.sights, world.ride)
  f.reduced = true
  resizeView(f, props.wide ? WIDTH : HEIGHT * 2.25)
  if (world.companion) {
    changeSky(f,!!props.alternate)
    follow(f,world.companion,0)
  }
  const light=skyFrame(f)
  g.setTransform(canvas.width / f.width,0,0,canvas.height / HEIGHT,0,0)
  function layer(paint: (pen: CanvasRenderingContext2D) => void) {
    if(!g) return
    g.save()
    g.beginPath()
    paint(g)
    g.restore()
  }
  for (const [paint, offset] of [[world.sky, .68], [world.scenery, .37]] as const) {
    layer(pen=>{
      pen.translate((f.width-WIDTH)/2*offset,0)
      paint(pen)
    })
  }
  if (props.alternate) layer(pen=>world.companion?.skyLight(pen,light))
  layer(pen=>world.air?.(pen,f))
  layer(world.deck)
  layer(pen=>world.animate(pen,f))
  if (props.alternate) layer(pen=>world.companion?.radiance(pen,light))
  if (world.companion) drawEscort(g,f,world.companion,world.accent)
  traveller(g,f,props.realm)
  layer(pen=>world.foreground?.(pen,f))
  painted.value=props.alternate?'glow':'original'
}

async function refresh() {
  if (gone || failed.value || !near || loading || frame || painted.value===(props.alternate?'glow':'original')) return
  if (typeof CanvasRenderingContext2D === 'undefined') { failed.value = true; return }
  loading=true
  try {
    loaded ??= await loadWorld(props.realm)
    if (near && !gone) frame = requestAnimationFrame(() => {
      frame=0
      if(!near || !loaded || gone) return
      try { draw(loaded) } catch { failed.value = true }
    })
  } catch { failed.value = true }
  finally { loading=false }
}
watch(()=>props.alternate,refresh)
onMounted(() => {
  if (!paper.value || typeof IntersectionObserver !== 'function') { near=true;void refresh(); return }
  observer = new IntersectionObserver(entries => {
    near=!!entries.at(-1)?.isIntersecting
    if(near) void refresh()
  }, { rootMargin:'100px' })
  observer.observe(paper.value)
})
onBeforeUnmount(() => {
  gone = true
  observer?.disconnect()
  cancelAnimationFrame(frame)
  if (paper.value) paper.value.width = paper.value.height = 0
})
</script>

<template>
  <canvas v-if="!failed" ref="paper" aria-hidden="true" class="j-poster" :data-palette="painted"
    :width="wide ? 1200 : 900" :height="wide ? 320 : 400"/>
  <slot v-else/>
</template>
