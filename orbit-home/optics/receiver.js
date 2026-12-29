import * as T from '../vendor/three-r188.js'
import { group, metal, batch, tau, clamp, glowTexture, aura, disposeBranch } from './kit.js'

// Unit reflector. The feed sits at the focus of the shallow paraboloid.
// Both the home instrument and inspection model use the same mount.
export function receiver(parent,paint,light) {
  const mount=group(parent,'Radio telescope')
  mount.userData.part='dish'
  const pivot=group(mount,'Elevation bearing')
  const support=batch(),shell=batch(),trim=batch(),lamp=batch()
  const stone=0xb3a094,dark=0x383543,cream=0xf1d5bf
  support.cylinder(0,-.255,0,.28,.093,dark,20)
  support.cone(0,-.128,0,.15,.25,.188,stone,10)
  support.cylinder(0,0,0,.108,.355,dark,20,[Math.PI/2,0,0])
  for(const z of [-.194,.194]){
    support.cylinder(0,0,z,.085,.042,stone,18,[Math.PI/2,0,0])
    support.cylinder(0,0,z*1.15,.035,.022,cream,6,[Math.PI/2,0,0])
  }
  support.mount(mount,paint,'Trunnion')
  const bowl=r=>.474+.273*r*r
  // Unshared normals at the seam, shell lip and recessed backing.
  function skin(reverse,offset) {
    const profile=[]
    for(let i=0;i<=16;i++){
      const r=(reverse?i:16-i)/16
      profile.push(new T.Vector2(r,bowl(r)-offset))
    }
    const geometry=new T.LatheGeometry(profile,64)
    shell.add(geometry,0,0,0,1,1,1,reverse?0x806f6b:cream)
    geometry.dispose()
  }
  skin(false,0);skin(true,.062)
  // Only use the cylinder's outer wall. A cap here would fill the dish.
  const band=new T.CylinderGeometry(1,.987,.061,64,1,true)
  const rim=batch()
  rim.add(band,0,.716,0,1,1,1,0xab9382)
  band.dispose()
  rim.ring(0,.75,0,1,.017,0xffead2,undefined,64)
  rim.ring(0,.688,0,.99,.014,0x4e4043,undefined,64)
  rim.mount(pivot,paint,'Rolled lip')
  for(const r of [.45,.79])trim.ring(0,bowl(r)+.002,0,r,.0045,0x9c7c71)
  for(let k=0;k<12;k++){
    const a=k/12*tau,dx=Math.sin(a),dz=Math.cos(a)
    const spoke=(r,offset)=>[dx*r,bowl(r)+offset,dz*r]
    for(let j=0;j<7;j++){
      trim.rod(spoke(j/7,.002),spoke((j+1)/7,.002),.0046,0xa78573,4)
      trim.rod(spoke(j/7,-.069),spoke((j+1)/7,-.069),.012,0x554952,5)
    }
    trim.sphere(...spoke(.944,.005),.012,dark,8)
    if(k%4===0){
      const outer=spoke(.766,.008)
      trim.sphere(...outer,.044,0x494047)
      trim.rod(outer,[0,1.345,0],.019,0x454049)
      trim.rod(outer,outer.map((v,i)=>v*(i===1?1.096:.92)),.03,0xb39982)
    }
  }
  shell.cylinder(0,.235,0,.084,.49,0x4b4343,16)
  shell.cylinder(0,.34,0,.18,.16,0x94857a,16)
  for(const y of [.26,.34,.405])shell.cylinder(0,y,0,.19,.025,0x322f38,24)
  shell.cylinder(0,.482,0,.10,.086,0x5f514a)
  trim.cylinder(0,.523,0,.06,.042,0xceac8c)
  trim.cylinder(0,1.348,0,.11,.076,0x463941,18)
  trim.cylinder(0,1.398,0,.094,.054,0xbba392)
  trim.cylinder(0,1.465,0,.069,.086,0xffdec2)
  trim.cylinder(0,1.498,0,.077,.016,dark)
  lamp.cylinder(0,1.514,0,.069,.02,0xffc887,18)
  shell.mount(pivot,paint,'Parabolic reflector')
  trim.mount(pivot,paint,'Radial seams and feed')
  lamp.mount(pivot,light,'Feed light',false)
  return {mount,pivot}
}

// This viewport contains only the gimbal. It renders on movement, not at the
// starfield's frame rate. An orthographic camera matches the original view.
export function createDishRenderer(canvas,gl,onLost) {
  const options={alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false}
  const renderer=new T.WebGLRenderer({...options,canvas,context:gl})
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-180,112,179,-59,1,1400)
  camera.position.z=700
  const light=new T.DirectionalLight(0xffe4c4,2.7)
  light.position.set(-6,7,3)
  scene.add(light,new T.HemisphereLight(0xfff2dc,0x94a3cc,1.64))
  const ambient=metal(.73,.06)
  ambient.side=T.DoubleSide
  const emit=new T.MeshBasicMaterial({vertexColors:true})
  const {pivot,mount}=receiver(scene,ambient,emit)
  mount.scale.setScalar(91)
  const tip=aura(pivot,glowTexture(),0xffc377,0,1.52,0,.51,.73)
  const frame=document.createElement('canvas')
  frame.width=canvas.width=584;frame.height=canvas.height=476
  renderer.setSize(584,476,false)
  const copy=frame.getContext('2d')
  const lost=event=>{event.preventDefault();onLost()}
  canvas.addEventListener('webglcontextlost',lost)
  let key=''
  return {
    stamp(ctx,angle,power){
      if(gl.isContextLost())return false
      const a=Math.round(angle*1200)/1200
      const stamp=a+':'+Math.round(power*30)
      if(key!==stamp){
        // The feed's apparent width changes as it turns into the camera.
        const inclination=clamp(.365+.36*(a+.638),.18,.63)
        pivot.rotation.set(inclination,0,-a,'ZXY')
        emit.color.setScalar(.06+.94*power)
        tip.material.opacity=power*.65
        renderer.render(scene,camera)
        copy.clearRect(0,0,584,476)
        copy.drawImage(canvas,0,0)
        key=stamp
      }
      ctx.drawImage(frame,637,111,292,238)
      return true
    },
    dispose(){
      canvas.removeEventListener('webglcontextlost',lost)
      disposeBranch(scene)
      renderer.dispose()
      renderer.forceContextLoss()
    }
  }
}
