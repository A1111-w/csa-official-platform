import type { Ride, RideFrame, Seat } from '../transport'
import type { Pen } from '../world'
import { cheek, lanternPaper, lanternShell, parasol, satchel, silk, sprocket, tassel, transmission } from './ride-trim'
import { across, at, box, down, fade, glint, glow, line, oval, polygon, shape, tau } from './brush'

const ink = '#132133'
const gilt = '#ffcc6b'
const snow = '#fff5d7'
const jade = '#8fffe8'

function action(f: RideFrame) {
  return f.reduced ? 0 : f.power
}

function steel(g: Pen, a: number[], color: string, width = 3) {
  polygon(g,a,null,ink,width+2.5)
  polygon(g,a,null,color,width)
}

function saber(g: Pen) {
  shape(g,'M-48-6 L52-7 82 0 52 7 -48 6Z',down(g,-7,7,snow,'#5debd2','#146678','#34acba',snow),ink,2.4)
  shape(g,'M-42-4 L54-5 75 0 0-1Z',snow)
  shape(g,'M-43 0 L45-2 64 0 48 2Z','#0a6076')
  for(let i=0;i<4;i++) {
    const x=9+i*10
    polygon(g,[x,-2.5,x+4,0,x,2.5,x-3,0],i===0?gilt:jade)
  }
  shape(g,'M-31 0 L-21-3 10 0 -21 3Z',gilt)
  box(g,-77,-3,31,7,'#902a21',3)
  for(let n=-74;n<-48;n+=5) polygon(g,[n,-4,n+3,4],null,gilt,1.7)
  shape(g,'M-52-3 L-56-18 -50-14 -45-8 -32-7 -43 0 -32 7 -45 9 -53 17 -52 4Z',across(g,-57,-32,'#b35314',snow,'#ec7c16'),ink,1.8)
  oval(g,-47,0,5,5,'#dd3120',gilt,1.6)
  oval(g,-78,0,6,6,'#bd5e16',snow,1.6)
  oval(g,-78,0,3,3,'#cf1b1e')
}

const sword: Ride = {
  title:'飞剑',trick:'剑阵凌空',description:'倾身御剑，双刃分开护在身旁，再合成一剑。',
  base:39, hover:19,speed:536,seconds:1.77,apex:74,
  bank:f=>-.09*f.movement-.27*action(f)*f.rise,
  seat(f) {
    const k=action(f)
    return {x:-4,y:-31+5*k,scale:.87,lean:.16+.18*f.movement-.19*k,
      hands:[[25,-43-10*k],[-27,-39+11*k]],feet:[[13,-6],[-21,-6]]}
  },
  rear(g,f) {
    const k=action(f)
    glow(g,3,0,94,18,jade,.43)
    at(g,-76,0,()=>{
      shape(g,'M2 0 Q-19-8-29 3 Q-32 11-56 6 Q-36 25-16 10 L-1 3Z','#de2933','#ff9954')
      line(g,'M1 0 Q-23-6-35 8 Q-47 13-61 9','#ffce75',1.5)
    },.7+.35*f.movement,-1.02+f.movement*.98+.22*Math.sin(f.t*6))
    if(k>0)for(const side of [-1,1]) {
      fade(g,k,()=>at(g,side*15,-16+k*(side*39-12),()=>saber(g),.75,side*.31*k))
    }
    saber(g)
  },
  front(g,f) {
    glint(g,60-92*((f.t*.45)%1),-3,5+7*action(f),snow)
  },
}

function fishBody(g: Pen,f: RideFrame) {
  const k=action(f)
  silk(g,f,-1)
  at(g,-47,-18,()=>{
    shape(g,'M7-8 Q-8-28-36-25 L-15 0 -38 23 Q-12 30 6 7Z',across(g,-36,4,'#f13a1a','#ffb02d','#a42425'),snow,1.8)
    line(g,'M0-5 Q-8-17-30-22 M0 6 Q-15 18-29 20 M-3 0 L-21 1',gilt,1.4)
  },1,.16*Math.sin(f.t*4)+k*.35)
  shape(g,lanternShell,down(g,-45,7,'#c12321','#ff6822','#f8ae33','#ffed84'),ink,2.2)
  lanternPaper(g,f)
  shape(g,'M28-44 Q45-10 26 6 Q68 2 76-11 Q74-39 28-44Z',down(g,-44,6,'#f03f25','#ffbb33','#ffe784'),'#92201b',1.6)
  cheek(g)
  oval(g,54,-22,11,11,snow,ink,1.5)
  oval(g,57,-22,7,7,ink)
  oval(g,59,-25,2.6,2.6,'#fff')
  line(g,'M64-9 Q72-16 80-10',ink,2)
  line(g,'M36-31 L19-51 10-51',ink,4)
  box(g,9,-54,17,6,gilt,2)
  box(g,-22,-44,24,8,'#743629',3)
}

const fish: Ride = {
  title:'锦鲤灯',trick:'花鳍摆尾',description:'鱼灯跃起，展开绸鳍和两侧的彩绸。',
  base:38,hover:19,speed:425,seconds:2.1,apex:61,
  bank:f=>-.34*f.rise*action(f),
  seat:()=>({x:-8,y:-41,scale:.79,lean:.22,hands:[[24,-51],[12,-51]],feet:[[13,-15],[-5,-12]]}),
  rear:fishBody,
  front(g,f){
    const k=action(f)
    silk(g,f,1)
    at(g,19,-9,()=>{
      shape(g,'M0-5 Q-19-15-42 12 Q-14 20 3 3Z',across(g,-42,3,'#fc7423','#ffcd58','#d43016'),ink,1.9)
      line(g,'M-5 0 Q-20 6-33 10',snow,1.7)
      line(g,'M-8-2 Q-20-2-35 8 M-9 4 Q-18 11-30 12','#ffdf8e',1)
    },.84+k*.62,-.28*k)
    glow(g,24,-15,42,22,gilt,.35+k*.35)
    for(const x of [-27,33]) tassel(g,f,x)
  },
}

function skiSeat(f: RideFrame): Seat {
  const k=action(f), tuck=4*f.movement+8*k+6*f.landing
  const a=.19*k
  // Track the rotated boot plates on the rear and front skis.
  const sx=10*Math.cos(a)-5*Math.sin(a), sy=-5*Math.cos(a)-10*Math.sin(a)
  return {x:-5,y:-32+tuck,scale:.91,lean:.18+.25*f.movement+.19*k,
    hands:[[25,-43+tuck],[-17,-41+tuck]],feet:[[sx,sy-2],[-sx,sy]],boot:[-a,a]}
}
function ski(g: Pen, side: number,k: number) {
  at(g,0,side<0?-2:0,()=>{
    shape(g,'M-73-9 L-60-5 H54 Q71-6 74-16 Q77-5 61-1 H-61Z',side<0?'#e14520':'#17b4c2',ink,1.6)
    line(g,'M-57-4 H45',snow,1.2)
    const x=side<0?10:-10
    line(g,'M-59-3 H52',side<0?'#ff9757':'#76f2ff',.95)
    for(let i=0;i<3;i++) {
      const u=35-6*i
      polygon(g,[u,-5.5,u+2,-3.3,u+4,-5.5],null,snow,1.2)
    }
    box(g,x-11,-8,23,3,ink)
    box(g,x-11,-8,22,1.6,'#86ccd3')
    box(g,x-11,-12,4,6,ink,1.4)
    box(g,x-10,-11,2,3,gilt,.8)
    box(g,x+10,-11,3,7,gilt)
  },1,.19*k*side)
}
const skis: Ride={
  title:'双雪板',trick:'腾空交叉',description:'压低身体起跳，双板空中交叉，落地扬起雪沫。',
  base:43,hover:0,speed:494,seconds:1.46,apex:86,
  bank:f=>-f.rise*action(f)*.38,
  seat:skiSeat,
  rear(g,f){
    const k=action(f)
    ski(g,-1,k)
    for(const [n,[x,y]] of skiSeat(f).hands.entries()){
      const dx=n===0 ? 20-31*f.movement-38*k : -41-8*f.movement
      const bx=x+dx,by=-1-5*f.movement-19*k
      steel(g,[x,y-2,bx,by],'#ffb124',2.3)
      const tip=(n===0?.25:.18)
      polygon(g,[bx-dx*tip,by-(by-y)*tip,bx,by],null,snow,1.25)
      const a=Math.atan2(-dx,by-y)
      oval(g,bx-5*dx/Math.hypot(dx,by-y),by-5,5,1.3,ink,'#e8ede6',.67,a)
      box(g,x-3,y-4,6,9,ink,2)
    }
    ski(g,1,k)
  },
}

const radius=20
const wheelbase=39
function bikeSeat(f: RideFrame): Seat {
  const angle=f.travel/radius*.49+.7
  const x=9*Math.cos(angle),y=9*Math.sin(angle)
  return {x:-12,y:-40,scale:.82,lean:.32,hands:[[19,-54],[12,-51]],
    feet:[[-5-x,-20-y],[-5+x,-20+y]]}
}
function cycleWheel(g: Pen,x: number,rotation: number) {
  at(g,x,-radius,()=>{
    oval(g,0,0,radius-2,radius-2,null,ink,4)
    oval(g,0,0,radius-4,radius-4,null,'#d7e2cc',1.3)
    for(let i=0;i<10;i++) {
      const a=i*tau/10
      polygon(g,[0,0,16*Math.cos(a),16*Math.sin(a)],null,'#b1d6de',1)
    }
    box(g,-2,11,4,5,'#ffba31',1)
    oval(g,0,0,4,4,ink,'#95cdc9')
  },1,rotation)
}
const bicycle: Ride={
  title:'单车',trick:'红伞滑翔',description:'腾跃时撑开红伞，收伞后两轮回到步道。',
  base:wheelbase,wheel:radius,hover:0,speed:440,seconds:1.9,apex:55,
  bank:f=>-.29*action(f)*f.rise,
  seat:bikeSeat,
  rear(g,f){
    for(const x of [-wheelbase,wheelbase])cycleWheel(g,x,f.travel/radius)
    transmission(g,f)
    steel(g,[-39,-20,-13,-40,-5,-19,-39,-20,22,-41,39,-20],'#42d5b2')
    steel(g,[-5,-19,22,-41,16,-53],'#42d5b2')
    steel(g,[-24,-40,-4,-40],'#995738',4)
    steel(g,[10,-52,22,-54],'#bf6931',3)
    satchel(g)
    sprocket(g,f)
    const seat=bikeSeat(f)
    for(const [x,y] of seat.feet) {
      polygon(g,[-5,-19,x,y+1],null,snow,2.7)
      box(g,x-6,y,13,3,ink,1)
    }
    glow(g,44,-40,37,26,'#f9c659',.52)
    oval(g,38,-43,5,5,snow,ink,1.5)
    line(g,'M21-44 Q26-49 35-44','#244336',1.65)
    oval(g,38,-43,3.3,3.3,'#fffceb')
    glint(g,39,-44,3.5+1.65*Math.sin(f.t*3),snow)
    parasol(g,f)
  },
}

export const mountainsRides = {
  'wang-yuwei': sword,
  'lin-zhiyuan': fish,
  'zhou-baichuan': skis,
  'gu-mingche': bicycle,
} satisfies Record<string, Ride>
