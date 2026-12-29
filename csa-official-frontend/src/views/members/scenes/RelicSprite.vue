<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { loadSurface } from '@/art/surfaces'

const props=defineProps<{ item:number }>()
const tile=ref<HTMLCanvasElement>()
let observer:ResizeObserver | undefined

onMounted(async()=>{
  const canvas=tile.value!
  try {
    const sheet=await loadSurface('forge/relics')
    if(canvas!==tile.value)return
    // The original sheet occupied 204% of the frame at 1% or 99% alignment.
    // Sample one quadrant at display density. Scaling the whole sheet with CSS
    // aliases the sword and the gold filigree on small buttons.
    const sw=sheet.width/2.04, sh=sheet.height/2.04
    const sx=(sheet.width-sw)*(props.item%2 ? .99 : .01)
    const sy=(sheet.height-sh)*(props.item>1 ? .99 : .01)
    function paint(){
      const size=Math.max(1,Math.round(canvas.clientWidth*(window.devicePixelRatio||1)))
      if(canvas.dataset.drawn && canvas.width===size)return
      canvas.width=canvas.height=size
      const ctx=canvas.getContext('2d')
      if(!ctx)return
      ctx.imageSmoothingQuality='high'
      ctx.drawImage(sheet,sx,sy,sw,sh,0,0,size,size)
      canvas.dataset.drawn='relics'
    }
    paint()
    if(typeof ResizeObserver!=='undefined') {
      observer=new ResizeObserver(paint)
      observer.observe(canvas)
    }
  } catch {
    if(canvas===tile.value)canvas.dataset.missing='true'
  }
})
onBeforeUnmount(()=>observer?.disconnect())
</script>

<template>
  <canvas ref="tile" width="64" height="64" data-surface="forge/relics" aria-hidden="true"/>
</template>

<style scoped>
canvas { display:block; width:100%; height:100%; pointer-events:none; }
</style>
