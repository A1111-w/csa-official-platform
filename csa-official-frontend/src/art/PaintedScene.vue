<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { dimensions, hasSurface, loadSurface } from './surfaces'

const props = withDefaults(defineProps<{
  name: string
  detail?: boolean
  frame?: [number,number]
  small?: boolean
}>(), { small:undefined })
const surface = ref<HTMLCanvasElement>()
const compact = ref(Boolean(props.small))
const scene = computed(() => {
  const name = props.name
  if (hasSurface(name)) return name
  if (name === 'wang-yuwei') return compact.value ? 'portraits/dragon-swordsman-720' : 'forge/dragon-swordsman'
  if (hasSurface('portraits/' + name + '-1680')) return 'portraits/' + name + (compact.value ? '-720' : '-1680')
  if (hasSurface('member-sky/' + name + '-1584')) return 'member-sky/' + name + (compact.value ? '-792' : '-1584')
  if (compact.value && hasSurface('cover-swatches/' + name)) return 'cover-swatches/' + name
  if (hasSurface('brand/events/' + name)) return 'brand/events/' + name
  if (hasSurface('brand/csa-' + name)) return 'brand/csa-' + name
  if (name === 'home-day') return 'scenes/day-alpine-observatory'
  if (name === 'home-night') return 'brand/csa-ring-horizon-midnight'
  return 'brand/csa-compute-bridge'
})
const native = computed(() => dimensions(scene.value))
let observer: IntersectionObserver | undefined
let media: MediaQueryList | undefined
let serial=0
let seen=false

async function paint() {
  const canvas=surface.value
  if(!seen || !canvas) return
  const id=++serial
  delete canvas.dataset.drawn
  delete canvas.dataset.missing
  try {
    const picture=await loadSurface(scene.value,draft=>{
      if (serial===id && canvas===surface.value) {
        canvas.getContext('2d')?.drawImage(draft,0,0,canvas.width,canvas.height)
      }
    })
    if(serial!==id || canvas!==surface.value)return
    const ctx=canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0,0,canvas.width,canvas.height)
    ctx.drawImage(picture,0,0)
    canvas.dataset.drawn=props.name
    canvas.dispatchEvent(new Event('surface-ready'))
  } catch {
    if(serial===id && surface.value===canvas)canvas.dataset.missing='true'
  }
}
function measure(){
  const el=surface.value
  const density = window.devicePixelRatio || 1
  const narrowPortrait = el?.matches('.profile .backdrop') && props.name !== 'wang-yuwei' &&
    innerWidth <= 784 && innerWidth * 1.8 * density <= 720
  compact.value=props.small ?? Boolean(el?.closest('.postcard,.covers') || narrowPortrait ||
    (el?.closest('.scene-plane') && media?.matches && density <= 1))
}
watch(() => props.small, measure)
watch([scene,()=>props.name],paint,{ flush:'post' })
onMounted(()=>{
  const el=surface.value!
  if(el.matches('.profile .backdrop') || el.closest('.scene-plane')) window.addEventListener('resize',measure)
  if(el.closest('.scene-plane')){
    media=window.matchMedia?.('(max-width: 792px)')
    media?.addEventListener?.('change',measure)
  }
  measure()
  if(typeof IntersectionObserver==='function'){
    observer=new IntersectionObserver(([entry])=>{
      if (!entry?.isIntersecting) return
      observer?.disconnect()
      seen=true
      void paint()
    },{rootMargin:'240px'})
    observer.observe(el)
  }else {seen=true;void paint()}
})
onBeforeUnmount(()=>{
  serial++
  window.removeEventListener('resize',measure)
  observer?.disconnect()
  media?.removeEventListener?.('change',measure)
})
</script>

<template>
  <canvas ref="surface" class="painted-scene" :width="native[0]" :height="native[1]" :data-surface="scene" :data-scene="name" aria-hidden="true" />
</template>

<style>
.painted-scene { display:block; width:100%; height:100%; object-fit:cover; pointer-events:none; }
</style>
