import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { keys } from '@/art/keycaps'
import { loadSurface } from '@/art/surfaces'
import type { SceneProps } from './index'

// Each top, skirt and paper fold is cut in its original 1680 × 840 plane.
// Neighbours overlap, so the nearer key also occludes the back key in motion.
const outlines = [
  'M621.5 743Q622 729 660 647Q666 631 676 624L754 568Q770 556 799 562L919 589Q931 591 938 601Q957 628 986.8 688Q991 697 982 703L857 797Q845 808 815 802L637 758Q620 755 621.5 743Z',
  'M835 610L889 500Q891 494 901 487L955 449Q970 436 993 440L1098 461Q1114 464 1121 476Q1135 498 1158.8 546Q1163 555 1154 562L1056 638Q1045 648 1018 643Z',
  'M1044 490L1091 396Q1095 385 1104 375L1156 313Q1168 296 1195 299L1342 324Q1358 326 1364 338L1401.3 406Q1405 414 1399 423L1311 530Q1300 545 1270 540L1060 499Z',
  'M1318.4 289.6Q1318 282 1360 202Q1364 194 1375 187L1408 158Q1420 147 1441 151.2L1533 165.5Q1545 167 1551 183L1577 238Q1581 246 1574 252L1504 319Q1496 328 1474 325L1333 303Q1315 301 1318.4 289.6Z',
  'M1480 161L1517 84Q1520 76 1526 72L1557 46Q1567 38 1582 41L1655 52Q1669 54 1675 68L1681 80V146L1640 184Q1635 191 1617 188Z',
]
const slots = [
  [611,546,390,273,16],[827,427,345,230,14],[1030,194,394,360,16],
  [1311,140,283,195,11],[1468,30,212,176,9],
]
const material = 'portraits/shen-jiahe-1680'

function separate(master:HTMLCanvasElement,index:number) {
  const [x,y,w,h,depth]=slots[index]
  const cap=document.createElement('canvas')
  const reveal=document.createElement('canvas')
  cap.width=reveal.width=w
  cap.height=reveal.height=h
  const silhouette = new Path2D(outlines[index])
  const g=cap.getContext('2d',{willReadFrequently:true})!
  const edge=reveal.getContext('2d',{willReadFrequently:true})!
  edge.drawImage(master,-x,-y)
  const original=edge.getImageData(0,0,w,h).data
  g.translate(-x,-y)
  g.fillStyle='white'
  g.fill(silhouette)
  if(index===2)g.fill(new Path2D(keys[2].crane!))
  if(index>0){
    g.globalCompositeOperation='destination-out'
    g.lineWidth=2.8
    const front=new Path2D(outlines[index-1])
    g.fill(front)
    g.stroke(front)
  }
  const matte=g.getImageData(0,0,w,h)
  const subject=matte.data
  // Antialias samples extend beyond a mathematical edge. Clear a slightly
  // wider strip than the moving part, especially around the pointed wing.
  g.globalCompositeOperation='source-over'
  g.strokeStyle='white'
  g.lineJoin='round'
  g.lineWidth=index===2 ? 7 : 4
  g.stroke(silhouette)
  if(index===2)g.stroke(new Path2D(keys[2].crane!))
  const occlusion=g.getImageData(0,0,w,h).data
  const strip=edge.createImageData(w,h)
  const colors=strip.data
  // Reveal the desktop behind the edge as the spring goes down. Three
  // switches overlap the adjacent switch. Continue the adjacent bevel at
  // its own slope instead of pulling the neighbouring switch down as well.
  const neighbour=[850,1060,0,1482,0][index]
  const baseY=[575,456,0,159,0][index]
  const slope=[.47,.47,0,.48,0][index]
  for(let col=0;col<w;col++){
    let run=0
    let sample=0
    for(let row=0;row<h;row++){
      const i=(row*w+col)*4
      if(!occlusion[i+3]){run=0;continue}
      if(!run){
        const next=neighbour && x+col>neighbour-(y+row-baseY)*slope-14
        const lift=next?11:7
        sample=4*(Math.max(0,row-lift)*w+Math.min(w-1,col+Math.round((next?slope:0)*lift)))
      }
      if(run<=depth+9){
        const next=neighbour && x+col>neighbour-(y+row-baseY)*slope-14
        const offset=next?4*Math.round(run*slope):0
        let from=sample+offset
        const u=x+col,v=y+row
        // The back key ends at a different angle from the one that is
        // pressed. Trace its lower rim across the overlap, including the
        // narrow strip of sky between the blue skirt and its shadow.
        const adjoining = (index===0 && u>919 && v>610) ||
          (index===1 && u>1104 && v>485) || (index===3 && u>1520 && v>172)
        if(adjoining){
          const runAcross=Math.min(w-col-1,30)
          const drop=Math.round(runAcross*(index===3?.14:.19))
          from=4*(Math.min(h-1,row+drop)*w+col+runAcross)
        }
        if(index===2 && v<354){
          // The bird's beak, neck and tail fold back on themselves. A ray
          // going up the same column can hit paper again instead of sky.
          if (u>=1215 && u<=1304 && v>250 && v<320) {
            const sourceX=1308+Math.round((u-1255)*.12)
            from=4*((row-9)*w+sourceX-x)
          } else {
            for(let n=0;n<86 && from>=w*4 && original[from]>original[from+2]+4;n++)from-=w*4
          }
        }
        for(let k=0;k<3;k++)colors[i+k]=original[from+k]
        colors[i+3]=255
      }
      subject[i]=original[i]
      subject[i+1]=original[i+1]
      subject[i+2]=original[i+2]
      run++
    }
  }
  // Only the upper reveal strip is needed. Soften it without spilling
  // colour into the print on a different key.
  g.putImageData(matte,0,0)
  edge.putImageData(strip,0,0)
  // Average across neighbouring rays, not down each individual column.
  edge.filter='blur(1.8px)'
  edge.globalCompositeOperation='copy'
  edge.drawImage(reveal,0,0)
  edge.globalCompositeOperation='source-over'
  edge.drawImage(reveal,0,0)
  const front=new Path2D()
  front.rect(0,0,1680,840)
  if(index>0)front.addPath(new Path2D(outlines[index-1]))
  return {x,y,w,h,depth,cap,reveal,front}
}

export function useKeyMotion(svg:Ref<SVGSVGElement|undefined>,props:SceneProps) {
  let surface:HTMLCanvasElement|undefined
  let rest:HTMLCanvasElement|undefined
  let layers:ReturnType<typeof separate>[]=[]
  let frame=0, previous=0, generation=0
  const down=ref(-1)
  const position=keys.map(()=>0),velocity=keys.map(()=>0),until=keys.map(()=>0)
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const ink=()=>svg.value?.querySelectorAll<SVGGElement>('.key-ink')
  function repaint(now:number) {
    frame=0
    const stage=svg.value?.closest('.portrait')
    const display=stage?.querySelector<HTMLCanvasElement>('canvas.backdrop')
    if(!display || !display.dataset.drawn || !surface || !props.active)return
    const g=display.getContext('2d')
    if (!g) return
    const quiet=reduced?.matches || stage!.classList.contains('still') || !props.visible
    const dt=previous ? Math.max(0,Math.min((now-previous)/1000,.05)) : 1/60
    previous=now
    let running=false
    const marks=ink()
    const steps=Math.max(1,Math.ceil(dt/.009))
    for(let i=0;i<layers.length;i++){
      const goal=quiet?0:down.value===i||now<until[i]?1:0
      if(quiet){position[i]=velocity[i]=0}
      // A damped key spring. Hold at the stop until pointer/key release.
      for(let j=0;j<steps;j++){
        velocity[i]+=((goal-position[i])*1840-61*velocity[i])*dt/steps
        position[i]+=velocity[i]*dt/steps
      }
      if(Math.abs(position[i]-goal)<.002 && Math.abs(velocity[i])<.08){
        position[i]=goal
        velocity[i]=0
      }else running=true
      if(!quiet && now<until[i])running=true
      marks?.[4-i]?.setAttribute('transform','translate(0 '+position[i]*layers[i].depth+')')
    }
    g.clearRect(0,0,display.width,display.height)
    g.drawImage(rest??surface,0,0,display.width,display.height)
    if(position.some(v=>Math.abs(v)>.0001)){
      g.save()
      g.scale(display.width/1680,display.height/840)
      for(let i=4;i>=0;i--){
        const key=layers[i],distance=position[i]*key.depth
        if(distance<=.1)continue
        g.save()
        if(i>0 && position[i-1]<.01)g.clip(key.front,'evenodd')
        g.drawImage(key.reveal,key.x,key.y)
        if(distance>.5){
          g.shadowBlur=6
          g.shadowOffsetY=4
          g.shadowColor='rgba(16,42,80,'+Math.min(.3,distance*.019)+')'
        }
        g.drawImage(key.cap,key.x,key.y+distance)
        g.restore()
      }
      g.restore()
    }
    if(running)frame=requestAnimationFrame(repaint)
    else previous=0
  }
  function schedule(){
    if(!frame && layers.length && props.active)frame=requestAnimationFrame(repaint)
  }
  function clear(){
    if(frame)cancelAnimationFrame(frame)
    previous=frame=0
    down.value=-1
    position.fill(0);velocity.fill(0);until.fill(0)
    const display=svg.value?.closest('.portrait')?.querySelector<HTMLCanvasElement>('canvas.backdrop')
    if(display && surface)display.getContext('2d')?.drawImage(rest??surface,0,0,display.width,display.height)
    ink()?.forEach(mark=>mark.removeAttribute('transform'))
  }
  watch(()=>props.active,async active=>{
    const turn=++generation
    clear()
    layers=[]
    surface=rest=undefined
    if(!active)return
    try {
      const native=svg.value?.closest('.portrait')?.querySelector<HTMLCanvasElement>('canvas.backdrop')?.dataset.surface
      const [plane,base]=await Promise.all([loadSurface(material),loadSurface(native || material)])
      if(turn!==generation)return
      rest=base
      surface=plane
      layers=keys.map((_,i)=>separate(plane,i))
      schedule()
    } catch { /* Original hit paths and the accessible buttons remain available. */ }
  },{immediate:true,flush:'post'})
  function press(i:number){down.value=i;schedule()}
  function pulse(i:number){until[i]=performance.now()+95;schedule()}
  function release(){down.value=-1;schedule()}
  const change=()=>{ if(reduced?.matches)clear() }
  reduced?.addEventListener('change',change)
  window.addEventListener('blur',clear)
  watch(()=>props.visible,live=>{if(!live)clear()})
  onBeforeUnmount(()=>{
    generation++;clear()
    window.removeEventListener('blur',clear)
    reduced?.removeEventListener('change',change)
  })
  return {down,press,release,pulse,clear}
}
