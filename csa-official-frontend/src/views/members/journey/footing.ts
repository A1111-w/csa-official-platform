import type { Trail } from './trail'
import type { Perch } from './companion'

type Contact=readonly [number,number]
type Soles=readonly [Contact,Contact,...Contact[]]

// Points on the lower contour of each companion, measured in its own local
// coordinates. The first two are the primary rear and front support points.
// Additional points protect a tucked paw or a broad folded paper haunch.
const shoes={
  snow: [[-12.55,28.94],[16.65,28.44],[-6.3,28.94],[8.6,28.44],[-16.4,28.2],[20,27.9]],
  leaf: [[-23.4,26.87],[24.45,27.03],[-15,27.23],[1.3,27.19],[-28.35,25.48],[29,25.48]],
  blossom: [[-9.45,29.95],[15.46,29.9],[-12.4,28.9],[17.5,29.54]],
  paper: [[-14.3,27.86],[20.6,26.72],[2.15,28.72],[-8.3,28.19],[7.4,26.75]],
  sand: [[-8.45,27.45],[13.4,26.41],[7.55,26.61],[17.47,25.93],[-12.7,26.38]],
} as const satisfies Record<Perch,Soles>

export function footHeight(type:Perch) {
  const pair: Soles=shoes[type]
  return (pair[0][1]+pair[1][1])*.5
}

// Each shoe samples the surface under its rotated position. A short fixed
// point iteration solves the angle including the horizontal offset of a
// leaning animal. The lowest supporting contour determines final height.
export function groundPose(road:Trail,x:number,dir:number,type: Perch) {
  const feet: Soles=shoes[type]
  const [back,front]=feet
  const base=Math.atan2(front[1]-back[1],front[0]-back[0])
  let tilt=Math.atan(dir*road.slope(x))-base
  for(let i=0;i<4;i++) {
    const c=Math.cos(tilt),s=Math.sin(tilt)
    const a=x+dir*(back[0]*c-back[1]*s)
    const b=x+dir*(front[0]*c-front[1]*s)
    const angle=Math.atan2(road.y(b)-road.y(a),(b-a)*dir)-base
    if(Math.abs(angle-tilt)<.00001){tilt=angle;break}
    tilt=angle
  }
  const c=Math.cos(tilt),s=Math.sin(tilt)
  let y=Infinity
  for (const [u,v] of feet) {
    const contact=x+dir*(u*c-v*s)
    y=Math.min(y,road.y(contact)-u*s-v*c)
  }
  // A broad belly on a convex ridge would leave both outer toes in
  // the air. Extend each flexible toe along its local normal, leaving
  // the torso and the opposite foot where their supports put them.
  function extension([u,v]: Contact) {
    if(type!=='leaf' && type!=='paper') return 0
    let offset=0
    for(let i=0;i<3;i++){
      const px=x+dir*(u*c-(v+offset)*s)
      const gap=road.y(px)-y-u*s-(v+offset)*c
      offset+=gap/Math.max(.4,c+dir*s*road.slope(px))
    }
    return Math.min(4.8,Math.max(0,offset))
  }
  const shadowX=x-dir*s*footHeight(type)
  return {tilt,y,shadowX,shadowY:road.y(shadowX),rear:extension(back),front:extension(front)}
}
