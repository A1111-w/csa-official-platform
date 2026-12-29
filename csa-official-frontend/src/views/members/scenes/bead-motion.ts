import { onBeforeUnmount, ref, watch } from 'vue'
import { clamp } from './gesture'
import { useInstrumentMotion } from './instrument-motion'
import { makeCrank } from './instrument-crank'
import type { SceneProps } from './index'

const spacing=55
const clearance=spacing-42
const endTravel=9
const count=5

/** Ten independent masses. Positions are displacements in the two sketched rails,
 * never the screen coordinates of the transparent buttons that own the pointer. */
export function useBeadMotion(props:SceneProps) {
  const stage=ref<SVGSVGElement>()
  const handle=ref<HTMLCanvasElement>()
  const {enabled,economical}=useInstrumentMotion(stage,props)
  const pieces=Array.from({length:10},()=>({x:0,v:0,last:0}))
  let rollers:SVGGElement[]=[], buttons:HTMLButtonElement[]=[]
  let held=-1, force=0, frame=0, previous=0, torque=0, angularSpeed=0
  let turn:Awaited<ReturnType<typeof makeCrank>>
  let generation=0, quiet=0

  function contact(left:number) {
    const a=pieces[left], b=pieces[left+1]
    const overlap=a.x-b.x-clearance
    if(overlap<=0)return
    a.x-=overlap*.5
    b.x+=overlap*.5
    const speed=a.v-b.v
    if(speed>0){
      // Equal masses with a low restitution coefficient. A neighbour takes
      // part of the impact and cannot be crossed during a fast swipe.
      const impulse=speed*.63
      a.v-=impulse
      b.v+=impulse
    }
  }
  function integrate(dt:number) {
    for(let i=0;i<pieces.length;i++){
      const p=pieces[i]
      const target=i===held ? force : 0
      p.v+=((target-p.x)*(i===held ? 1450:780)-p.v*(i===held ? 51:32))*dt
      p.x+=p.v*dt
    }
    for(let row=0;row<2;row++){
      const first=row*count, last=first+count-1
      for(let j=first;j<last;j++)contact(j)
      for(let j=last-1;j>=first;j--)contact(j)
      const a=pieces[first], b=pieces[last]
      if(a.x < -endTravel){a.x=-endTravel;a.v=Math.abs(a.v)*.23}
      if(b.x > endTravel){b.x=endTravel;b.v=-Math.abs(b.v)*.23}
    }
    if(torque || angularSpeed){
      angularSpeed-=(268*torque+17*angularSpeed)*dt
      torque+=angularSpeed*dt
      if(torque<0){torque=0;angularSpeed=Math.abs(angularSpeed)*.22}
      if(torque>.205){torque=.205;angularSpeed=-Math.abs(angularSpeed)*.12}
      if(torque<.0008 && Math.abs(angularSpeed)<.038){torque=0;angularSpeed=0}
    }
  }
  function paint(now:number){
    frame=0
    if(!enabled.value)return
    if(economical && previous && now-previous<31){schedule();return}
    let dt=previous ? clamp((now-previous)/1000,0,.05) : .012
    previous=now
    while(dt>0){
      const step=Math.min(dt,1/180)
      integrate(step)
      dt-=step
    }
    let moving=false, changed=false
    for(let i=0;i<pieces.length;i++){
      const p=pieces[i]
      if(Math.abs(p.v)<.9 && Math.abs(p.x)<.035 && i!==held){
        p.v=p.x=0
      } else if(Math.abs(p.v)>.5 || Math.abs(p.x-(i===held?force:0))>.04) {
        moving=true
      }
      if(Math.abs(p.x-p.last)>.015)changed=true
      p.last=p.x
      if(p.x){
        rollers[i]?.setAttribute('transform','translate('+p.x.toFixed(2)+' 0)')
        buttons[i]?.style.setProperty('--bm-shift',(p.x/55*90).toFixed(2)+'% 0')
      }else{
        rollers[i]?.removeAttribute('transform')
        buttons[i]?.style.removeProperty('--bm-shift')
      }
    }
    turn?.(torque)
    quiet=changed?0:quiet+1
    if((moving && (held<0 || quiet<4)) || torque || angularSpeed)schedule()
    else previous=0
  }
  function schedule() {
    if(enabled.value && !frame)frame=requestAnimationFrame(paint)
  }
  function clear(){
    if(frame)cancelAnimationFrame(frame)
    frame=previous=torque=angularSpeed=0
    held=-1
    for(const piece of pieces)piece.last=piece.x=piece.v=0
    for(const roller of rollers)roller.removeAttribute('transform')
    for(const key of buttons)key.style.removeProperty('--bm-shift')
    turn?.(0)
  }
  watch(enabled,async live=>{
    const ticket=++generation
    clear()
    turn=undefined
    rollers=[]
    buttons=[]
    if(!live || !stage.value)return
    rollers=[...stage.value.querySelectorAll<SVGGElement>('.bm-roller')]
    buttons=[...stage.value.closest('#play-space')?.querySelectorAll<HTMLButtonElement>('.beads button')??[]]
    if(!economical && handle.value){
      const model=await makeCrank(handle.value)
      if(ticket===generation)turn=model
    }
  },{flush:'sync'})
  onBeforeUnmount(()=>{generation++;clear()})

  function push(row:number,column:number,dir:number,drag=false){
    if(!enabled.value)return
    const next=row*count+column
    quiet=0
    if(next!==held)pieces[next].v=dir*575
    held=drag?next:-1
    force=dir*12
    schedule()
  }
  function follow(row:number,column:number,stroke:number){
    if(!enabled.value || !stroke)return
    const next=row*count+column
    if(next!==held)push(row,column,Math.sign(stroke),true)
    force=clamp(stroke,-21,21)
    schedule()
  }
  function release(){
    if(held<0)return
    held=-1
    schedule()
  }
  function settle(crank=false){
    if(!enabled.value)return
    held=-1
    pieces.forEach((p,i)=>{p.v=(i<count?-1:1)*(crank?440:275)})
    if(crank)angularSpeed=6.65
    schedule()
  }
  return {stage,handle,push,follow,release,settle,clear}
}
