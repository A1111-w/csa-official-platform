import { rideFrame, seatOrigin } from './carriage'
import type { Walk } from './motion'
import type { Pen, Realm } from './world'

export interface TrailMark {
  x:number
  y:number
  road:number
  slope:number
  at:number
  air:number
  speed:number
  angle:number
  face:number
}

// Emit samples by distance and elapsed time, not by display refresh rate.
// Each sample belongs to the road, so a turn never flips an existing trace.
export function mark(f:Walk) {
  const list = f.traces
  while (list.length && f.t - list[0].at > 1.45) list.shift()
  if (f.reduced || !f.ride || f.equipped < .85 || f.throttle < .16) return
  const last = list.at(-1)
  if (last && f.t - last.at < .018 && Math.abs(f.x - last.x) < 13) return
  const frame = rideFrame(f)
  const base = seatOrigin(f,frame)
  list.push({ x:f.x, y:base.y, road:f.ground, slope:f.incline, at:f.t, air:frame.air,
    speed:f.throttle, angle:base.angle, face:f.facing })
  if (list.length > 62) list.shift()
}

function touch(g:Pen,x:number,y:number,w:number,h:number,tilt:number,color:string) {
  g.beginPath()
  g.ellipse(x,y,w,h,tilt,0,Math.PI*2)
  g.fillStyle=color
  g.fill()
}

function ribbons(g:Pen,f:Walk,tones:readonly string[],tail:number,low:number,space:number,seconds:number,thick:number) {
  for (const [i,tone] of tones.entries()) {
    let prev:TrailMark | undefined
    let px=0,py=0
    for (const m of f.traces) {
      const age=(f.t-m.at)/seconds
      if(age>=1) continue
      const dx=Math.sin(m.angle),dy=Math.cos(m.angle)
      const offset=low+i*space
      const x=m.x-m.face*(tail*dy+offset*dx)
      const y=m.y-tail*dx+offset*dy+age*age*(i-1)*7
      if(prev && prev.face === m.face && m.at-prev.at<.1) {
        g.beginPath()
        g.globalAlpha=(1-age)**1.5*.83*m.speed
        g.strokeStyle=tone
        g.lineWidth=thick*(1-age)+.35
        g.moveTo(px,py)
        g.lineTo(x,y)
        g.stroke()
      }
      prev=m;px=x;py=y
    }
  }
}

function skid(g:Pen,f:Walk,realm:Realm) {
  const snow=realm==='zhou-baichuan'
  const rain=realm==='gu-mingche'
  const rover=realm==='luo-yuhang'
  const foam=realm==='jiang-shuning'
  const width=f.ride?.base || 37
  const seconds=snow?1.42:rain?1:rover?1.1:foam ? .68 : .43
  for(const m of f.traces) {
    const age=(f.t-m.at)/seconds
    if(age>1||m.air>6)continue
    const x=m.x-width*m.face
    const y=f.trail.y(x)
    g.save()
    g.translate(x,y)
    g.rotate(Math.atan(f.trail.slope(x)))
    g.scale(m.face,1)
    const gain=(1-age)**1.3*m.speed
    g.globalAlpha=gain*.62
    if(snow){
      g.fillStyle='#4784b9'
      g.fillRect(-7,-2,15,1.6)
      g.fillRect(-7,3,15,1.6)
      g.fillStyle='#f4fdff'
      g.fillRect(-7,0,15,1.6)
      g.fillRect(-7,5,15,1.6)
    } else if(rain || foam){
      g.strokeStyle=foam?'#fffbdf':'#aeecff'
      g.lineWidth=1.85-age
      g.beginPath()
      g.ellipse(0,0,5+age*15,1.4+age*3.5,0,.25,Math.PI*1.7)
      g.stroke()
    } else if(rover) {
      g.strokeStyle='#395284'
      g.lineWidth=1.9
      g.beginPath()
      g.moveTo(-3,-3)
      g.lineTo(1,0)
      g.lineTo(-3,3)
      g.stroke()
    }
    const u=age*seconds*3.2
    if(u<1) {
      const particle=foam?'#fff2b9':snow?'#f6fcff':rain?'#94e6fb':rover?'#c2daff':'#fcca73'
      const horizontal=12+Math.cos(m.at*22)*9+(foam?18:0)
      g.globalAlpha=gain
      touch(g,-u*horizontal,-4*u*(1-u)*(8+4*Math.sin(m.at*14)),foam?4:2,1.7,u*2.6,particle)
    }
    g.restore()
  }
}

function paper(g:Pen,f:Walk,colors:readonly string[],speed:number) {
  let last=0
  for(const m of f.traces){
    if (m.at-last<.058) continue
    last=m.at
    const a=(f.t-m.at)*speed
    if(a>=1) continue
    const seed=Math.floor(m.at*58)
    g.globalAlpha=(1-a)*m.speed*.88
    const x=m.x-m.face*(55+21*a)
    const y=m.y-23-35*a+Math.sin(m.at*16+a*4)*12*a
    touch(g,x,y,4.8,Math.abs(Math.cos(a*7+seed))*2.5+.6,a*5+seed,colors[seed%colors.length])
  }
}

export function trace(g: Pen,f: Walk,realm: Realm){
  if(f.reduced || !f.riding || !f.traces.length)return
  g.save()
  g.lineCap='round'
  switch(realm){
    case 'wang-yuwei':
      ribbons(g,f,['#fce0a1','#fff2c9','#de722a'],56,-12,4,.49,2.2)
      break
    case 'lin-zhiyuan':
      paper(g,f,['#ff9a45','#ffdf85','#f56539'],.88)
      break
    case 'chen-yingxue':
      paper(g,f,['#f64584','#ffc0d1','#fff9d3'],1.42)
      break
    case 'he-yishan':
      paper(g,f,['#fcf7cf','#fff','#da8356'],1.18)
      break
    case 'shen-jiahe':
      if (f.action === 1) ribbons(g,f,['#fc674e','#fff08d','#91f4ec','#5590fd'],70,-36,4,.5,3)
      break
    case 'cheng-siyuan':
      ribbons(g,f,['#26f4ff','#ff70df','#ff357e'],65,-25,7,.47,3.4)
      break
    case 'tang-yuqing':
      ribbons(g,f,['#ffd897','#ffb354'],61,-10,6,.5,2.5)
      paper(g,f,['#b4ffff','#ffe6af','#ffd162'],1.8)
      break
    default:
      skid(g,f,realm)
  }
  g.restore()
}
