<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps<{ paused:boolean }>()
const surface = ref<HTMLCanvasElement>()
let ctx:CanvasRenderingContext2D | null = null
let sizeObserver:ResizeObserver | undefined
let visibleObserver:IntersectionObserver | undefined
let width = 0
let height = 0
let raf = 0
let visible = false
let last = -Infinity
let time = 0

type Cut = { start:number, dir:number, hue:number, x:number, y:number, scale:number }
const cuts:Cut[] = []
// Project an arc in front of the blade. Its outer edge arrives before the
// inner trail. The loose sparks then follow independent ballistic paths.
function drawCut(c:CanvasRenderingContext2D, cut:Cut, age:number) {
  const p = Math.min(1,age/.24)
  const length = cut.scale
  c.save()
  c.translate(cut.x,cut.y)
  c.rotate(cut.dir * -.58)
  c.scale(cut.dir,1)
  if (age < .55) {
    const end = (1-Math.pow(1-p,3)) * 1.7 - .85
    const start = -.85 + 1.7 * Math.max(0,(age-.07)/.48)**2
    const alpha = Math.pow(1-age/.55,1.35)
    // Two tapered sides form a crescent. The width falls off towards
    // both tips so the fast edge never ends in a round line cap.
    const r = 1.08*length
    for (const [stroke,opacity] of [[.12,.07],[.071,.15],[.034,.49],[.013,.98]]) {
      c.fillStyle = opacity>.95?'#fff9d2':`hsl(${cut.hue} 100% 60%)`
      c.globalAlpha = alpha*opacity
      c.beginPath()
      for(const side of [1,-1]) {
        for (let k=0; k<=36; k++) {
          const u=side===1 ? k/36 : 1-k/36
          const theta=start+(end-start)*u
          const thickness=length*stroke*Math.sin(u*Math.PI)*(.18+.62*u)
          const radius=r+side*thickness
          c.lineTo(Math.sin(theta)*radius,Math.cos(theta)*radius-r)
        }
      }
      c.closePath()
      c.fill()
    }
  }
  const t = age-.055
  if (t>0) {
    for (let i=1; i<=38; i++) {
      const theta = i*2.4
      const v = length*(.24+((i*13)%21)/17)
      const vx = v*Math.cos(theta)
      const vy = v*Math.sin(theta)
      const x = vx*t
      const y = vy*t+length*.53*t*t
      c.strokeStyle = i%3===0?'#fff6c4':`hsl(${cut.hue} 100% 65%)`
      c.globalAlpha = Math.max(0,1-t*(1.3+i%5*.22))
      c.lineWidth = i%3===0?1.9:1
      c.beginPath()
      c.moveTo(x,y)
      c.lineTo(x-vx*.022,y-(vy+length*1.06*t)*.022)
      c.stroke()
    }
  }
  c.restore()
}

function paint(now:number) {
  if (!ctx || !width || !height || !visible || props.paused || document.hidden) return
  raf = requestAnimationFrame(paint)
  if (now-last < (cuts.length?13:31)) return
  time += Math.min(.05,(now-last)/1000)
  last=now
  ctx.clearRect(0,0,width,height)
  ctx.globalCompositeOperation = 'lighter'
  const count=Math.max(20,Math.min(85,Math.round(width/18)))
  for(let i=0;i<count;i++){
    const phase = (i*.61803+time*(.09+(i%6)*.014))%1
    const x = width*((i*.3743+.07+phase*.15)%1) + 13*Math.sin(i*2.4+phase*6)
    const y = height*(1.02-phase*(i%4===0 ? .92 : .49))
    ctx.globalAlpha = Math.sin(phase*Math.PI)*(.5+Math.sin(time*4+i)*.29)
    ctx.fillStyle = i%4===0?'#fff0a3':'#ff7e30'
    const radius = .65+(i%5)*.19
    ctx.beginPath()
    ctx.ellipse(x,y,radius*.69,radius*1.9,.55,0,2*Math.PI)
    ctx.fill()
  }
  for (let i=cuts.length-1;i>=0;i--) {
    const cut=cuts[i]
    const age=time-cut.start
    if (age>.87) cuts.splice(i,1)
    else drawCut(ctx,cut,age)
  }
}
function refresh() {
  cancelAnimationFrame(raf)
  if (!visible || props.paused || document.hidden) {
    cuts.length=0
    ctx?.clearRect(0,0,width,height)
    return
  }
  last=-Infinity
  raf=requestAnimationFrame(paint)
}
function strike(n:number, weapon?: { hue:number, double:boolean }, point?:{x:number,y:number,dir:number}) {
  if (props.paused || !visible) return
  const narrow = width/height<1.18
  const hit = {
    start:time, dir:point?.dir ?? (n%2?1:-1), hue:weapon?.hue ?? [276,34,176][n%3],
    x:width*(point?.x ?? (narrow ? .59:.68)), y:height*(point?.y ?? (narrow ? .52:.63)),
    scale:Math.min(width*(narrow ? .54:.32),height*.68),
  }
  cuts.push(hit)
  if (weapon?.double) cuts.push({ ...hit, dir:-hit.dir, scale:hit.scale*.9, y:hit.y+hit.scale*.04 })
  if (cuts.length>6) cuts.splice(0,cuts.length-6)
}
defineExpose({ strike })
watch(()=>props.paused,refresh)
onMounted(()=>{
  const el=surface.value!
  ctx=el.getContext('2d')
  if(!ctx)return
  sizeObserver=new ResizeObserver(([box])=>{
    width=box.contentRect.width
    height=box.contentRect.height
    const ratio=Math.min(1.5,window.devicePixelRatio,Math.sqrt(2200000/Math.max(1,width*height)))
    el.width=Math.round(width*ratio)
    el.height=Math.round(height*ratio)
    ctx?.setTransform(ratio,0,0,ratio,0,0)
    refresh()
  })
  sizeObserver.observe(el)
  visibleObserver=new IntersectionObserver(([box])=>{
    visible=box.isIntersecting
    refresh()
  })
  visibleObserver.observe(el)
  document.addEventListener('visibilitychange',refresh)
})
onBeforeUnmount(()=>{
  cancelAnimationFrame(raf)
  sizeObserver?.disconnect()
  visibleObserver?.disconnect()
  document.removeEventListener('visibilitychange',refresh)
})
</script>
<template><canvas ref="surface" aria-hidden="true"></canvas></template>
<style scoped>
canvas { position:absolute; inset:0; width:100%; height:100%; mix-blend-mode:screen; }
</style>
