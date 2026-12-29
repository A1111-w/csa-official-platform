import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { useInstrumentMotion } from './instrument-motion'
import type { SceneProps } from './index'

interface Drop {
  x:number
  y:number
  wind:number
  speed:number
  depth:number
  age:number
  impact:number
  water:boolean
}
interface Wave {
  x:number
  y:number
  id:number
  age:number
  power:number
}

const density=[29,73,139]
const acceleration=98
const start=-20

/** Separate transparent weather plane. Coordinates and the shoreline come
 * from the same SVG that receives input, including its mobile framing. */
export function useGardenRain(props:SceneProps,level:Ref<number>,coast:string) {
  const stage=ref<SVGSVGElement>(), sheet=ref<HTMLCanvasElement>()
  const {enabled,economical}=useInstrumentMotion(stage,props)
  const running=ref(false)
  let frame=0, resize:ResizeObserver|undefined
  let waves:Wave[]=[]

  function disturb(x:number,y:number,id:number){
    if(!running.value)return
    waves.push({x,y,id,age:0,power:1.15})
  }
  function cancelAfter(id:number){
    waves=waves.filter(w=>!w.id || w.id<=id)
  }
  function stop(){
    if(frame)cancelAnimationFrame(frame)
    frame=0
    resize?.disconnect()
    resize=undefined
    running.value=false
    waves=[]
    const canvas=sheet.value
    if(canvas){
      canvas.width=canvas.height=1
      canvas.removeAttribute('data-density')
    }
  }
  function play(canvas:HTMLCanvasElement,g:CanvasRenderingContext2D){
    const water=new Path2D(coast)
    const drops:Drop[]=[]
    let last=0, scale=1
    function measure(){
      const width=stage.value?.clientWidth || 720
      canvas.width=Math.min(1664,Math.max(576,Math.round(width*Math.min(devicePixelRatio||1,1.8)/2)*2))
      canvas.height=canvas.width/2
      scale=canvas.width/720
      g.setTransform(scale,0,0,scale,0,0)
    }
    measure()
    if(typeof ResizeObserver!=='undefined' && stage.value){
      resize=new ResizeObserver(measure)
      resize.observe(stage.value)
    }
    function drop(initial=false):Drop{
      const wet=Math.random()<.16
      let x=Math.random()*810-80
      let y=389
      if(wet){
        // Concentrate a few landings near the lit eastern bank. Only points
        // inside the actual water can produce a reflected splash.
        x=Math.random()<.65 ? 323+Math.random()*107 : Math.random()*315
        y=x>300 ? 218+Math.random()*107 : 157+Math.random()*174
      }
      const depth=.24+Math.random()*.76
      const speed=[172,243,355][level.value]*(.61+.79*depth)
      const wind=.095+level.value*.035+Math.random()*.04
      const impact=(Math.sqrt(speed*speed+2*acceleration*(y-start))-speed)/acceleration
      const waterHit=wet && g.isPointInPath(water,x*scale,y*scale)
      return {x,y:waterHit?y:389,speed,wind,depth,age:initial?impact*Math.random():0,water:waterHit,
        impact:waterHit?impact:(Math.sqrt(speed*speed+2*acceleration*(389-start))-speed)/acceleration}
    }
    function spread(w:Wave){
      const time=w.age
      const foreground=Boolean(w.id)
      const perspective=.09+.16*w.y/360
      const strength=w.power*Math.exp(-time*(foreground?1.95:3.3))
      const size=foreground?66:13+19*w.power
      for(let k=0;k<(foreground?3:2);k++){
        const t=time-k*.115
        if(t<0)continue
        const r=2+size*Math.pow(t,.74)
        const amplitude=strength*(1-k*.22)
        g.globalAlpha=Math.min(.92,amplitude)
        g.lineWidth=(foreground?1.4:.82)/Math.max(.8,Math.sqrt(scale))
        g.strokeStyle='#042837'
        g.beginPath()
        g.ellipse(w.x,w.y+1.3,r,r*perspective,0,0,Math.PI*2)
        g.stroke()
        g.strokeStyle=w.x>380?'#fff2be':'#d7ffff'
        g.beginPath()
        g.ellipse(w.x,w.y,r,r*perspective,0,.13,Math.PI-.08)
        g.stroke()
        g.globalAlpha*=.62
        g.beginPath()
        g.ellipse(w.x,w.y,r,r*perspective,0,Math.PI+.18,Math.PI*2-.11)
        g.stroke()
      }
      // Small ejecta follow short ballistic arcs before falling back in.
      if(time<.26 && w.power>.42){
        g.fillStyle='#efffff'
        for(const direction of [-1,1]){
          const up=(direction>0?82:103)*w.power
          const lift=up*time-410*time*time
          if(lift<=0)continue
          g.globalAlpha=strength
          g.beginPath()
          g.ellipse(w.x+direction*58*time*w.power,w.y-lift,.9*w.power,1.4*w.power,direction*.23,0,Math.PI*2)
          g.fill()
        }
      }
    }
    function render(time:number){
      if(!enabled.value)return
      frame=requestAnimationFrame(render)
      if(last && time-last<(scale<1.5?30:15))return
      const dt=last?Math.min((time-last)*.001,.06):0
      last=time
      const amount=level.value, max=density[amount]
      if(drops.length!==max){
        if(drops.length>max)drops.length=max
        while(drops.length<max)drops.push(drop(true))
        canvas.dataset.density=String(max)
      }
      g.clearRect(0,0,720,360)
      g.save()
      g.lineCap='round'
      g.strokeStyle='#d1f9ff'
      for(let i=0;i<drops.length;i++){
        let d=drops[i]
        d.age+=dt
        if(d.age>=d.impact){
          if(d.water)waves.push({x:d.x,y:d.y,id:0,age:0,power:(.18+.145*amount)*d.depth+.16})
          d=drops[i]=drop()
        }
        const y=start+d.speed*d.age+.5*acceleration*d.age*d.age
        const x=d.x+d.wind*(d.y-y)
        const trail=(d.speed+acceleration*d.age)*(.022+.016*d.depth)
        g.globalAlpha=(.105+.10*amount)*(.47+.9*d.depth)
        g.lineWidth=.32+d.depth*.6
        g.beginPath()
        g.moveTo(x+trail*d.wind,y-trail)
        g.lineTo(x,y)
        g.stroke()
      }
      g.clip(water)
      for(let i=waves.length-1;i>=0;i--){
        const w=waves[i]
        w.age+=dt
        if(w.age>(w.id?1.66:1.02)){waves.splice(i,1);continue}
        spread(w)
      }
      g.restore()
    }
    running.value=true
    frame=requestAnimationFrame(render)
  }
  watch(enabled,live=>{
    stop()
    const canvas=sheet.value
    if(!live || economical || !canvas || typeof Path2D==='undefined')return
    const g=canvas.getContext('2d')
    if(g)play(canvas,g)
  },{flush:'post'})
  onBeforeUnmount(stop)
  return {stage,sheet,running,enabled,economical,disturb,cancelAfter}
}
