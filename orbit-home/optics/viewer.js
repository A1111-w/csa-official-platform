import * as T from '../vendor/three-r188.js'
import { V, group, metal, luminous, glowTexture, disposeBranch, clamp } from './kit.js'
import { buildIsland } from './island.js'
import { buildCabin } from './cabin.js'
import { buildSkyDeck } from './shell.js'
import { economical, fastLighting } from './light.js'
import { installTrackball } from './trackball.js'

// Keep the site camera fixed. Only the close-up owns an orbit camera,
// lights and a depth buffer. A lost context retires this instance.
export function createViewer(canvas,gl,options) {
  const fast=economical(gl)
  const world=new T.Scene()
  const engine=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  engine.localClippingEnabled=true
  engine.setClearColor(0x000000,0)
  const view=new T.OrthographicCamera(-8,8,8,-8,.1,65)
  const station=group(world,'Island observatory')
  const m={
    body:metal(.72,.105), bronze:metal(.58,.29), shell:metal(.68,.09),
    amber:luminous(),jewel:luminous(),gems:luminous(),halo:glowTexture(),lamps:[],
  }
  m.body.side=T.FrontSide
  m.shell.side=T.DoubleSide
  m.gems.side=T.DoubleSide
  const sky=new T.HemisphereLight(0xcfd8fe,0x8995c3,1.18)
  const sun=new T.DirectionalLight(0xffe2c2,3.57)
  const rim=new T.DirectionalLight(0xbcd3ff,1.23)
  sun.position.set(-5.1,8.2,4.9)
  rim.position.set(4.1,3.2,-6.5)
  world.add(sun,rim,sky)
  const shadow=sun.shadow
  sun.castShadow=true
  engine.shadowMap.enabled=!fast
  engine.shadowMap.type=T.PCFShadowMap
  engine.shadowMap.autoUpdate=false
  engine.shadowMap.needsUpdate=true
  Object.assign(shadow.camera,{left:-6.7,right:6.7,top:7,bottom:-7,near:2,far:23})
  shadow.camera.updateProjectionMatrix()
  shadow.bias=-.00024
  shadow.normalBias=.018
  shadow.radius=1.68
  const mapSize=canvas.clientWidth<700?1024:2048
  shadow.mapSize.set(mapSize,mapSize)
  let state=options.read()
  const pose={energy:+state.power,cover:+!state.opened,hatch:+state.door,tilt:state.angle}
  let frame=0,later=0,previous=0,start=performance.now(),flashed=-Infinity
  let dead=false,track
  let cabin,deck,island,light
  const ray=new T.Raycaster(),cursor=new T.Vector2()
  const pickable=[]
  const aim=V(0,0,0),x=V(0,0,0),y=V(0,0,0)
  const focus=V(0,.28,0)
  const home={azimuth:.735,pitch:.388,zoom:1,panX:0,panY:0}
  const camera={...home}
  let halfWidth=7.35,halfHeight=7.35
  let density=1,lastWidth=0,lastHeight=0
  function setViewport(interacting=false){
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight)
    const aspect=w/h
    const span=6.98 / Math.min(1,aspect)
    halfHeight=span
    halfWidth=span*aspect
    const budget=fast?(interacting?201000:930000):1590000
    const ratio=Math.min(density,window.devicePixelRatio||1,Math.sqrt(budget/(w*h)))
    const width=Math.round(w*ratio),height=Math.round(h*ratio)
    if(lastWidth===width&&lastHeight===height)return
    lastWidth=width;lastHeight=height
    engine.setSize(width,height,false)
  }
  function locate(){
    const {azimuth:a,pitch:p,zoom:z,panX,panY}=camera
    view.left=-halfWidth/z;view.right=-view.left
    view.top=halfHeight/z;view.bottom=-view.top
    view.updateProjectionMatrix()
    x.set(Math.cos(a),0,-Math.sin(a))
    y.set(-Math.sin(p)*Math.sin(a),Math.cos(p),-Math.sin(p)*Math.cos(a))
    aim.copy(focus).addScaledVector(x,panX).addScaledVector(y,panY)
    view.position.set(Math.sin(a)*Math.cos(p),Math.sin(p),Math.cos(a)*Math.cos(p))
    view.position.multiplyScalar(23).add(aim)
    view.lookAt(aim)
    view.updateMatrixWorld()
  }
  function hit(clientX,clientY){
    const r=canvas.getBoundingClientRect()
    cursor.set(2*(clientX-r.left)/r.width-1,1-2*(clientY-r.top)/r.height)
    ray.setFromCamera(cursor,view)
    const hit=ray.intersectObjects(pickable,false).find(item=>{
      for(let node=item.object;node;node=node.parent)if(!node.visible)return false
      return true
    })
    for(let node=hit?.object;node;node=node.parent){
      if(node.userData.part)return node.userData.part
    }
    return ''
  }
  let travelUntil=0
  function travel(){
    travelUntil=performance.now()+130
    wake()
  }
  function wake(){
    clearTimeout(later)
    if(!dead&&!frame&&!document.hidden)frame=requestAnimationFrame(draw)
  }
  function draw(now){
    frame=0
    if(dead||document.hidden||gl.isContextLost())return
    const animate=options.active()
    const dt=clamp((now-previous)/1000,.001,.105)
    previous=now
    let moving=track.advance(dt,animate)
    const t=animate?(now-start)*.001:0
    function steer(key,value,rate,occluder=true){
      if(pose[key]===value)return
      if(occluder)engine.shadowMap.needsUpdate=true
      const d=value-pose[key]
      if(!animate||Math.abs(d)<.001){pose[key]=value;return}
      pose[key]+=d*(1-Math.exp(-dt*rate))
      moving=true
    }
    steer('energy',+state.power,8,false)
    steer('hatch',+state.door,8)
    steer('cover',+!state.opened,6)
    steer('tilt',state.angle,15)
    const p=pose.energy
    m.amber.color.setScalar(.032+p*.968)
    m.jewel.color.setScalar(.03+p*.97)
    island.bounce(p)
    m.gems.color.setScalar(.057+.943*p)
    for(const lamp of m.lamps)lamp.material.opacity=.61*p
    for(const halo of island.halos)halo.material.opacity=p*(.388+.055*Math.sin(t*1.7))
    const pulse=animate?(now-flashed)*.001:Infinity
    cabin.hatch(pose.hatch,p)
    cabin.control(state.mode,p,t,state.quality)
    deck(state,pose,t,pulse)
    const changing=now<travelUntil||moving||pulse<1.06
    if(fast)setViewport(changing)
    light?.(pose)
    locate()
    engine.render(world,view)
    if(moving||pulse<1.06)wake()
    else if(changing)later=setTimeout(wake,150)
    else if(animate&&state.power&&!fast)later=setTimeout(wake,116)
  }
  function dispose(){
    if(dead)return
    dead=true
    clearTimeout(later)
    cancelAnimationFrame(frame)
    track?.dispose()
    disposeBranch(world)
    engine.dispose()
    if(!gl.isContextLost())engine.forceContextLoss()
  }
  try{
    island=buildIsland(station,m)
    cabin=buildCabin(station,m)
    deck=buildSkyDeck(station,m)
    if(fast)light=fastLighting(station)
    station.traverse(node=>{if(node.isMesh&&!node.userData.ignoreHit)pickable.push(node)})
    density=canvas.clientWidth<700?2:1.55
    setViewport()
    track=installTrackball(canvas,camera,home,{
      hit,wake,travel,angle:()=>-state.angle*180/Math.PI,tilt:options.tilt,select:options.select,hover:options.hover,
      extent:()=>({halfWidth,halfHeight})
    })
    draw(performance.now())
    if(gl.isContextLost())throw Error('Renderer unavailable')
  } catch(error){
    dispose()
    throw error
  }
  return {
    sync(next,part){
      state=next
      if(part==='tower'&&state.power)flashed=performance.now()
      wake()
    },
    resize(){setViewport();wake()},
    refresh(){if(document.hidden){track.cancel();previous=0;cancelAnimationFrame(frame);frame=0;clearTimeout(later)}else wake()},
    zoom:track.zoom,reset:track.reset,dispose
  }
}
