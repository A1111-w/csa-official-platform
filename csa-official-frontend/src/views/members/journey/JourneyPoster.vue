<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { loadWorld } from './paint'
import { startWalk, resizeView } from './motion'
import { HEIGHT, WIDTH, type Realm, type World } from './world'
import { traveller } from './traveller'

const props = defineProps<{ realm: Realm }>()
const paper = ref<HTMLCanvasElement>()
const failed = ref(false)
let observer: IntersectionObserver | undefined
let frame = 0
let gone = false

// On the gallery, paint one reduced still directly at thumbnail resolution.
// No animation loops or retained full-size layers for offscreen cards.
function draw(world: World) {
  const canvas = paper.value
  if (!canvas || gone) return
  const g = canvas.getContext('2d', { alpha:false })
  if (!g) { failed.value = true; return }
  const f = startWalk(world.trail, world.sights, world.ride)
  resizeView(f, HEIGHT * 2.25)
  f.reduced = true
  g.scale(canvas.width / f.width, canvas.height / HEIGHT)
  for (const [layer, offset] of [[world.sky, .68], [world.scenery, .37]] as const) {
    g.save()
    g.translate((f.width - WIDTH) / 2 * offset, 0)
    layer(g)
    g.restore()
  }
  for (const layer of [world.air, world.deck, world.animate]) {
    g.save()
    g.beginPath()
    layer?.(g, f)
    g.restore()
  }
  traveller(g, f, props.realm)
  world.foreground?.(g, f)
}

async function read() {
  if (typeof CanvasRenderingContext2D === 'undefined') { failed.value = true; return }
  try {
    const world = await loadWorld(props.realm)
    if (!gone) frame = requestAnimationFrame(() => {
      try { draw(world) } catch { failed.value = true }
    })
  } catch { if (!gone) failed.value = true }
}
onMounted(() => {
  if (!paper.value || typeof IntersectionObserver !== 'function') { void read(); return }
  observer = new IntersectionObserver(entries => {
    if (!entries.at(-1)!.isIntersecting || gone) return
    observer?.disconnect()
    void read()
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
  <canvas v-if="!failed" ref="paper" aria-hidden="true" class="j-poster" width="900" height="400"/>
  <slot v-else/>
</template>
