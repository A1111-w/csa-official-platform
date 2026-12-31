import type { Perch } from './companion'
import type { Pen } from './world'
import { footHeight } from './footing'

const outlines=new Map<string,Path2D>()
const tau=Math.PI*2
type Pigment=string | CanvasGradient
const ink='#252039', cream='#fff5cc'

function ribbon(g:Pen,y1:number,y2:number,...tones:string[]) {
  const grad=g.createLinearGradient(0,y1,0,y2)
  tones.forEach((c,i)=>grad.addColorStop(i/(tones.length-1),c))
  return grad
}
function fill(g:Pen,d:string,paint:Pigment|null,stroke?:Pigment,weight=1) {
  let path=outlines.get(d)
  if(!path){ path=new Path2D(d);outlines.set(d,path) }
  if(paint){ g.fillStyle=paint;g.fill(path) }
  if(stroke){ g.strokeStyle=stroke;g.lineWidth=weight;g.stroke(path) }
}
function spot(g:Pen,x:number,y:number,rx:number,ry:number,color:Pigment) {
  g.beginPath();g.ellipse(x,y,rx,ry,0,0,tau)
  g.fillStyle=color
  g.fill()
}
function star(g:Pen,x:number,y:number,r:number,tone:string){
  g.save()
  g.translate(x,y);g.scale(r,r)
  fill(g,'M-1 0 Q0-.06 0-1 Q.1 0 1 0 Q0 .06 0 1 Q-.1 0-1 0Z',tone)
  g.restore()
}

// Each little floating support becomes tangible only while the companion
// is clearing a rider. Tops use the same sole-height reference as the ground.
function snow(g:Pen){
  fill(g,'M-26 3 L-14 14 -11 9 -6 17 2 9 10 12 21 5 14 1Z',ribbon(g,3,16,'#8ad8fc','#2a80de','#d4ffff'),'#264574',1.3)
  fill(g,'M-14 5 L-13 12 -10 7 -6 14 -5 7 9 10 17 5Z','#cfebff')
  fill(g,'M-29 2 Q-30-4-23-4 Q-17-11-10-4 Q-2-6 3-3 Q12-11 18-4 Q25-6 25 0 Q34 4 24 6 Q19 11 12 7 Q4 13-4 7 Q-13 11-18 7 Q-27 9-29 2Z',
    ribbon(g,-6,9,'#fffdf0','#d8fdff','#82ccf6'),'#2a4a77',1.5)
  fill(g,'M-26 1 Q-23-2-18-2 Q-12 3-8 2 Q-4 5 1 2 Q6 5 11 1 Q22-3 26 2 Q23 6 14 3 Q6 8 0 4 Q-8 8-15 3 Q-20 6-26 1Z','#fff')
  fill(g,'M-23 3 Q-20 5-15 1 M8 5Q12 6 16 2',null,'#87c9f1',1.6)
}
function leaf(g:Pen) {
  fill(g,'M-36-1 Q-38 8-11 10 Q26 13 36 2 L34-1Z',ribbon(g,0,10,'#81bb43','#18703a','#0a4440'),'#063c37',1.4)
  fill(g,'M-36 0 Q-35-8 1-9 Q24-9 35-2 L19 0 35 3 Q18 9-8 7 Q-32 6-36 0Z',
    ribbon(g,-8,7,'#e6f086','#4bba64','#218763'),'#204837',1.15)
  fill(g,'M-28-3 Q-11 1 22-3 M-26 3 L-3 0 12 5 M-8 0 L-10 5 M9-1 L17 3',null,'#e3f57e',1)
  fill(g,'M-31 2 Q-28 6-17 5 M28 3 Q23 5 17 6',null,'#a4ffc7',1.15)
  spot(g,13,4,2.7,1.9,'#117457');spot(g,13,3,2.5,1.7,'#82eaff')
  spot(g,12,2.6,.92,.54,'#fff')
}
function bloom(g:Pen,x:number,y:number,s:number){
  g.save()
  g.translate(x,y);g.scale(s,s)
  for(let i=0;i<5;i++){
    g.rotate(tau/5)
    fill(g,'M0 0 Q-5-4-3-7 L0-5 2-7 Q6-4 0 0Z','#fff2e6','#e99b9f',.68)
  }
  spot(g,0,0,2.55,2.55,'#ffd451')
  g.restore()
}
function blossom(g:Pen) {
  fill(g,'M-33-3 Q-27-11-16-5 Q0-10 11-5 Q19-9 27-5 Q34-4 33 1 Q29 11 14 10 Q2 16-14 10 Q-31 10-33-3Z',
    ribbon(g,-8,14,'#fffbd8','#ffb4cc','#ce5796','#a4356c'),'#6c335c',1.6)
  fill(g,'M-31-2 Q-27 4-16 3 Q-6 9 2 3 Q14 5 22 1 L31-1 Q27 8 17 5 Q9 12 0 6 Q-10 11-19 5 Q-28 8-31-2Z','#ffecde')
  fill(g,'M-32-2 Q-34-9-41-9 Q-39-2-32-2Z','#32b79e','#234950',1)
  bloom(g,-28,1,1.12);bloom(g,25,1,.83)
}
function paper(g:Pen) {
  fill(g,'M-35-8 L-14 1 -6-6 8 0 33-8 19 11 -18 11Z',ribbon(g,-9,11,'#fefff5','#c3e6fc','#599cdc'),ink,1.5)
  fill(g,'M-35-8 L4 3 20 11 -18 11Z','#fff6d8','#594777',1)
  fill(g,'M-18 11 L-2 1 33-8 20 11Z','#bfe3ff','#534873',1.05)
  fill(g,'M-21-2 L-3 3 17 10 -1 7Z','#ec8f72')
  fill(g,'M-32-5 L-17 7 -2 0 M3 4 L18 9 27-3',null,'#fff',1.13)
  spot(g,10,4,2.6,2.6,'#cd5649')
  star(g,10,4,2.1,cream)
}
function sand(g:Pen) {
  fill(g,'M-30 1 L-19 12 -4 12 0 17 4 12 18 12 30 1Z',ribbon(g,2,16,'#fec753','#91411d','#4d2923','#de7241'),ink,1.35)
  fill(g,'M-19 4 L-12 11 12 11 19 4Z','#0b8678','#ffe578',1.1)
  fill(g,'M-34-1 Q-29-5 0-5 Q26-5 34-1 L28 4 Q0 9-28 4Z',ribbon(g,-5,6,'#fffbc8','#ffcf77','#d68228'),ink,1.45)
  fill(g,'M-31 1 Q0 5 31 1',null,'#fff9b7',1.55)
  fill(g,'M-8 6 L0 1 8 6 0 13Z','#295150','#f0b157',1.05)
  fill(g,'M-5 6 L0 3 5 6 0 11Z','#5ffbe3')
  fill(g,'M0 3 L5 6 0 11Z','#1d9a95')
  for (const x of [-24,-16,16,24])spot(g,x,3.7,1,1,'#8d3e23')
}

const seats={snow, leaf, blossom, paper, sand}
const tones={snow:'#cefbff',leaf:'#80e4ff',blossom:'#ffd0ed',paper:'#dce8ff',sand:'#ffda72'}
export function perch(g:Pen,type:Perch,level:number,time:number,burst:number) {
  if (level<.01) return
  const y=footHeight(type)
  g.save()
  g.translate(0,y-1)
  g.globalAlpha*=Math.min(level*2,1)
  g.scale(.55+.45*level,level)
  const tone=tones[type]
  for (let i=0;i<7;i++){
    const f=(time*.68+i*.267)%1
    const x=Math.sin(i*1.8+.66)*(13+f*18)-f*6
    const dy=5+f*(14+burst*4)
    const z=Math.sin(Math.PI*f)
    g.save(); g.globalAlpha*=z
    if(type==='leaf') {
      spot(g,x,dy,1.48,2.1,tone)
      spot(g,x+.36,dy-.5,.61,.64,cream)
    } else if(type==='blossom'){
      g.translate(x,dy); g.rotate(time*2+i*2);spot(g,0,0,2.7,1.25,tone)
    } else star(g,x,dy,2+burst,tone)
    g.restore()
  }
  seats[type](g)
  spot(g,0,1,17,1.65,'#1c19324a')
  star(g,-24,1.1,2.75+1.25*Math.sin(time*5),cream)
  star(g,22,2,2.2+Math.cos(time*3),cream)
  g.restore()
}
