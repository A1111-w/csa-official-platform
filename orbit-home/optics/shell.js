import * as T from '../vendor/three-r188.js'
import { group, batch, tau, rng, aura } from './kit.js'
import {receiver} from './receiver.js'

const graphite=0x272532,gunmetal=0x514c54,copper=0xcb5926,ivory=0xe1cbb1,shadow=0x867777,cream=0xffdcad
const H=Math.PI/2
function dishStand(parent,m){
  const anchor=group(parent,'Antenna service plinth',-1.10,2.59,1.86)
  anchor.userData.part='dish'
  const blocks=batch()
  blocks.cone(0,-.598,0,.334,.41,.197,gunmetal,24)
  blocks.beveled(0,-.49,0,1.01,.17,.93,.05,graphite)
  blocks.beveled(0,-.385,0,.94,.16,.87,.04,ivory)
  for(const x of [-.39,.39])for(const z of [-.36,.36])
    blocks.cylinder(x,-.295,z,.033,.028,gunmetal,6)
  blocks.mount(anchor,m.body,'Receiver foot')
  const head=receiver(anchor,m.shell,m.jewel)
  head.mount.scale.setScalar(1.03)
  return head.pivot
}
function antenna(parent,m){
  const mast=group(parent,'Telemetry mast',-1.88,1.94,-1.45)
  mast.userData.part='tower'
  const truss=batch(),beacons=batch()
  // The tower sits on a braced outrigger over the rear service wall.
  truss.beveled(0,.087,0,1.008,.18,.91,.041,gunmetal)
  for(const z of [-.305,.305]){
    truss.box(.165,-.062,z,1.345,.164,.149,graphite)
    truss.rod([-.42,-.06,z],[.25,-.887,z],.071,shadow)
    truss.box(.166,-.733,z,.124,1.248,.164,gunmetal)
    truss.cylinder(.045,-.704,z,.068,.107,gunmetal,8,[0,0,H])
  }
  for(const x of [-.33,.33])for(const z of [-.33,.33]){
    truss.cylinder(x,.19,z,.084,.108,shadow,8)
    truss.cylinder(x,.236,z,.052,.08,graphite,6)
  }
  for(let n=0;n<3;n++)truss.pipe([[.59,-1.5,.45+.09*n],[.21,-1.38,.45+.09*n],[-.084,-.37,.45+.09*n],[-.21,.26,.45+.09*n],[-.06,.44,.44],[.05,.51,.27]],.032,n===1?copper:graphite)

  const leg=(x,z,level)=>{
    const r=.334-level*.034
    return [x*r,.2+level*.407,z*r]
  }
  for(const x of [-1,1])for(const z of [-1,1]){
    truss.rod(leg(x,z,0),leg(x,z,7),.027,shadow)
    for(let k=0;k<7;k++){
      truss.rod(leg(x,z,k),leg(-x,z,k+1),.019,0xa99585,5)
      truss.rod(leg(x,z,k),leg(x,-z,k+1),.017,0x796d67,5)
      if(x===1)truss.rod(leg(x,z,k),leg(-x,z,k),.017,0xb99e83,5)
      if(z===1)truss.rod(leg(x,z,k),leg(x,-z,k),.017,0xb99e83,5)
    }
  }
  truss.cylinder(0,1.89,0,.059,3.62,graphite,10)
  for(const x of [-.35,0,.35]){
    truss.beveled(x,2.46,.12,.185,.674,.339,.035,0xaca096)
    truss.box(x,2.46,.294,.132,.59,.02,gunmetal)
    for(let j=0;j<4;j++)truss.cylinder(x,2.26+j*.126,.31,.037,.024,0xb7aa9a,7,[H,0,0])
    truss.box(x,2.53,-.071,.14,.21,.25,shadow)
    truss.cylinder(x,2.95,.15,.014,.46,cream,6)
  }
  for(const k of [3.08,3.18,3.26])truss.cylinder(0,k,0,.127,.05,k>3.2?copper:shadow)
  truss.cylinder(0,3.61,0,.018,1.12,cream,7)
  beacons.cylinder(0,4.16,0,.046,.14,0xffc862)
  for(const x of [-.3,.3]) {
    truss.cylinder(x,3,0,.014,.86,shadow,7)
    beacons.cylinder(x,3.47,0,.032,.08,0xff7d35,10)
  }
  truss.mount(mast,m.body,'Mast lattice')
  beacons.mount(mast,m.amber,'Tracking beacons',false)
  const signal=aura(mast,m.halo,0xff883c,0,4.2,0,.81,.68)
  const pulses=[]
  for(let i=0;i<3;i++){
    const torus=new T.Mesh(new T.TorusGeometry(.5,.011,6,56),
      new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0x73ffdf}))
    torus.position.set(0,4.15,0)
    torus.rotation.x=H
    torus.visible=false
    torus.userData.ignoreHit=true
    mast.add(torus);pulses.push(torus)
  }
  return {signal,pulses}
}

// Two independent rotating leaves over a ribbed hemisphere.
// Longitude wraps around +Z towards +X. The meridian aperture faces +Z.
function observatory(parent,m){
  const dome=group(parent,'Optical observatory',.76,2.13,-1.54)
  dome.userData.part='dome'
  const ring=batch(),lamps=batch()
  for(const [height,r,h,shade] of [[.04,1.588,.13,graphite],[.155,1.56,.19,gunmetal],[.255,1.605,.07,shadow],[.354,1.634,.13,ivory],[.462,1.626,.062,graphite],[.516,1.619,.064,0xd4bda3]]){
    ring.cylinder(0,height,0,r,h,shade,56)
  }
  for(let j=0;j<48;j++){
    const a=j*tau/48,u=Math.sin(a),v=Math.cos(a)
    ring.box(u*1.568,.166,v*1.568,.174,.118,.026,graphite,[0,a,0])
    if(j%6<4)lamps.box(u*1.584,.166,v*1.584,.14,.064,.017,0xff9945,[0,a,0])
    if(j%3===0){
      ring.box(u*1.645,.36,v*1.645,.079,.075,.012,copper,[.08,a,-.36])
      ring.box(u*1.596,.192,v*1.596,.06,.254,.053,0x614f47,[0,a,0])
    }
    ring.sphere(u*1.64,.402,v*1.64,.012,graphite,7)
  }
  ring.mount(dome,m.body,'Dome bearing rail')
  lamps.mount(dome,m.amber,'Observation status band',false)
  const body=group(dome,'Azimuth housing',0,.548,0)
  body.rotation.y=.17
  const gap=.487, radius=1.59
  function shell(parent,a0,a1,R,columns,shutter) {
    const lining=batch()
    const palette=shutter?[0xccc1b0,0xd7c3b0,0xc5b7a6]:[0xcdb6a4,0xe1c9b2,0xd7c1ac,0xdbc4ad]
    const p=(a,t,r)=>[r*Math.cos(t)*Math.sin(a),r*Math.sin(t),r*Math.cos(t)*Math.cos(a)]
    const paint=rng(5017)
    for(let i=0;i<columns;i++){
      const left=a0+(a1-a0)*i/columns,right=a0+(a1-a0)*(i+1)/columns
      const row=[0,.155,.58,1.037,1.559]
      for(let j=0;j<row.length-1;j++){
        const start=row[j],end=row[j+1]
        const cap=new T.SphereGeometry(R,5,6,left+H,right-left,H-end,end-start)
        lining.add(cap,0,0,0,1,1,1,new T.Color(palette[(i+j*5)%palette.length]).multiplyScalar(paint(.92,1.06)))
        cap.dispose()
        for(let k=0;k<5;k++){
          const a=left+(right-left)*k/5,b=left+(right-left)*(k+1)/5
          lining.rod(p(a,start,R),p(b,start,R),.009,gunmetal,5)
        }
        if(j<3){
          for(const a of [left+.03,right-.03]){
            const t=start+.037
            lining.sphere(...p(a,t,R+.002),.011,0x534b43,6)
          }
        }
      }
      for(let j=0;j<16;j++){
        lining.rod(p(left,j*H/16,R),p(left,(j+1)*H/16,R),shutter?.013:.012,0x3b3338,5)
      }
    }
    for(const a of [a0,a1])for(let j=0;j<24;j++){
      const t=j*H/24
      lining.rod(p(a,t,R-.018),p(a,t+H/24,R-.018),.028,0x625755)
    }
    lining.mount(parent,m.shell,shutter?'Sliding alloy shutter':'Ceramic shell bands')
  }
  shell(body,gap,tau-gap,radius,14,false)
  const shadowSkin=new T.Mesh(
    new T.SphereGeometry(radius-.053,48,16,H+gap,tau-gap*2,0,H),
    new T.MeshBasicMaterial({color:0x14292a,side:T.BackSide})
  )
  body.add(shadowSkin)
  const interior=batch()
  interior.cylinder(0,-.047,0,1.584,.125,0x162429,48)
  for(const [r,y] of [[1.368,.395],[1.196,.821],[.854,1.215]])interior.ring(0,y,0,r,.018,0x344344)
  for(let i=0;i<7;i++){
    const a=2.23+.17*i
    interior.box(Math.sin(a)*1.161,.885,Math.cos(a)*1.161,.179,.126,.044,0x395e52,[0,a,0])
  }
  interior.mount(body,m.bronze,'Telescope baffling',false)
  const leaves=[]
  for(const s of [-1,1]){
    const pivot=group(body,'Meridian shutter '+s)
    shell(pivot,s<0?-gap-.035:0,s<0?0:gap+.035,radius+.045,1,true)
    leaves.push(pivot)
  }
  const scope=group(body,'Telescope')
  scope.rotation.y=-.128
  scope.position.z=.091
  const frame=batch(),lens=batch()
  frame.cylinder(0,.068,.33,.49,.155,0x262634,32)
  frame.cylinder(0,.156,.33,.42,.058,0x998070,32)
  for(const x of [-.272,.272]){
    frame.box(x,.354,.34,.086,.39,.27,0x746961)
    frame.cylinder(x,.527,.34,.13,.102,0xbeae97,18,[0,0,H])
  }
  for(const x of [-.341,.341]){
    frame.cylinder(x,.527,.34,.087,.057,graphite,16,[0,0,H])
    frame.cylinder(x*1.082,.527,.34,.053,.022,cream,8,[0,0,H])
  }
  for(let i=0;i<18;i++){
    const t=tau*i/18
    frame.cylinder(Math.sin(t)*.425,.147,.33+Math.cos(t)*.425,.018,.023,graphite,6)
  }
  frame.mount(scope,m.body,'Telescope elevation mount')
  const barrel=group(scope,'Optical tube',0,.53,.34)
  const tube=batch()
  for (const [z,r,h,co] of [[-.248,.233,.49,graphite],[.037,.285,.187,shadow],[.229,.213,.336,ivory],[.468,.265,.169,gunmetal],[.685,.215,.307,0xb2a596],[.84,.234,.072,ivory],[.874,.186,.033,graphite]])tube.cylinder(0,0,z,r,h,co,28,[H,0,0])
  for(const z of [-.12,.135,.287,.613,.778])tube.ring(0,0,z,.223,.016,0x393746,[0,0,0],28)
  lens.cylinder(0,0,.898,.158,.012,0x66ffca,32,[H,0,0])
  lens.cylinder(-.045,.045,.906,.045,.005,0xe4fff2,18,[H,0,0])
  tube.mount(barrel,m.bronze,'Optical tube and focus rings')
  lens.mount(barrel,m.jewel,'Lens coating',false)
  const flare=aura(barrel,m.halo,0x8affcf,0,0,.924,.87,.75)
  return {leaves,barrel,flare}
}

export function buildSkyDeck(parent,m){
  const az=dishStand(parent,m)
  const mast=antenna(parent,m)
  const scope=observatory(parent,m)
  return (state,pose,seconds,ping)=>{
    az.rotation.set(0,.986,-pose.tilt,'YXZ')
    const gap=(1-pose.cover)*.586
    scope.leaves[0].rotation.y=-gap
    scope.leaves[1].rotation.y=gap
    scope.barrel.rotation.x=-.438+.42*pose.cover
    scope.flare.material.opacity=pose.energy*(.54+Math.sin(seconds*.8)*.08)
    scope.barrel.position.z=.34-.13*pose.cover
    mast.signal.material.opacity=pose.energy*(.47+.38*Math.pow(Math.sin(seconds*2.3),6))
    mast.pulses.forEach((wave,i)=>{
      const phase=ping-i*.17
      wave.visible=phase>=0&&phase<=.66&&state.power
      if(!wave.visible)return
      wave.scale.setScalar(.7+phase*4.2)
      wave.position.y=4.2+phase*.9
      wave.material.opacity=.9*(1-phase/.66)
    })
  }
}
