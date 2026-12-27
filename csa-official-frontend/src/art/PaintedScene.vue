<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Pen, grain } from './pen'
import { illustration } from './scenes'

const props=withDefaults(defineProps<{
  name:string
  detail?:boolean
  /** CSS object-fit/object-position control cropping just like the SVG game layer. */
  frame?:[number,number]
}>(),{frame:()=>[720,360]})
const surface=ref<HTMLCanvasElement>()
let resize:ResizeObserver|undefined
let observer:IntersectionObserver|undefined
let visible=false
let last=''
let ticket=0
function paint(){
  const canvas=surface.value
  if(!visible || !canvas || canvas.clientWidth<2 || canvas.clientHeight<2 || typeof CanvasRenderingContext2D==='undefined')return
  const [w,h]=props.frame
  const scale=Math.max(canvas.clientWidth/w,canvas.clientHeight/h)*Math.min(devicePixelRatio||1,2)
  const width=Math.min(3072,Math.ceil(w*scale/32)*32)
  const height=Math.round(width*h/w)
  const stamp=[props.name,props.detail,width,height].join('/')
  if(stamp===last)return
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  canvas.width=width
  canvas.height=height
  const pen=new Pen(ctx)
  pen.paint(w,h,()=>illustration(pen,props.name,props.detail))
  grain(ctx,.075)
  canvas.dataset.drawn=props.name
  last=stamp
}
function queue(){
  if(!visible || ticket)return
  ticket=requestAnimationFrame(()=>{ticket=0;paint()})
}
watch(()=>[props.name,props.detail,...props.frame],queue,{flush:'post'})
onMounted(()=>{
  const el=surface.value!
  if(typeof IntersectionObserver==='function'){
    observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;queue()},{rootMargin:'240px'})
    observer.observe(el)
  }else {visible=true;paint()}
  if(typeof ResizeObserver==='function'){
    resize=new ResizeObserver(queue)
    resize.observe(el)
  }else window.addEventListener('resize',queue)
})
onBeforeUnmount(()=>{
  if(ticket)cancelAnimationFrame(ticket)
  observer?.disconnect()
  resize?.disconnect()
  window.removeEventListener('resize',queue)
})
</script>

<template>
  <canvas ref="surface" class="painted-scene" :width="frame[0]" :height="frame[1]" :data-scene="name" aria-hidden="true"/>
</template>

<style>
.painted-scene { display:block; width:100%; height:100%; object-fit:cover; pointer-events:none; }
</style>
