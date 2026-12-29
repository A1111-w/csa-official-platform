<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { dimensions, hasSurface, surfaceImage } from './surfaces'

const props = withDefaults(defineProps<{
  name: string
  detail?: boolean
  frame?: [number,number]
  small?: boolean
  current?: boolean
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

// Never leave the previous theme on a canvas which already belongs to
// the next selection. A compact edition of the requested theme is preferable
// to a blank area if only its large plate is unavailable.
function alternatives(name:string) {
  if (name.startsWith('brand/csa-')) return ['cover-swatches/'+name.slice('brand/csa-'.length)]
  if (name.startsWith('brand/events/')) return ['brand/csa-compute-bridge','cover-swatches/compute-bridge']
  if (name.startsWith('member-sky/')) return [name.replace(/-1584$/,'-792')]
  if (name.startsWith('portraits/')) return [name.replace(/-1680$/,'-720')]
  if (name==='forge/dragon-swordsman') return ['portraits/dragon-swordsman-720']
  return []
}

async function paint() {
  const canvas=surface.value
  if(!seen || !canvas) return
  const id=++serial
  const target=scene.value, label=props.name
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  if(canvas.dataset.drawn!==label){
    ctx.clearRect(0,0,canvas.width,canvas.height)
    delete canvas.dataset.fallback
  }
  // Updating intrinsic dimensions clears a canvas even when its label is
  // unchanged. Do not announce the new resolution before decoding it.
  delete canvas.dataset.drawn
  delete canvas.dataset.missing
  const box=canvas.getBoundingClientRect()
  const valid=()=>serial===id&&surface.value===canvas&&target===scene.value&&label===props.name
  for(const name of new Set([target,...alternatives(target)])){
    if(!hasSurface(name))continue
    try {
      const picture=await surfaceImage(name,box.top>=innerHeight ? 'low' : 'auto')
      if(!valid())return
      ctx.clearRect(0,0,canvas.width,canvas.height)
      ctx.drawImage(picture,0,0,canvas.width,canvas.height)
      if(name!==target)canvas.dataset.fallback=name
      else delete canvas.dataset.fallback
      canvas.dataset.drawn=label
      canvas.dispatchEvent(new Event('surface-ready'))
      return
    } catch {
      if(!valid())return
    }
  }
  if(!valid())return
  ctx.clearRect(0,0,canvas.width,canvas.height)
  delete canvas.dataset.drawn
  delete canvas.dataset.fallback
  canvas.dataset.missing='true'
}
function recover(){
  const data=surface.value?.dataset
  if(data?.missing||data?.fallback)void paint()
}
watch(()=>props.current,active=>{if(active)recover()})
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
  window.addEventListener('online',recover)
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
  window.removeEventListener('online',recover)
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
.painted-scene[data-missing] {
  background:radial-gradient(ellipse at 75% 35%,#346273,transparent 55%),linear-gradient(135deg,#101e30,#253851);
}
</style>
