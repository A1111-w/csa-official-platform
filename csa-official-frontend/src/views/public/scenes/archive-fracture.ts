import { globe, smooth, story } from './archive-story'

// Positions are in the original window plane, relative to the centre of
// the globe. Positive z points toward the visitor.
type Point = { x:number, y:number }
export type Vertex = Point & { z:number }
const tau=Math.PI*2
export const rimSegments=84
const tilt=Math.sqrt(3)/2

// These seeds control the mass of each piece of crust. The primary slab
// sits between the point of entry and the core, silhouetted at breakup.
const seeds=[
  [26,-21],[-6,2],[19,9],[-21,-17],[3,-27],[-33,8],[-12,25],[19,33],
  [48,6],[0,46],[-38,29],[-42,-15],[35,18],[34,-36],[-10,-49],
  [-29,-39],[44,-14],[-27,46],[13,-45],[-53,3],[3,18],[3,-12],[-10,49],
  [-45,20],[31,39],[-23,10],[11,50],[48,19],
].map(([x,y])=>({x,y}))

// Clip to each neighbour's perpendicular bisector. Both sides of a seam
// share the same coordinates, including the small notches below.
function cell(seed:Point) {
  let polygon:Point[]=Array.from({length:rimSegments},(_,i)=>({
    x:globe.r*Math.cos(i*tau/rimSegments),y:globe.r*Math.sin(i*tau/rimSegments)
  }))
  for(const neighbour of seeds){
    if(neighbour===seed)continue
    const nx=neighbour.x-seed.x,ny=neighbour.y-seed.y
    const offset=nx*(neighbour.x+seed.x)/2+ny*(neighbour.y+seed.y)/2
    const side=(p:Point)=>nx*p.x+ny*p.y-offset
    const points:Point[]=[]
    for(let i=0;i<polygon.length;i++){
      const a=polygon[i],b=polygon[(i+1)%polygon.length]
      const u=side(a),v=side(b)
      if(u<=0)points.push(a)
      if((u<=0)!==(v<=0)){
        const k=u/(u-v)
        points.push({x:a.x+k*(b.x-a.x),y:a.y+k*(b.y-a.y)})
      }
    }
    polygon=points
  }
  const points:Point[]=[]
  for(let i=0;i<polygon.length;i++){
    const a=polygon[i],b=polygon[(i+1)%polygon.length]
    points.push(a)
    const dx=b.x-a.x,dy=b.y-a.y
    if(dx*dx+dy*dy<68)continue
    // Traversing the edge backwards must reproduce the exact same chip.
    const flip=(a.x-b.x||a.y-b.y)<0?1:-1
    const wobble=.043+.038*Math.sin((a.x+b.x)*.7+(a.y+b.y)*.41)
    const mark=(f:number,k:number)=>({x:a.x+dx*f+dy*wobble*k,y:a.y+dy*f-dx*wobble*k})
    points.push(mark(.32,1),mark(.5,-flip*.47),mark(.68,-1))
  }
  return points
}

export const crust=seeds.map((seed,i)=>{
  const points=cell(seed)
  const centre=points.reduce((p,v)=>({x:p.x+v.x/points.length,y:p.y+v.y/points.length}),{x:0,y:0})
  const outer=points.map(p=>({x:p.x-centre.x,y:p.y-centre.y,z:0}))
  const radius=Math.sqrt(outer.reduce((s,p)=>s+p.x*p.x+p.y*p.y,0)/points.length)
  const depth=radius*(.52+.32*Math.abs(Math.sin(i*2.03)))
  const inner=outer.map((p,k)=>{
    const scale=.48+.28*Math.abs(Math.sin(k*9.2+i*3.11))
    return {x:p.x*scale,y:p.y*scale,z:-depth*(1+.18*Math.cos(i+k*3))}
  })
  const a=Math.atan2(centre.y,centre.x)
  const azimuth=a+.24*Math.sin(i*12.7)
  const outward=31+(i*37%73)
  // Tangential ejecta follow a shallow fan along the line of the strike.
  const dx=i===0?43-centre.x:(Math.cos(azimuth)*outward-10+9*Math.sin(i*1.92))
  const dy=i===0?-37-centre.y:(Math.sin(azimuth)*outward*.62-Math.cos(azimuth)*outward*.25+6)
  const speed=i===0?1:Math.max(.78,1.23-radius/41)
  return {
    index:i,centre,outer,inner,radius,depth,
    delay:.19+Math.hypot(centre.x-45,centre.y+34)*.0026,
    spin:i===0?.35:Math.sin(i*8.36)*2.38+.36,
    orbit:i%3===1?-1:1,dx,dy,speed,dz:Math.sin(i*5.725+.13)*89,
  }
})
export type Plate=typeof crust[number]

// An impulse begins after the fracture reaches each plate. Its speed falls
// as momentum transfers to the dust field. Later the guide winds the plates
// into the inclined plane of the ring, restoring each to its own seat.
export function platePose(p:Plate,t:number){
  const u=Math.max(0,t-story.impact-p.delay)
  const travel=(1-Math.exp(-1.44*u*u))*p.speed
  const swing=smooth(4.17,6.14,t)
  const returnTime=smooth(5.17+p.delay*.89,7.36+p.delay*.44,t)
  const scatter=(travel+.072*u)*(1-returnTime)
  const dx=p.centre.x+p.dx*scatter, dy=p.centre.y+p.dy*scatter
  const depth=p.dz*scatter
  const orbit=(swing*.47+returnTime*2.46)*p.orbit
  const sweepX=tilt*dx-.5*dy, sweepY=.5*dx+tilt*dy
  const across=sweepX*Math.cos(orbit)-depth*Math.sin(orbit)
  const z=sweepX*Math.sin(orbit)+depth*Math.cos(orbit)
  const y=sweepY*(1-.47*swing)+.19*z*swing
  const seat=1-returnTime
  const xPos=(tilt*across+.5*y)*seat+p.centre.x*returnTime
  const yPos=(-.5*across+tilt*y)*seat+p.centre.y*returnTime
  const twist=(travel+.21*u+swing*.81)*p.spin*seat
  const pitch=twist*.75, roll=twist*(.34+.05*(p.index%5)), yaw=twist*(.28+.23*p.orbit)
  const c=Math.cos(yaw),s=Math.sin(yaw),v=Math.cos(pitch),w=Math.sin(pitch)
  const q=Math.cos(roll),r=Math.sin(roll)
  const m00=c*q+s*w*r, m01=s*w*q-c*r, m02=s*v
  const m10=v*r, m11=v*q, m12=-w
  const m20=c*w*r-s*q, m21=s*r+c*w*q, m22=c*v
  const size=(1-.32*smooth(2.12,4.07,t)*seat)*Math.max(.70,1+z*.0023*seat)
  return {
    x:xPos,y:yPos,z:z*seat,size,m00,m01,m02,m10,m11,m12,m20,m21,m22,
    fracture:smooth(0,.42,u)*seat,
  }
}

export type Pose=ReturnType<typeof platePose>
export function project(p:Vertex,m:Pose):Vertex{
  return {
    x:m.x+m.size*(m.m00*p.x+m.m01*p.y+m.m02*p.z),
    y:m.y+m.size*(m.m10*p.x+m.m11*p.y+m.m12*p.z),
    z:m.z+m.size*(m.m20*p.x+m.m21*p.y+m.m22*p.z)
  }
}
