import { onBeforeUnmount, reactive, watch, type Ref } from 'vue'
import { keys } from '@/art/keycaps'
import { loadSurface } from '@/art/surfaces'
import type { SceneProps } from './index'

// Each top, skirt and paper fold is cut in its original 1680 × 840 plane.
// Neighbours overlap, so the nearer key also occludes the back key in motion.
const outlines = [
  'M621.5 743Q622 729 660 647Q666 631 676 624L754 568Q770 556 799 562L919 589Q931 591 938 601Q957 628 986.8 688Q991 697 982 703L857 797Q845 808 815 802L637 758Q620 755 621.5 743Z',
  'M835 607L889 500Q891 494 901 487L955 449Q970 436 993 440L1056 454.6L1098 462.7Q1112 464.3 1119.2 478Q1130 494 1139.7 514Q1152 537 1158.8 546Q1163 555 1154 562L1056 638Q1045 648 1018 643Z',
  'M1044 490L1091 396Q1095 385 1104 375L1156 313Q1168 296 1195 299L1342 324Q1358 326 1364 338L1401.3 406Q1405 414 1399 423L1311 530Q1300 545 1270 540L1060 499Z',
  'M1318.4 289.6Q1318 282 1360 202Q1364 194 1375 187L1408 158Q1420 147 1441 151.2L1533 165.5Q1545 167 1551 183L1577 238Q1581 246 1574 252L1504 319Q1496 328 1474 325L1333 303Q1315 301 1318.4 289.6Z',
  'M1477 163L1517 84Q1520 76 1526 72L1557 46Q1567 38 1582 41L1655 52Q1669 54 1675 68L1681 80V146L1640 184Q1635 191 1617 188L1487 170Q1475 169 1477 163Z',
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
  const matte=g.getImageData(0,0,w,h)
  const subject=matte.data
  // Reconstruct the small section of each skirt normally hidden by the
  // nearer key. Sample along its two foreshortened edges, not across the
  // printed top. The front cap is composited last at its *current* depth.
  let blocked:Uint8ClampedArray|undefined
  if(index===1||index===2||index===4){
    g.clearRect(x,y,w,h)
    g.globalCompositeOperation='source-over'
    g.lineWidth=4
    const front=new Path2D(outlines[index-1])
    g.fill(front)
    g.stroke(front)
    blocked=g.getImageData(0,0,w,h).data
    g.putImageData(matte,0,0)
  }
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
  const edgeSlope=index===4?.136:.19
  const lower=(i:number,j:number)=>index===1?j>598&&i>900:index===2?j>477&&i>1095:index===4?j>169&&i>1516:false
  function skirtSample(col:number,row:number){
    const low=lower(col+x,row+y)
    // Continue the contact-side bevel downwards, and the lower rim to the
    // left. Look for an unobstructed texel on that same line.
    for(let step=1;step<100;step++){
      const cx=col+(low?step:Math.round(step*.461))
      const cy=row+(low?Math.round(step*edgeSlope):-step)
      if(cx>=w||cy<0||cy>=h)break
      const offset=4*(cy*w+cx)
      if(!blocked![offset+3]){
        const inset=4+(row+col*3)%3
        const u=cx+(low?inset:Math.round(.461*inset))
        const v=cy+(low?Math.round(edgeSlope*inset):-inset)
        if(u<w&&v>=0&&v<h)return 4*(v*w+u)
        return offset
      }
    }
    return 4*(row*w+col)
  }
  for(let col=0;col<w;col++){
    let run=0
    let sample=0
    for(let row=0;row<h;row++){
      const i=(row*w+col)*4
      if(!occlusion[i+3]){run=0;continue}
      if(!run){
        sample=4*(Math.max(0,row-7)*w+col)
      }
      if(run<=depth+9){
        let from=sample
        const u=x+col,v=y+row
        // A moving front switch can expose the desktop between two keys.
        // Clear the old rear silhouette before laying the moving caps down.
        if(index===0||index===1||index===3){
          const join=index===0?853:index===1?1062:1483
          const seam=index===0?576:index===1?456:159
          if(u>join-3&&v<seam+28)from=4*((seam-y-12)*w+join-x-7)
          if((index===0&&u>916&&v>600)||(index===1&&u>1098&&v>479)||(index===3&&u>1515&&v>170)){
            const dx=Math.min(w-col-1,31)
            from=4*(Math.min(h-1,row+Math.round(dx*(index===3?.14:.19)))*w+col+dx)
          }
        }
        if(index===0&&u>936&&v>620){
          from=4*((Math.min(674,v+16)-y)*w+Math.min(w-1,col+23))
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
      const from=blocked?.[i+3]&&subject[i+3]?skirtSample(col,row):i
      subject[i]=original[from]
      subject[i+1]=original[from+1]
      subject[i+2]=original[from+2]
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
  let rest:HTMLCanvasElement|undefined
  let layers:ReturnType<typeof separate>[]=[]
  let frame=0, previous=0, generation=0
  // Owners are physical keys or pointers. Lifting one must not release a
  // different finger, even when both are holding the same illustrated key.
  const held=reactive(new Map<string,number>())
  function down(i:number){
    for(const value of held.values())if(value===i)return true
    return false
  }
  const position=keys.map(()=>0),velocity=keys.map(()=>0),until=keys.map(()=>0)
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const ink=()=>svg.value?.querySelectorAll<SVGGElement>('.key-ink')
  function repaint(now:number) {
    frame=0
    const stage=svg.value?.closest('.portrait')
    const display=stage?.querySelector<HTMLCanvasElement>('canvas.backdrop')
    if(!display || !display.dataset.drawn || !rest || !props.active)return
    const g=display.getContext('2d')
    if (!g) return
    const quiet=reduced?.matches || stage!.classList.contains('still') || !props.visible
    const dt=previous ? Math.max(0,Math.min((now-previous)/1000,.05)) : 1/60
    previous=now
    let running=false
    const marks=ink()
    const steps=Math.max(1,Math.ceil(dt/.009))
    const dirty=new Path2D()
    let redraw=false
    for(let i=0;i<layers.length;i++){
      const before=position[i]
      const goal=quiet?0:down(i)||now<until[i]?1:0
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
      if(before!==position[i]){
        const {x,y,w,h,depth}=layers[i]
        dirty.rect(x-14,y-14,w+28,h+depth+35)
        redraw=true
      }
      marks?.[4-i]?.setAttribute('transform','translate(0 '+position[i]*layers[i].depth+')')
    }
    if(redraw&&position.every(value=>value===0)){
      // A 720-wide compact canvas maps the outlines at a fractional scale.
      // A single native blit on settling removes any antialiased clip edge.
      g.clearRect(0,0,display.width,display.height)
      g.drawImage(rest,0,0,display.width,display.height)
    }else if(redraw){
      g.save()
      g.scale(display.width/1680,display.height/840)
      // Reset just the region travelled since the previous frame. The
      // ordered redraw also preserves occlusion between two adjacent keys.
      g.clip(dirty)
      g.drawImage(rest,0,0,1680,840)
      const traveling=(i:number)=>i>=0&&position[i]*layers[i].depth>.1
      for(let i=0;i<layers.length;i++){
        if(!traveling(i))continue
        const key=layers[i]
        g.save()
        if(i>0&&!traveling(i-1))g.clip(key.front,'evenodd')
        g.drawImage(key.reveal,key.x,key.y)
        g.restore()
      }
      for(let i=layers.length-1;i>=0;i--){
        if(!traveling(i)&&!traveling(i-1))continue
        const key=layers[i],distance=position[i]*key.depth
        g.save()
        if(i>0&&!traveling(i-1))g.clip(key.front,'evenodd')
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
    held.clear()
    position.fill(0);velocity.fill(0);until.fill(0)
    const display=svg.value?.closest('.portrait')?.querySelector<HTMLCanvasElement>('canvas.backdrop')
    if(display?.dataset.drawn==='shen-jiahe' && rest){
      display.getContext('2d')?.drawImage(rest,0,0,display.width,display.height)
    }
    ink()?.forEach(mark=>mark.removeAttribute('transform'))
  }
  watch(()=>props.active,(active,_,cleanup)=>{
    generation++
    clear()
    layers=[]
    rest=undefined
    const stage=svg.value?.closest('.portrait')
    const display=stage?.querySelector<HTMLCanvasElement>('canvas.backdrop')
    if(!active||!display||!stage)return
    // Rotation and zoom can switch between compact and full artwork. Save
    // the decoded edition that was actually drawn, including a fallback.
    async function align(){
      if(!display?.dataset.drawn)return
      const turn=++generation
      const native=display.dataset.fallback||display.dataset.surface||material
      try{
        const base=await loadSurface(native)
        if(turn!==generation||!props.active)return
        rest=base
        const plane=base.width===1680?base:document.createElement('canvas')
        if(plane!==base){
          plane.width=1680;plane.height=840
          const ctx=plane.getContext('2d')!
          ctx.imageSmoothingQuality='high'
          ctx.drawImage(base,0,0,1680,840)
        }
        layers=keys.map((_,i)=>separate(plane,i))
        position.fill(0);velocity.fill(0)
        schedule()
      }catch{ /* The SVG buttons and audio still work if a plate is missing. */ }
    }
    display.addEventListener('surface-ready',align)
    const motion=new MutationObserver(schedule)
    motion.observe(stage,{attributes:true,attributeFilter:['class']})
    cleanup(()=>{
      motion.disconnect()
      display.removeEventListener('surface-ready',align)
    })
    void align()
  },{immediate:true,flush:'post'})
  function press(i:number,owner:string){held.set(owner,i);schedule()}
  function pulse(i:number){until[i]=performance.now()+95;schedule()}
  function release(owner:string){if(held.delete(owner))schedule()}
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
