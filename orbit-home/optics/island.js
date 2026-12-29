import * as T from '../vendor/three-r188.js'
import { V, batch, group, metal, aura, tau, rng } from './kit.js'

const coal=0x282633, steel=0x6f6768, deck=0xa18c81, gold=0xdc8032
function basalt(b,random,x,y,z,r,h){
  const n=5+Math.floor(random(0,3)),start=random(0,tau)
  const top=[],ledge=[],base=[],toe=[]
  const tone=random(.6,1.25)
  const tint=new T.Color(0x534b56).multiplyScalar(tone)
  const center=V(x,y+random(.01,.08),z)
  for(let i=0;i<n;i++){
    const a=start+tau*(i+random(-.12,.12))/n
    const dx=Math.sin(a),dz=Math.cos(a),size=r*random(.88,1.18)
    const edge=y+random(-.095,.04)
    top.push(V(x+dx*size*.88,edge,z+dz*size*.88))
    ledge.push(V(x+dx*size,edge-random(.042,.14),z+dz*size))
    base.push(V(x+dx*size*.88,edge-h*random(.53,.84),z+dz*size*.88))
    toe.push(V(x*.90+dx*size*.54,edge-h*random(.83,1.14),z*.90+dz*size*.54))
  }
  const bottom=V(.89*x,y-h*1.16,.89*z)
  function color(t){return tint.clone().multiplyScalar(t*random(.85,1.12))}
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    b.face(center,top[i],top[j],color(1.3))
    b.face(top[i],ledge[i],ledge[j],color(1.85))
    b.face(top[j],top[i],ledge[j],color(1.4))
    b.face(ledge[i],base[i],base[j],color(.76))
    b.face(ledge[j],ledge[i],base[j],color(.65))
    b.face(base[i],toe[i],toe[j],color(.59))
    b.face(base[j],base[i],toe[j],color(.82))
    b.face(toe[j],toe[i],bottom,color(.39))
  }
  if(r>.38){
    for (let i=0;i<4;i++){
      const a=random(0,tau),rr=random(.14,.64)*r
      const p=center.clone().lerp(top[i%n],.72)
      b.rod([p.x, p.y+.005, p.z],[p.x+Math.sin(a)*rr, p.y, p.z+Math.cos(a)*rr],random(.003,.011),random(0,1)>.4?0x9f8c81:0x1d1b27,4)
    }
  }
}
function crystal(b,x,y,z,r,h,random){
  const top=V(x,y+h*.63,z),bottom=V(x+r*.13,y-h*.57,z-r*.31)
  const belt=[]
  for(let i=0;i<5;i++){
    const a=tau*(i+.104)/5
    belt.push(V(x+Math.sin(a)*r,y+random(-.09,.13)*h,z+Math.cos(a)*r))
  }
  for(let i=0;i<5;i++){
    const j=(i+1)%5
    b.face(top,belt[i],belt[j],[0x6ed8b9,0xa7fee3,0x32b997,0x43dbb1,0x52f4ca][i])
    b.face(bottom,belt[j],belt[i],[0x3fb195,0x20c492,0x208a75,0x74e8cc,0x2bb491][i])
    b.rod(belt[i].toArray(),belt[j].toArray(),.007,0xccfff0,4)
  }
}
export function buildIsland(parent,materials) {
  const rocks=batch(),gems=batch(),pillars=batch(),railing=batch(),floor=batch(),vents=batch(),strip=batch()
  const random=rng(71953)
  const rock=group(parent,'Basalt foundation')
  const core=group(parent,'Crystal bank')
  core.userData.part='power'
  // A continuous dark core closes the spaces between columns when viewed
  // from the back or from below. Three irregular basalt courses taper inwards.
  rocks.cone(0,-2.89,0,3.55,.48,3.256,0x25262e,12)
  for(let ix=-9;ix<=9;ix++)for(let iz=-9;iz<=9;iz++){
    const x=ix*.582+random(-.08,.08),z=(iz+(ix%2)*.39)*.54+random(-.075,.075)
    const u=Math.abs(x/4.98),v=Math.abs(z/4.62)
    const edge=Math.pow(u,3.35)+Math.pow(v,3.35)
    if(edge>1.04+random(-.07,.07))continue
    const ratio=Math.pow(edge,.32)
    const y=-1.15-ratio*.15+random(-.18,.18)
    const h=.72+(1-Math.min(1,ratio))*3.32+random(-.12,.43)
    basalt(rocks,random,x,y,z,random(.428,.545),h)
    if(ratio<.92 && random(0,1)>.58)basalt(rocks,random,x*.78,y-h*.76,z*.78,random(.29,.49),random(.5,.9))
  }
  const stone=metal(.95,.025)
  stone.side=T.DoubleSide
  const ore=rocks.mount(rock,stone,'Faceted volcanic rock')
  const halos=[]
  const veins=[
    [-4.75,-2.02,1.5,.28,1.27],[-4.66,-2.16,1.9,.17,.78],
    [-1.31,-2.184,4.78,.205,1.23],[-1.02,-2.513,4.752,.17,1.07],
    [1.465,-2.241,4.878,.239,1.28],[1.765,-2.536,4.75,.16,1.014],
    [5.069,-2.063,1.544,.25,1.196],[5.117,-2.287,1.901,.179,.921],
    [4.28,-2.14,-2.46,.21,.93],[-.72,-2.5,-4.38,.32,1.4],
    [3.28,-3.02,-1.72,.17,.91],[-3.75,-2.56,-2.9,.23,1.07],
    [.55,-5.276,1.04,.345,1.61],[-.1,-4.89,1.25,.20,1.07],
    [-4.491,-1.94,-1.799,.18,1.26],[2.311,-3.13,3.185,.12,.755],
  ]
  for(const [x,y,z,r,h] of veins){
    crystal(gems,x,y,z,r,h,random)
    halos.push(aura(core,materials.halo,0x36ffc8,x,y,z,2.77*r+.88,.25))
  }
  gems.mount(core,materials.gems,'Power crystals',false)
  // Bake indirect illumination into the rock vertices. Standby can fade
  // the colored bounce without one dynamic light or draw call per crystal.
  const {position,color}=ore.geometry.attributes
  const illumination=new Float32Array(color.array.length)
  const baseColor=color.array.slice()
  for(let i=0;i<position.count;i++){
    const px=position.getX(i),py=position.getY(i),pz=position.getZ(i)
    const ambient=Math.max(.32,Math.min(1,(Math.max(Math.abs(px)/4.04,Math.abs(pz)/3.61)-.71)*3.4))
    const k=i*3
    for(let c=0;c<3;c++)baseColor[k+c]*=ambient
    if(px*px+pz*pz<3.8&&py>-4)continue
    for(const [x,y,z,r] of veins){
      const dist=(px-x)**2+(py-y)**2*.74+(pz-z)**2
      if(dist>1.84)continue
      const v=Math.exp(-dist*3.09)*r
      illumination[k]+=.064*v
      illumination[k+1]+=.998*v
      illumination[k+2]+=.616*v
    }
    for(const [x,z] of [[2.51,3.58],[-2.51,3.58],[4.065,.8],[2.51,-3.58],[-2.51,-3.58],[-4.065,-.8]]){
      const dist=(px-x)**2+((py+1)*.85)**2+(pz-z)**2
      if(dist>1.28)continue
      const v=Math.exp(-dist*3.43)
      illumination[k]+=.315*v
      illumination[k+1]+=.096*v
      illumination[k+2]+=.011*v
    }
  }
  let energy=-1
  function bounce(value){
    if(Math.abs(value-energy)<.002)return
    energy=value
    for(let i=0;i<illumination.length;i++)color.array[i]=baseColor[i]+value*illumination[i]
    color.needsUpdate=true
  }
  // Suspended service deck. The plate edges and joists overhang the rocks.
  const width=8.18,depth=7.18
  const edgeX=width/2,edgeZ=depth/2
  floor.beveled(0,-.17,0,width,.32,depth,.06,steel)
  floor.box(0,-.36,0,width-.3,.11,depth-.34,coal)
  for(let i=0;i<12;i++)for(let j=0;j<10;j++){
    const w=width/12,d=depth/10,x=-edgeX+w*(i+.5),z=-edgeZ+d*(j+.5)
    const shade=new T.Color(deck).multiplyScalar(random(.87,1.11))
    floor.beveled(x,.007,z,w-.016,.054,d-.015,.018,shade)
    if(i%2===0&&j%2===0) floor.cylinder(x-w*.41,.037,z-d*.41,.019,.009,coal,6)
    if(i===9&&j>=4&&j<8)for(let step=0;step<8;step++)
      vents.box(x,.037,z-d*.38+.067*step,w*.75,.009,.013,0x504749)
  }
  for(let sign of [-1,1]){
    for(let i=0;i<7;i++){
      const x=(i-3)*1.167
      floor.box(x,-.17,sign*(edgeZ+.008),1.15,.24,.04,0xb09a8a)
      for (const v of [-.53,.53])vents.box(x+v,-.159,sign*(edgeZ+.036),.035,.041,.021,0x4c4342)
      if(i===1||i===5){
        for(let k=-3;k<=3;k++) floor.box(x+k*.157,-.17,sign*(edgeZ+.033),.078,.216,.011,0xc95323,[0,0,-.49])
        strip.box(x,-.446,sign*(edgeZ+.022),.83,.074,.061,0xffb159)
      }
    }
    for(let i=0;i<8;i++){
      const z=(i-3.5)*.884
      floor.box(sign*(edgeX+.005),-.17,z,.045,.235,.86,0x8d7c73)
      for(const n of [-.34,.34])vents.box(sign*(edgeX+.031),-.178,z+n,.015,.045,.04,0x413d3f)
    }
    for (const x of [-3.44,-1.56,.04,1.86,3.54]){
      pillars.box(x,-.74,sign*3.1,.22,1.05,.28,0x80716b)
      pillars.box(x,-.49,sign*3.1,.27,.18,.33,coal)
      pillars.box(x,-1.2,sign*3.1,.28,.20,.33,0x413e46)
    }
    for (const z of [-2.15,-.64,.97,2.33]){
      pillars.box(sign*3.83,-.72,z,.24,1.02,.27,steel)
      pillars.box(sign*3.83,-.49,z,.33,.18,.34,coal)
    }
    for (const step of [0,1]){
      for (let j=0;j<3;j++){
        const x=-3.42+j*2.32, y=-.97+.18*step, z=sign*(3.26+step*.095)
        pillars.pipe([[x,-.36,z],[x+.04,y+.14,z],[x+.32,y,z],[x+1.37,y,z],[x+1.6,y+.13,z],[x+1.63,-.28,z]],.053,step?0xb95120:0x494650)
        for(let n=0;n<3;n++)pillars.cylinder(x+.42+n*.41,y,z,.075,.092,0x85766d,10,[0,0,Math.PI/2])
      }
    }
  }
  // Access apron and hanging cables ahead of the console window.
  floor.beveled(-.986,.026,3.554,2.284,.239,1.016,.022,0x897366)
  floor.box(-.986,.162,3.531,2.246,.042,1.014,0xb59b85)
  for(let i=0;i<4;i++)floor.box(-1.875+i*.584,.186,3.538,.012,.004,.977,0x614944)
  floor.box(-.986,.021,4.073,2.275,.24,.061,0xb3a192)
  for(let n=0;n<11;n++)floor.box(-1.956+n*.19,.015,4.111,.091,.165,.018,n===0||n===10?coal:0xd96627,[0,0,-.65])
  for(const sign of [-1,1]){
    for(let i=0;i<5;i++){
      const z=-2.817+1.437*i
      const x=sign*3.797
      pillars.box(x,-.403,z,.414,.206,.384,0x4a3e3b)
      for(const side of [-1,1])pillars.box(x+sign*.104,-.856,z+side*.149,.25,1.043,.125,0x847875)
      for(let j=0;j<3;j++)pillars.cylinder(x+sign*.246,-.643-.278*j,z+.139,.023,.031,0x392e32,6,[0,0,Math.PI/2])
      if(i%2===0)continue
      pillars.pipe([[x,-.372,z],[x+.035,-.785,z+.185],[x,-1.148,z+.388],[x,-1.17,z+1.014],[x,-.965,z+1.155],[x,-.373,z+1.228]],.063,0xd34715)
      strip.box(sign*4.051,-.415,z+.614,.084,.062,.735,0xff912d)
      pillars.box(sign*3.962,-.406,z+.614,.146,.165,.854,0x4d3931)
    }
  }
  function rail(x,z,xx,zz,count){
    for(let j=0;j<=count;j++){
      const a=x+(xx-x)*j/count,b=z+(zz-z)*j/count
      railing.rod([a,.02,b],[a,.566,b],.021,gold,6)
      railing.cylinder(a,.08,b,.044,.15,coal,8)
    }
    for(const h of [.30,.56])railing.rod([x,h,z],[xx,h,zz],.024,gold,8)
  }
  rail(-4.0,3.48,-2.36,3.48,3);rail(1.23,3.48,4,3.48,4)
  rail(4,3.48,4,-3.48,9);rail(-4,3.48,-4,-3.48,9)
  rail(-4,-3.48,4,-3.48,11)
  floor.mount(parent,materials.body,'Recessed alloy deck')
  railing.mount(parent,materials.bronze,'Copper handrails')
  pillars.mount(parent,materials.body,'Support beams and service loops')
  vents.mount(parent,materials.body,'Anti-slip plates',false)
  strip.mount(parent,materials.amber,'Maintenance strips',false)
  return {halos,bounce}
}
