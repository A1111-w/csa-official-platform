import type { Pen, Realm } from './world'
import type { Companion, CompanionFrame } from './companion'

// Local printed illustrations. The motifs follow each setting. They are
// composed only on chapter changes, never inside the scene's frame loop.
type Motif='blade'|'lantern'|'polaroid'|'summit'|'tuner'|'letter'|'orbit'|'clock'|'propeller'|'sun'|'port'|'coin'
const inks = {
  'wang-yuwei':['blade','#173949','#12796d','#f4bd68','#ff7352'],
  'lin-zhiyuan':['lantern','#53243e','#bd4923','#ffdf8b','#62dfbe'],
  'chen-yingxue':['polaroid','#733458','#e8899f','#fff2c4','#6fe0e2'],
  'zhou-baichuan':['summit','#10345c','#60b3c4','#eaffff','#ff8c46'],
  'xu-peining':['tuner','#192638','#306667','#edb568','#ff7d41'],
  'he-yishan':['letter','#413371','#9982b5','#fff4ca','#ffad96'],
  'luo-yuhang':['orbit','#152459','#3457a0','#74e6f2','#ffc575'],
  'gu-mingche':['clock','#152841','#21706e','#e8cd84','#ee7559'],
  'shen-jiahe':['propeller','#20356d','#4a9be7','#fff2cc','#ffb841'],
  'tang-yuqing':['sun','#612647','#d16535','#ffd695','#3eebc5'],
  'jiang-shuning':['port','#402337','#953d30','#f6bc6b','#93ead4'],
  'cheng-siyuan':['coin','#210e49','#7f258d','#69f8ee','#ff67bb'],
} as const satisfies Record<Realm,readonly [Motif,string,string,string,string]>
const tau=Math.PI*2
const field:Record<Motif,string>={
  blade:'M0-46 Q13-32 28-34 Q26-22 46-13 L37 21 Q22 26 0 39 Q-22 26-37 21 L-46-13 Q-26-22-28-34 Q-13-32 0-46Z',
  lantern:'M-23-36 Q-52-13-37 17 Q-26 34 0 34 Q26 34 37 17 Q52-13 23-36Z',
  polaroid:'M-42-35 H42 V27 H-42 Z',
  summit:'M0-45 L43-24 V11 Q38 31 0 44 Q-38 31-43 11 V-24Z',
  tuner:'M-44 24 V-16 A44 26 0 1 1 44-16 V24 Q44 31 37 31 H-37 Q-44 31-44 24Z',
  letter:'M-47-13 L0-45 47-13 V29 H-47Z',
  orbit:'M0-41 A41 41 0 1 1 0 41 A41 41 0 1 1 0-41Z',
  clock:'M-36 28 V-9 A36 33 0 0 1 36-9 V28 Q0 38-36 28Z',
  propeller:'M-43-20 Q-19-22 0-40 Q19-22 43-20 L33 15 Q17 29 0 39 Q-17 29-33 15Z',
  sun:'M0-44 L14-35 32-32 37-14 46 0 37 14 32 31 14 35 0 43 -14 35 -32 31 -37 14 -46 0 -37-14 -32-32 -14-35Z',
  port:'M0-39 A39 39 0 1 1 0 39 A39 39 0 1 1 0-39Z',
  coin:'M-29-37 H29 V-31 H39 V-20 H47 V22 H39 V31 H27 V37 H-27 V31 H-39 V22 H-47 V-20 H-39 V-31 H-29Z',
}
export function bookplate(g: Pen,realm: Realm,animal: Companion,frame:CompanionFrame,visited:number) {
  const [kind,ink,sea,gold,silk]=inks[realm]
  const border=frame.season ? silk : gold
  const cream='#fff2ce'
  const metal=g.createLinearGradient(-49,-30,41,29)
  for (const [i,c] of [border,cream,gold,sea,gold,cream,border].entries()) metal.addColorStop(i/6,c)
  const tint=g.createLinearGradient(0,36,0,-43)
  tint.addColorStop(0,ink)
  tint.addColorStop(.58,frame.season?ink:sea)
  tint.addColorStop(1,frame.season?sea:ink)
  g.translate(72,57)
  const shape=(d:string|Path2D,paint:string|CanvasGradient|null,line?:string|CanvasGradient,w=1)=>{
    const path=typeof d==='string'?new Path2D(d):d
    if(paint) {g.fillStyle=paint;g.fill(path)}
    if(line) {g.lineWidth=w;g.strokeStyle=line;g.stroke(path)}
  }
  const dot=(x:number,y:number,r:number,c:string|CanvasGradient)=>{
    g.fillStyle=c
    g.beginPath();g.arc(x,y,r,0,tau);g.fill()
  }
  const star=(x:number,y:number,r:number,color:string)=>{
    g.save();g.translate(x,y);g.scale(r,r)
    shape('M0-1 Q.13-.1 1 0 Q.13.1 0 1 Q-.1.13-1 0 Q-.1-.12 0-1Z',color)
    g.restore()
  }
  const repeat=(n:number,fn:(i:number)=>void)=>{
    for(let i=0;i<n;i++){
      g.save();g.rotate(i*tau/n);fn(i);g.restore()
    }
  }
  const reflect=(fn:()=>void)=>{
    for(const dir of [-1,1]) {g.save();g.scale(dir,1);fn();g.restore()}
  }
  g.save()
  if(kind==='blade') {
    reflect(()=>{
      shape('M-40 42 L-32 18 35-35 47-41 40-27 -28 21Z',metal,ink,2)
      shape('M-46 41 L-40 45 -19 26 -26 20Z',silk,ink,1.6)
      shape('M-36 18 Q-27 29-17 34',null,gold,3)
    })
  } else if(kind==='lantern') {
    reflect(()=>{
      shape('M19-35 Q52-38 53-4 V19',null,metal,1.6)
      shape('M53 15l-5 11 5-2 5 2Z',silk,ink,1.2)
      dot(53,12,3.3,gold)
    })
    shape('M-19-40 V-46 H19 V-40Z',metal,ink,1.6)
  } else if(kind==='polaroid') {
    g.rotate(-.14)
    shape('M-50-43 H49 V42 H-50Z',cream,ink,2)
    g.rotate(.24)
    shape('M-48-40 H48 V42 H-48Z','#fff4ee',ink,2)
    shape('M-9-46 H16 V-33 H-9Z',silk+'bd')
    for(let i=0;i<4;i++)dot(18+i*6,35,1.8,i<=frame.chapter?sea:gold)
  } else if(kind==='summit'||kind==='propeller') {
    reflect(()=>{
      shape('M28-19 Q48-10 67-21 Q63 4 29 11Z',metal,ink,1.6)
      shape('M33-9 L61-14 M37-3 L56-6',null,ink,2)
    })
    if(kind==='summit') {
      shape('M-56 33L0-51 56 33Z',sea,ink,1.8)
      shape('M-21-21 L0-51 21-21 8-27 0-20 -8-27Z',cream)
    }
  } else if(kind==='letter') {
    shape('M-53-13 V34 H53 V-13 L0-49Z',cream,ink,2)
    shape('M-53 31 L-13-2 M53 31L13-2',null,sea,1.5)
  } else if(kind==='tuner') {
    shape('M-50-33H50V33H-50Z',metal,ink,2)
    shape('M-47-29H47V31H-47Z',ink)
    for(let i=0;i<3;i++) {
      shape('M-56-15H-49 M49-15H56',null,gold,3)
      g.translate(0,10)
    }
    g.translate(0,-30)
  } else if(kind==='port' || kind==='sun' || kind==='orbit') {
    dot(0,0,43,ink)
    if(kind==='port') repeat(8,()=>{
      shape('M-2-42 l-1-9 3-4 3 4-1 9Z',metal,ink,1.15)
      dot(0,-45,2,gold)
    })
    if(kind==='sun') repeat(24,i=>{
      shape(i%2?'M-3-42 L0-54 3-42Z':'M-2-39 L0-48 2-39Z',metal,ink,.75)
    })
    if(kind==='orbit'){
      g.beginPath();g.ellipse(0,0,65,16,-.45,0,tau);g.strokeStyle=border;g.lineWidth=2;g.stroke()
      dot(51,-15,5,silk)
    }
  } else if(kind==='clock'){
    shape('M-45 34V-12 Q-42-51 0-51 Q42-51 45-12V34Z',metal,ink,1.8)
    shape('M-42 30V-12 Q-39-48 0-48 Q39-48 42-12V30Z',ink)
    shape('M-52 31H52V37H-52Z',metal,ink,1.5)
  } else {
    reflect(()=>{
      shape('M41-29H55V-17H60V8H55V22H40Z',silk,ink,2)
      shape('M50-17H60 M51-7H64 M51 3H62 M50 13H58',null,ink,2)
    })
  }
  const panel=new Path2D(field[kind])
  shape(panel,tint,ink,6.2)
  shape(panel,null,metal,3.2)
  g.save()
  g.clip(panel)
  const halo=g.createRadialGradient(10,-5,1,10,-5,46)
  halo.addColorStop(0,border+'af')
  halo.addColorStop(1,border+'00')
  g.fillStyle=halo;g.fillRect(-45,-42,95,80)
  if(kind==='clock'||kind==='tuner'||kind==='port'||kind==='sun'){
    repeat(40,i=>shape(i%5?'M0-37V-34':'M0-40V-30',null,i%5?gold:cream,i%5 ? .8 : 1.9))
  } else if(kind==='lantern'){
    reflect(()=>shape('M5-38 Q32-7 11 33 M16-36 Q47-5 24 26',null,gold+'77',1.5))
  } else if(kind==='coin'){
    for(let i=-7;i<8;i++){
      g.fillStyle=gold+'44';g.fillRect(-48,i*7,96,.7);g.fillRect(i*7,-38,.6,76)
    }
  } else {
    for(let i=0;i<21;i++) dot(Math.sin(11.3*i)*39,Math.cos(7.44*i)*36,i%6 ? .78 : 1.5,gold+'9a')
  }
  g.restore()
  g.save()
  g.translate(0,-3)
  g.scale(1.04,1.04)
  g.shadowColor='#09183388';g.shadowBlur=6;g.shadowOffsetY=2
  g.beginPath()
  animal.draw(g,frame)
  g.restore()
  if(kind==='orbit') shape('M-59 24 Q-36 42 38-2 Q70-22 57-28',null,metal,2)
  if(kind==='letter'){
    shape('M-51-8L0 23 51-8 V33 H-51Z',cream,ink,1.5)
    shape('M-50 32L-18 11 M50 32L18 11',null,sea,1.55)
    dot(0,22,10,silk);dot(0,22,7,ink);star(0,22,6,gold)
  }
  g.restore()
  star(-47,-27,7.4,border)
  star(47,23,6.5,border)
  star(54,16,3.6,cream)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*15, y=59
    const open=!!(visited&(1<<i))
    dot(x,y,i===frame.chapter?6.45:4,ink)
    dot(x,y,i===frame.chapter?5:3,open?gold:sea)
    if (i===frame.chapter) star(x,y,4,ink)
  }
}
