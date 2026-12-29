import { computed, onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { surfaceImage } from '@/art/surfaces'
import { clamp } from './gesture'
import { useInstrumentMotion } from './instrument-motion'
import type { SceneProps } from './index'

const rest=943
export const degreesPerStep=1.35
const radians=degreesPerStep*Math.PI/180

// Front ellipse measured on the 1680px plate. Transform the *material* in the
// plane of the knob. The broad highlight of the fixed desk lamp stays put.
const face=[49.5,-3.8,-7.6,56.8,76.5,88] as const
export function dialAngle(x:number,y:number){
  const dx=x-629.8, dy=y-112.7
  return Math.atan2(face[0]*dy-face[1]*dx,face[3]*dx-face[2]*dy)
}

async function machineKnob(canvas:HTMLCanvasElement){
  const asset=canvas.closest('.portrait')?.querySelector<HTMLCanvasElement>('.backdrop')?.dataset.surface
  const source=await surfaceImage(asset || 'portraits/xu-peining-1680')
  const ctx=canvas.getContext('2d')
  if(!ctx || !canvas.isConnected)return
  const {width:w,height:h}=canvas
  const matte=document.createElement('canvas'), grain=document.createElement('canvas')
  matte.width=grain.width=w
  matte.height=grain.height=h
  const g=matte.getContext('2d',{willReadFrequently:true})!
  g.drawImage(source,-1393,-175,1680,840)
  const base=g.getImageData(0,0,w,h)
  const detail=g.createImageData(w,h)
  const original=new Uint8ClampedArray(base.data)
  // Separate fine machining marks from low-frequency reflection just once.
  for(let y=24;y<151;y++){
    for(let x=20;x<134;x++){
      const i=(y*w+x)*4
      let residual=0
      for(let channel=0;channel<3;channel++){
        const k=i+channel
        const low=(4*original[k]+original[k+4]+original[k-4]+original[k+w*4]+original[k-w*4])/8
        residual+=original[k]-low
        base.data[k]=low
      }
      detail.data[i]=detail.data[i+1]=detail.data[i+2]=128+residual*1.4
      detail.data[i+3]=255
    }
  }
  g.putImageData(base,0,0)
  grain.getContext('2d')!.putImageData(detail,0,0)
  const projection=new DOMMatrix([...face])
  const inverse=projection.inverse()
  const grip=new Path2D('M87 25Q143 25 162 56C183 98 157 150 119 163Q99 174 64 156L43 145Q112 163 129 97Q141 45 87 25Z')
  function ridge(theta:number,back:number){
    // Extruded ribs in oblique projection; their visible width changes as
    // each emerges from behind the front lip and turns away from the lamp.
    const x=Math.cos(theta), y=Math.sin(theta)
    return [76.5+55*x-8*y+back*(39+3*x),88-4*x+62*y+back*(12+5*y)]
  }
  return (angle:number)=>{
    ctx.clearRect(0,0,w,h)
    if(Math.abs(angle)<.0001)return
    ctx.save()
    ctx.clip(grip)
    ctx.globalAlpha=Math.min(1,Math.abs(angle)*5)
    ctx.fillStyle='rgba(8,8,11,.46)'
    ctx.fillRect(0,0,w,h)
    ctx.lineCap='round'
    for(let i=0;i<20;i++){
      const phi=angle+i*Math.PI/10
      const t=Math.atan2(Math.sin(phi),Math.cos(phi))
      if(t< -1.38 || t>2.02)continue
      const light=Math.pow((1+Math.cos(t+1.1))*.5,5)
      const shadow=Math.cos(t-.32)
      const a=ridge(t,0), b=ridge(t,1)
      ctx.beginPath()
      ctx.moveTo(a[0],a[1])
      ctx.lineTo(b[0],b[1])
      ctx.strokeStyle='rgba(0,0,0,.73)'
      ctx.lineWidth=2.1+Math.max(0,shadow)*5
      ctx.stroke()
      const edge=ridge(t-.043,0), end=ridge(t-.043,1)
      const metal=ctx.createLinearGradient(edge[0],edge[1],end[0],end[1])
      metal.addColorStop(0,'rgba(251,191,99,'+(.26+.43*light)+')')
      metal.addColorStop(.18,'rgba(135,117,99,'+(.06+.15*light)+')')
      metal.addColorStop(.87,'rgba(88,77,71,'+(.2+.4*light)+')')
      metal.addColorStop(1,'rgba(236,162,89,'+(.05+.5*light)+')')
      ctx.beginPath()
      ctx.moveTo(edge[0],edge[1])
      ctx.lineTo(end[0],end[1])
      ctx.strokeStyle=metal
      ctx.lineWidth=1.35
      ctx.stroke()
    }
    ctx.restore()
    ctx.save()
    ctx.setTransform(projection)
    ctx.beginPath()
    ctx.arc(0,0,.96,0,Math.PI*2)
    ctx.clip()
    ctx.resetTransform()
    ctx.drawImage(matte,0,0)
    ctx.setTransform(projection)
    ctx.rotate(angle)
    ctx.transform(inverse.a,inverse.b,inverse.c,inverse.d,inverse.e,inverse.f)
    ctx.globalCompositeOperation='overlay'
    ctx.drawImage(grain,0,0)
    ctx.restore()
  }
}

export function useDialMotion(props:SceneProps,dial:Ref<number>){
  const stage=ref<SVGSVGElement>(), rotor=ref<HTMLCanvasElement>()
  const {enabled,economical}=useInstrumentMotion(stage,props)
  const shown=ref(dial.value)
  const adjusted=ref(false)
  const engaged=computed(()=>enabled.value && (adjusted.value || shown.value!==rest))
  let turn:Awaited<ReturnType<typeof machineKnob>>
  let frame=0, speed=0, previous=0, generation=0, direct=false

  function display(value:number) {
    shown.value=value
    turn?.((value-rest)*radians)
  }
  function stop(){
    if(frame)cancelAnimationFrame(frame)
    frame=previous=speed=0
  }
  function tick(time:number){
    frame=0
    if(!enabled.value)return
    let dt=previous?clamp((time-previous)*.001,0,.05):.014
    previous=time
    let value=shown.value
    while(dt>0){
      const step=Math.min(dt,1/180)
      speed+=((dial.value-value)*1100-speed*59)*step
      value+=speed*step
      dt-=step
    }
    if(Math.abs(value-dial.value)<.015 && Math.abs(speed)<2){
      stop()
      display(dial.value)
    }else{
      display(clamp(value,880,1080))
      frame=requestAnimationFrame(tick)
    }
  }
  function setDirect(value:boolean) {
    direct=value
    if(value){stop();display(dial.value)}
  }
  watch(dial,n=>{
    if(enabled.value && n!==rest)adjusted.value=true
    if(direct || !enabled.value || economical)display(n)
    else if(!frame)frame=requestAnimationFrame(tick)
  },{flush:'sync'})
  watch(enabled,async active=>{
    const id=++generation
    stop()
    turn?.(0)
    turn=undefined
    shown.value=dial.value
    direct=false
    if(!active)adjusted.value=false
    if(!active || economical || !rotor.value)return
    try{
      const apply=await machineKnob(rotor.value)
      if(id!==generation)return
      turn=apply
      display(shown.value)
    }catch{ /* The mechanical pointer and tuning controls work without the texture. */ }
  },{flush:'sync'})
  onBeforeUnmount(()=>{generation++;stop()})
  function restore(value:number){
    setDirect(true)
    dial.value=value
    adjusted.value=value!==rest
    setDirect(false)
  }
  return {stage,rotor,shown,engaged,setDirect,restore}
}
