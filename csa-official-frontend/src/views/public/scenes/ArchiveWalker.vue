<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { createWalkLayer, deck } from './archive-walk-layer'

const props=defineProps<{active:boolean}>()
const canvas=ref<HTMLCanvasElement>()
const bounds={
  left:deck.x/1920*100+'%',top:deck.y/685*100+'%',
  width:deck.width/1920*100+'%',height:deck.height/685*100+'%',
}
let painter:ReturnType<typeof createWalkLayer>
let preference:MediaQueryList|undefined, size:ResizeObserver|undefined, ready:MutationObserver|undefined
let clock:Animation|undefined, elapsed=0, last=0, frame=0, period=0
const stillTime=.05
const cadence=typeof navigator!=='undefined' && navigator.hardwareConcurrency<=4 ? 1000/24 : 1000/36

function tick(stamp:number){
  if(!painter)return
  if(!last || stamp-last>=cadence-1){
    const current=clock?.currentTime
    elapsed=typeof current==='number'?current/1000:elapsed+(last?Math.max(0,stamp-last)/1000:0)
    last=stamp
    painter.draw(elapsed)
  }
  frame=requestAnimationFrame(tick)
}
function resize(){
  if(!painter)return
  const duration=painter.resize()
  if(period && duration!==period){
    elapsed=elapsed/period*duration
    clock?.effect?.updateTiming({duration:duration*1000})
    if(clock)clock.currentTime=elapsed*1000
  }
  period=duration
  painter.draw(preference?.matches?stillTime:elapsed)
}
function sync(){
  const el=canvas.value
  if(!el || !painter)return
  if(frame)cancelAnimationFrame(frame)
  frame=last=0
  if(preference?.matches){
    // Preserve play time for a later opt-in, with no running or paused
    // Animation object remaining under reduced motion.
    if(typeof clock?.currentTime==='number')elapsed=clock.currentTime/1000
    clock?.cancel()
    clock=undefined
    painter.draw(stillTime)
    el.dataset.walk='still'
    return
  }
  if(document.hidden || !props.active){
    clock?.pause()
    el.dataset.walk='paused'
    return
  }
  // A separate clock keeps the stride continuous when the planet is replayed.
  if(!clock && el.animate){
    clock=el.animate([],{duration:period*1000,iterations:Infinity})
    clock.currentTime=elapsed*1000
  }
  clock?.play()
  el.dataset.walk='running'
  frame=requestAnimationFrame(tick)
}
onMounted(()=>{
  const el=canvas.value
  if(!el || typeof CanvasRenderingContext2D==='undefined'||typeof Path2D==='undefined')return
  const photo=el.parentElement?.querySelector<HTMLCanvasElement>('.archive-photo')
  function start(){
    if(!canvas.value || painter || (photo && !photo.dataset.drawn))return
    ready?.disconnect()
    painter=createWalkLayer(canvas.value)
    if(!painter)return
    preference=window.matchMedia?.('(prefers-reduced-motion: reduce)')
    preference?.addEventListener?.('change',sync)
    document.addEventListener('visibilitychange',sync)
    if(typeof ResizeObserver!=='undefined'){
      size=new ResizeObserver(resize)
      size.observe(canvas.value)
      if(canvas.value.parentElement?.parentElement)size.observe(canvas.value.parentElement.parentElement)
    }else window.addEventListener('resize',resize)
    resize()
    sync()
  }
  if(photo && !photo.dataset.drawn){
    ready=new MutationObserver(start)
    ready.observe(photo,{attributes:true,attributeFilter:['data-drawn']})
  }else start()
})
watch(()=>props.active,sync)
onBeforeUnmount(()=>{
  if(frame)cancelAnimationFrame(frame)
  clock?.cancel()
  ready?.disconnect()
  size?.disconnect()
  window.removeEventListener('resize',resize)
  document.removeEventListener('visibilitychange',sync)
  preference?.removeEventListener?.('change',sync)
})
</script>

<template>
  <canvas ref="canvas" class="archive-walker" width="1" height="1" :style="bounds" aria-hidden="true"/>
</template>

<style scoped>
.archive-walker { display:block; position:absolute; pointer-events:none; user-select:none; }
</style>
