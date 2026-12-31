import type { RideFrame } from '../transport'
import type { Pen } from '../world'
import { across, at, box, clip, down, fade, glint, glow, line, oval, polygon, shape, tau } from './brush'

const bone='#fff4cb'
const gold='#ffc76a'
const ink='#132133'

// A narrow woven streamer. Two edges and the gold selvedge share the same
// centreline. The ripple takes longer to reach the loose end than the knot.
export function silk(g: Pen, f: RideFrame, side: number) {
  const k=f.power
  if(k<=.012) return
  const upper: number[]=[], lower: number[]=[], seam: number[]=[]
  const anchor=side===1 ? 31 : -26
  const reach=(side===1?107:58)*(.47+.53*k)
  for(let i=0; i<=22; i++) {
    const s=i/22
    const lag=f.t*7.5-s*7+side*.83
    const x=anchor-reach*s
    const amp=4+5*k, wave=side*3*k
    const y=4+s*(side===1?12:25)+Math.sin(s*4.5)*wave+s*Math.sin(lag)*amp
    const dy=(side===1?12:25)+Math.cos(s*4.5)*4.5*wave+(Math.sin(lag)-7*s*Math.cos(lag))*amp
    const r=(2.2+1.25*Math.sin(s*Math.PI)+.4*Math.cos(lag))*Math.min(1,k*6)
    const inv=r/Math.hypot(reach,dy)
    const nx=dy*inv, ny=reach*inv
    upper.push(x-nx,y-ny)
    lower.unshift(x+nx,y+ny)
    seam.push(x-nx*.65,y-ny*.65)
  }
  const fill=side===1 ? across(g,-76,31,'#9e1d38','#ff703b','#ef2737','#a51328')
    : across(g,-85,-26,'#b45514','#ffdf61','#ff8126')
  fade(g,Math.min(1,k*4),()=>{
    polygon(g,[...upper,(upper[40]+lower[4])/2,(upper[41]+lower[5])/2,...lower],fill,'#771628',.8)
    polygon(g,seam,null,bone,.85)
  })
}

export const lanternShell='M-56-22 Q-13-59 37-42 Q79-35 77-11 Q50 15 4 8 Q-39 7-56-22Z'
export function lanternPaper(g: Pen,f: RideFrame) {
  clip(g,lanternShell,()=>{
    shape(g,'M-60-19 Q-22-47 7-41 L28-44 Q32-41 42-32 Q3-39-22-30 Q-46-23-50-15Z','#fff4ab45')
    shape(g,'M-53-18 Q-21 5 44 0 L46 11 H-54Z','#fff4b370')
    fade(g,.68,()=>{
      for(let j=-3;j<=2;j++) for(let i=0;i<7;i++) {
        const x=i*11-42+(j&1)*5
        const y=-15+j*7+.0033*x*x-.059*x
        at(g,x,y,()=>line(g,'M3-4 Q-6 0 3 4',bone,.83),1,-.14)
      }
    })
    for(let n=-2;n<=1;n++){
      at(g,n*15,-17,()=>{
        line(g,'M1-32 Q-13-1 1 30','#8a232291',2.8)
        line(g,'M2-32 Q-12-1 2 30','#ffdd68',.95)
      })
    }
    glow(g,4,-21,37,33,'#ffdf66',.19+.12*Math.sin(f.t*4)+f.power*.29)
    line(g,'M-57-22 Q-13-59 37-42','#ffe392',3.7)
  })
}

export function cheek(g: Pen) {
  line(g,'M35-43 Q50-10 32 5','#fffcaa',1.4)
  shape(g,'M48-39 Q61-37 64-30 Q53-35 46-32 Q42-37 48-39Z',bone)
  shape(g,'M35-7 Q44-14 54-8 Q47-3 39-2Z','#e45d29')
  line(g,'M68-12 Q82-16 83-21 Q85-29 77-26 Q74-24 78-23','#8e2519',2)
  line(g,'M67-13 Q83-16 82-22','#ffde65',1.2)
  for(let i=0;i<3;i++) oval(g,41+4*i,-7-i*.6,1,1,bone)
}

export function tassel(g: Pen, f: RideFrame, x: number) {
  at(g,x,3,()=>{
    line(g,'M0 0V5',gold,1.5)
    oval(g,0,5,3.5,3.5,'#d61929',gold,1)
    shape(g,'M-1 8 Q-4 11-4 15 Q0 13 4 15 Q4 12 1 8Z','#d4231a','#872720',.6)
    line(g,'M-1 10 L-2 14 M1 10L2 14',gold,.9)
    glint(g,-1,4,1.6,bone)
  },1,.12+.13*Math.sin(f.t*4+x)+.96*f.movement+.28*f.power)
}

// The case extends down to the carrier. The chain has its own speed, set by
// the sprocket radius, so a paused bike always shows the same links.
export function transmission(g: Pen, f: RideFrame) {
  line(g,'M-59-41 H-25 M-54-42 L-39-20 -32-41',ink,2)
  line(g,'M-54-42 L-39-20 -32-41','#a9cdc7',.8)
  line(g,'M-43-20 A4 4 0 0 1-39-24 L-5-27 A8 8 0 1 1-5-11 L-39-16 A4 4 0 0 1-43-20',ink,2.5)
  g.save()
  g.setLineDash([1.3,2.2])
  g.lineDashOffset=-(f.travel*4/20)%3.5
  line(g,'M-43-20 A4 4 0 0 1-39-24 L-5-27 A8 8 0 1 1-5-11 L-39-16 A4 4 0 0 1-43-20','#d8ccaa',1)
  g.restore()
  line(g,'M-60-26 Q-56-45-35-41 Q-26-40-21-32 M22-34 Q32-46 48-40 Q55-37 58-31',ink,3)
  line(g,'M-60-26 Q-56-45-35-41 Q-26-40-21-32 M22-34 Q32-46 48-40 Q55-37 58-31','#86e8ce',1.4)
  oval(g,-58,-34,2,2,'#ff4835',bone,.7)
}

export function satchel(g: Pen) {
  box(g,-59,-55,28,14,ink,3)
  box(g,-58,-54,26,12,down(g,-55,-42,'#8a4824','#e39a42'),2.5)
  shape(g,'M-60-56 H-30 L-32-49 Q-43-45-58-49Z',down(g,-56,-46,'#f2ad5c','#a3491b'),ink,1.4)
  line(g,'M-56-50 Q-43-47-34-50','#ffda75',.9)
  box(g,-48,-55,6,10,'#7b3528',1)
  box(g,-47.8,-50,5.6,5.6,gold,1.4)
  box(g,-46.5,-49,3,3,ink,.6)
  line(g,'M-58-56 L-57-62 -37-62 -34-56',ink,1.7)
  shape(g,'M-56-61 H-37 L-36-56 H-57Z',bone)
  line(g,'M-56-61 L-47-57 -37-61','#bb8351',.85)
  box(g,-42,-60,3,2,'#d12432')
}

export function parasol(g: Pen, f: RideFrame) {
  if(!f.power) return
  const k=Math.min(f.power*1.85,1)
  const visible=k*k*(3-2*k)
  const heading=(-.28+f.movement*.18)*visible
  const canopy=-56-73*visible
  fade(g,Math.min(1,3*k),()=>{
    const corners=[-49,-50,-49,-55-50*visible,-48+36*visible,canopy]
    polygon(g,corners,null,ink,4)
    polygon(g,corners,null,'#b7c9c6',2.15)
    at(g,-48+36*visible,canopy,()=>{
      g.rotate(heading+.06*Math.sin(f.t*6))
      g.scale(.1+visible*.9,.34+visible*.66)
      shape(g,'M-69 12 Q-5 32 70 12 Q8-35-69 12Z','#952426',ink,1.7)
      box(g,-2,-29,4,30,ink,2)
      shape(g,'M-70 17 Q-46-28 0-26 Q52-25 73 15 Q55 9 38 19 Q16 10 0 19 Q-20 10-36 19 Q-57 10-70 17Z',
        down(g,-26,19,'#ff9175','#e93d32','#971124'),ink,2)
      shape(g,'M0-26 Q-44-17-60 10 L-38 12 Q-33-17 0-26Z','#ff75603f')
      line(g,'M0-26 L0 19 M0-26 Q26-13 38 19 M0-26 Q-27-10-36 19',gold,1.4)
      line(g,'M-63 9 Q-50 5-36 12 Q-17 5 0 12 Q19 5 38 12 Q54 5 66 9',bone,1.15)
      for(const x of [-45,-20,20,45]) at(g,x,1,()=>glint(g,0,0,4.5,bone))
      oval(g,0,-26,3.6,2.6,gold,ink,1.1)
      for(let i=0;i<3;i++) {
        const a=(i/3+f.t*1.5)%1
        fade(g,1-a,()=>{
          oval(g,(i===1?-1:1)*(69+a*12),15+28*a,1.7,2.8,'#a6ffff',bone,.7)
        })
      }
    })
  })
}

export function sprocket(g: Pen, f: RideFrame) {
  at(g,-5,-19,()=>{
    oval(g,0,0,8,8,ink,gold,1.6)
    for(let i=0;i<6;i++) {
      const a=tau*i/6
      oval(g,4.95*Math.cos(a),4.95*Math.sin(a),1.2,1.2,'#d79b52')
    }
    oval(g,0,0,2,2,bone)
  },1,f.travel/20*.49+.7)
}
