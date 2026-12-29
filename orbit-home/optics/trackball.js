import {clamp} from './kit.js'

// A tap is committed only on release. A second finger promotes the gesture
// to a pinch and cannot accidentally toggle equipment as it leaves.
export function installTrackball(canvas,camera,home,{hit,wake,travel,select,hover,extent,angle,tilt}){
  const listeners=new AbortController()
  const pointers=new Map()
  let pinch=null,last=0,driftX=0,driftY=0,hoverFrame=0
  const listen=(event,fn)=>canvas.addEventListener(event,fn,{signal:listeners.signal,passive:false})
  function stop(){driftX=driftY=0}
  function cancel(){
    stop()
    pinch=null
    for(const id of pointers.keys())if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)
    pointers.clear()
    cancelAnimationFrame(hoverFrame)
    hover('')
  }
  function reset(){cancel();Object.assign(camera,home);wake()}
  function rotate(x,y){
    camera.azimuth+=x
    camera.pitch=clamp(camera.pitch+y,-1.22,1.37)
    travel()
  }
  function boundPan(){
    const lim=Math.max(0,1-1/camera.zoom)*6.7
    camera.panX=clamp(camera.panX,-lim,lim)
    camera.panY=clamp(camera.panY,-lim,lim)
  }
  function zoom(factor,x=0,y=0){
    const before=camera.zoom,{halfWidth,halfHeight}=extent()
    camera.zoom=clamp(before*factor,.75,3.65)
    const f=1/before-1/camera.zoom
    camera.panX+=x*halfWidth*f
    camera.panY+=y*halfHeight*f
    boundPan()
    travel()
  }
  function pan(dx,dy){
    const {halfHeight}=extent()
    const scale=2*halfHeight/canvas.clientHeight/camera.zoom
    camera.panX-=dx*scale
    camera.panY+=dy*scale
    boundPan()
    travel()
  }
  function zoomAt(factor,px,py){
    const r=canvas.getBoundingClientRect()
    zoom(factor,2*(px-r.left)/r.width-1,1-2*(py-r.top)/r.height)
  }
  function pair(){
    const [a,b]=pointers.values()
    return {d:Math.max(4,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2}
  }
  listen('pointerdown',e=>{
    if(e.button!==0||pointers.size>=2)return
    stop()
    cancelAnimationFrame(hoverFrame)
    hover('')
    canvas.focus({preventScroll:true})
    last=e.timeStamp
    const part=e.shiftKey?'':hit(e.clientX,e.clientY)
    pointers.set(e.pointerId,{
      x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,tap:!e.shiftKey,
      part,initial:angle(),tuning:part==='dish'
    })
    canvas.setPointerCapture(e.pointerId)
    if(pointers.size===2){
      pinch=pair()
      for(const p of pointers.values()){p.tap=false;p.tuning=false}
    }
  })
  listen('pointermove',e=>{
    const p=pointers.get(e.pointerId)
    if(!p){
      if(e.pointerType==='mouse'&&!pointers.size){
        cancelAnimationFrame(hoverFrame)
        hoverFrame=requestAnimationFrame(()=>hover(hit(e.clientX,e.clientY)))
      }
      return
    }
    if(p.tap&&Math.hypot(e.clientX-p.ox,e.clientY-p.oy)<5)return
    p.tap=false
    const dx=e.clientX-p.x,dy=e.clientY-p.y
    p.x=e.clientX;p.y=e.clientY
    if(pinch){
      const now=pair()
      zoomAt(now.d/pinch.d,now.x,now.y)
      pan(now.x-pinch.x,now.y-pinch.y)
      pinch=now
      return
    }
    if(p.tuning){
      tilt(clamp(p.initial-(p.x-p.ox)*.4+(p.y-p.oy)*.31,3,63))
      return
    }
    if(e.shiftKey){pan(dx,dy);stop();return}
    const rate=3.88/Math.max(330,Math.min(canvas.clientHeight,canvas.clientWidth))
    const a=-dx*rate,b=dy*rate
    rotate(a,b)
    const delta=clamp((e.timeStamp-last)*.001,.012,.14)
    last=e.timeStamp
    driftX=clamp(.41*driftX+.59*a/delta,-3.6,3.6)
    driftY=clamp(.41*driftY+.59*b/delta,-2,2)
  })
  // In the model viewport a captured drag belongs to the camera. Prevent
  // the browser's momentum gesture from swallowing the next control tap.
  listen('touchmove',e=>{
    if(e.cancelable&&pointers.size&&[...pointers.values()].some(p=>!p.tap))e.preventDefault()
  })
  listen('pointerup',e=>{
    const p=pointers.get(e.pointerId)
    if(!p)return
    pointers.delete(e.pointerId)
    if(pinch||e.timeStamp-last>70)stop()
    pinch=null
    if(p.tap&&Math.hypot(p.ox-e.clientX,p.oy-e.clientY)<5){
      const id=p.part
      if(id)select(id)
    }
    wake()
  })
  for(const name of ['pointercancel','lostpointercapture'])listen(name,e=>{
    const p=pointers.get(e.pointerId)
    if(!p)return
    if(p.tuning&&!p.tap)tilt(p.initial)
    cancel()
  })
  listen('pointerleave',()=>{cancelAnimationFrame(hoverFrame);hover('')})
  listen('wheel',e=>{
    if(e.ctrlKey||e.metaKey)return
    e.preventDefault()
    const unit=e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1
    zoomAt(Math.exp(-clamp(e.deltaY*unit,-150,150)*.002),e.clientX,e.clientY)
  })
  listen('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return
    stop()
    switch(e.key){
      case 'ArrowLeft':rotate(-.16,0);break
      case 'ArrowRight':rotate(.16,0);break
      case 'ArrowUp':rotate(0,.11);break
      case 'ArrowDown':rotate(0,-.11);break
      case '+':case '=':zoom(1.17);break
      case '-':zoom(1/1.17);break
      case 'Home':case '0':reset();break
      default:return
    }
    e.preventDefault()
  })
  return {
    advance(dt,active){
      if(!active)stop()
      if(pointers.size||Math.abs(driftX)+Math.abs(driftY)<.008)return false
      rotate(driftX*dt,driftY*dt)
      driftX*=Math.exp(-dt*8.4)
      driftY*=Math.exp(-dt*8.4)
      return true
    },
    zoom,reset,cancel,
    dispose(){listeners.abort();cancel()}
  }
}
