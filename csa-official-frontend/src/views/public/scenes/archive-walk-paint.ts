import type { Point, WalkerPose, Limb } from './archive-walk'

type Context=CanvasRenderingContext2D
type Paint=string|CanvasGradient
const pi=Math.PI
const metal='#1a2b3bcb'
const seam='#0e1929d9'
const pearl='#fff3d6'
const paths=new Map<string,Path2D>()

function path(d:string){
  let p=paths.get(d)
  if(!p){p=new Path2D(d);paths.set(d,p)}
  return p
}

function paint(g:Context,d:string,fill:Paint,stroke?:Paint,w=.62){
  const p=path(d)
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=w*.82;g.stroke(p)}
}
function mark(g:Context,d:string,colour:Paint,w=.8){paint(g,d,'',colour,w)}
function ellipse(g:Context,x:number,y:number,w:number,h:number,c:Paint){
  g.fillStyle=c
  g.beginPath()
  g.ellipse(x,y,w,h,0,0,pi*2)
  g.fill()
}
function finish(g:Context,x:number,y:number,u:number,v:number,...inks:string[]){
  const grad=g.createLinearGradient(x,y,u,v)
  inks.forEach((col,i)=>grad.addColorStop(i/(inks.length-1),col))
  return grad
}
function glow(g:Context,x:number,y:number,w:number,h:number,colour:string){
  g.save();g.translate(x,y);g.scale(w,h)
  const light=g.createRadialGradient(0,0,0,0,0,1)
  light.addColorStop(0,colour);light.addColorStop(1,colour.slice(0,7)+'00')
  ellipse(g,0,0,1,1,light)
  g.restore()
}

// The strip lights alternate between aqua and lilac. Upper bevels receive
// the ring lamp. The floor gives the underside of each plate a blue bounce.
function materials(g:Context,r:number,light:string){
  const coat=finish(g,-r,1,r,3,light,'#2e506a','#18263e','#223950','#152739','#0c1725','#111c2d','#3e5262','#769baa')
  const shell=finish(g,-r,-1,r,3,light,'#82aabe','#6a8190','#71889b','#98a3b2','#ddcdba','#ffebc8','#b48868','#5f5151')
  const bronze=finish(g,-r,-4,r,0,'#ffcd77','#a94417','#a1421c','#d75d19','#ff9944','#ffbd73','#eb772b')
  return {coat,shell,bronze}
}
function along(g:Context,start:Point,end:Point,length:number,face:number){
  g.save()
  g.translate(start.x,start.y)
  const dx=end.x-start.x, dy=end.y-start.y
  g.rotate(Math.atan2(-dx,dy))
  g.scale(face,Math.max(.15,Math.hypot(dx,dy)/length))
}
function boot(g:Context,p:WalkerPose,leg:Limb,light:string){
  const a=p.project(leg.heel),b=p.project(leg.toe)
  const direction=b.x>=a.x ? 1:-1
  const width=Math.max(13,Math.abs(b.x-a.x))
  g.save()
  g.translate((a.x+b.x)/2,(a.y+b.y)/2)
  g.rotate(direction*Math.atan2(b.y-a.y,width))
  g.scale(direction*Math.hypot(width,b.y-a.y)/27,1)
  g.translate(-5.5,0)
  const sole=finish(g,0,-14,0,0,'#536579','#132337','#0c1425','#132239')
  paint(g,'M-8-14L5-15Q6-10 10-8L16-7Q20-6 19-2L18 0H-8Q-10-6-8-14Z',sole,seam)
  paint(g,'M-8-11L-5-12-3-5-8-4Z','#57718a')
  paint(g,'M8-8L16-7 19-5 18-3H9L6-5Z','#587088',metal)
  mark(g,'M-8-2L6-2.5 18-2M-2-10L4-11M0-8 6-9','#8796a4',.85)
  mark(g,'M-8-4L-9-10',light,1.25)
  mark(g,'M9-7L17-6',pearl,.9)
  mark(g,'M-7-3L-2-4 6-4M1-7L4-8','#b2ddef',.7)
  mark(g,'M-5-7L-2-9M-5-5L-2-7','#1f3148',1)
  mark(g,'M-7-12L-1-13 3-12','#f79c49',1.3)
  mark(g,'M12-3L18-3',light,.9)
  mark(g,'M-6-.5H-1M3-.5H8M13-.5H17','#091224',1.6)
  g.restore()
}
function legPanels(g:Context,p:WalkerPose,leg:Limb,light:string,far:boolean){
  const q=p.project, a=q(leg.hip), b=q(leg.knee), c=q(leg.ankle)
  const face=Math.cos(leg.bearing)>=0?1:-1
  boot(g,p,leg,light)
  along(g,b,c,47,face)
  const pad=materials(g,9,light)
  paint(g,'M-7-2Q-12 10-8 23L-6 42Q-7 45-5 47H6L7 37 8 20 8 3Z',pad.coat,seam)
  paint(g,'M-5 8L4 7 8 12 6 31 3 34-4 32-7 18Z',pad.shell,metal)
  paint(g,'M2 11L7 12 6 18 2 19Z',pad.bronze)
  paint(g,'M-5 17L-1 12-1 29-4 28Z','#436582')
  mark(g,'M-6 12L-7 19-4 31M-6 36L-6 42',light)
  mark(g,'M6.5 14L5.6 28 3 33',pearl,1.15)
  mark(g,'M-5 8L2 7 6 11M-3 19L-2 27M-5 34L5 34','#ccd2c9',.75)
  mark(g,'M2 19L1 27-1 30M-5 12L-4 17M5 12L4 16',metal,.68)
  mark(g,'M-5 32L-6 29M-6 38L-3 38','#ffc576',.8)
  mark(g,'M-6 37L6 36M-6 40L6 39','#0b1728',1.6)
  g.restore()
  along(g,a,b,47.5,face)
  const t=materials(g,12,light)
  paint(g,'M-9-5Q-14 4-11 18L-8 31-9 38-6 46 6 47 9 38 8 35 11 21Q14 2 9-5Z',t.coat,seam)
  paint(g,'M-9 6L4 4Q9 4 10 9L9 20 5 29-4 27-9 19Z',far?t.coat:t.shell,metal)
  paint(g,'M-10 9L1 10 1 23-4 25-10 18Z','#273d54',metal)
  paint(g,'M-9 9L1 10 0 14-9 13Z',t.bronze)
  mark(g,'M-8 17L-3 17M-8 20L-4 20M-9 30L-3 34','#8da5b7')
  mark(g,'M-10 15L-9 25-6 29',light)
  mark(g,'M8 6Q12 8 8 19L5 27','#ebcb98',.9)
  mark(g,'M-7 36L1 34 8 36M-7 39H7','#122034',2)
  mark(g,'M-8 29L-5 28 4 30 8 26M0 32L6 33M-6 39L2 37M-5 42H-3','#70879a',.65)
  mark(g,'M-7 8L2 9 4 20M-6 16L-3 16M2 28L5 28','#deedf2',.64)
  mark(g,'M7 6L9 17 6 23M-10 14L1 15M-9 24L-3 25','#28374b',.68)
  ellipse(g,4.5,10,1.25,1.6,metal)
  ellipse(g,4.5,9.5,.57,.73,pearl)
  g.restore()
  g.save()
  g.translate(b.x,b.y);g.scale(face,1)
  paint(g,'M-6-6L3-8 9-5 10 2 6 7-4 7-8 2Z',pad.coat,seam)
  paint(g,'M2-6L8-4 9 2 6 5 1 6-1 3Z',far?'#758596':pad.shell,metal)
  ellipse(g,-3,0,3.9,4.5,'#0e192b')
  ellipse(g,-3,0,2.4,2.8,'#6d8597')
  ellipse(g,-3,0,1.5,1.9,'#24394c')
  mark(g,'M6-4L8-2',pearl)
  mark(g,'M-7-3Q-5-7 1-5M8-1L7 3',light,.87)
  mark(g,'M4-2L4 2',metal,.74)
  g.restore()
}

function armPanels(g:Context,p:WalkerPose,limb:Limb,light:string,far:boolean){
  const a=p.project(limb.shoulder), b=p.project(limb.elbow), c=p.project(limb.wrist), d=p.project(limb.fist)
  const face=Math.cos(p.chestYaw)>=0?1:-1
  along(g,a,b,33,face)
  const t=materials(g,9,light)
  paint(g,'M-6-5Q-12 1-8 18L-7 27-5 32H5L7 25 8 4Q4-5-6-5Z',t.coat,seam)
  paint(g,'M-10 2Q-9-9-2-9Q9-10 10 4L8 11-3 12-10 9Z',t.shell,metal,1)
  paint(g,'M-10 3L-3 5 10 4 9 9-3 10-10 8Z',t.bronze)
  mark(g,'M-8 0Q-5-9 2-8L7-5',pearl,1.35)
  paint(g,'M-9-1Q-5-11 4-8L9-5Q4-6-4 1Z',finish(g,-2,-9,2,2,'#ffebcebf','#edf6ff00'))
  mark(g,'M-9 2L-3 4 8 3M-8 8L-3 10 7 9','#614135',.56)
  mark(g,'M-9 4L-4 6 9 5M-5-6Q-1-9 4-7',pearl,.67)
  mark(g,'M3-5Q7-1 6 2M-7 3L-6-1',metal,.55)
  ellipse(g,-4,-1,.95,1,metal)
  paint(g,'M-6 13L4 13 5 21-5 22Z','#142740','#91a9bb',.6)
  mark(g,'M-3 19L0 15 3 19M-1 19H2','#abffff',1.1)
  mark(g,'M-7 24L-3 25 5 23M-6 28L4 27M-6 26L-1 28 6 25','#607c90')
  mark(g,'M-9 11L-8 20',light,1.5)
  g.restore()
  ellipse(g,b.x,b.y,7.2,7.5,seam)
  ellipse(g,b.x,b.y,4.9,5.3,'#59708b')
  along(g,b,c,28,face)
  const vambrace=materials(g,8,light)
  paint(g,'M-6 0Q-9 5-7 13L-5 27H5L8 9Q8 2 5 0Z',vambrace.coat,seam)
  paint(g,'M-6 4L3 3 7 7 5 18 2 22-5 21-7 14Z',vambrace.shell,metal)
  mark(g,'M-5 6L-6 14-4 19',light,1.1)
  mark(g,'M3 6L5 7 3 19M-3 19L3 19M-5 24H4',pearl,.66)
  paint(g,'M-6 24L4 25 4 26H-5Z','#675248')
  paint(g,'M-7 21H6L6 26H-6Z',vambrace.bronze,metal)
  if(!far){
    paint(g,'M-7 7H2L3 16-6 17Z','#0e273d',seam)
    mark(g,'M-5 9H0M-5 12H-1M-5 14H-3','#73fffc',1.1)
  }
  g.restore()
  along(g,c,d,9,face)
  paint(g,'M-5-1L5 0 5 4 7 7 6 10 3 8 4 13 1 15-4 14-6 11-6 6Z',vambrace.coat,seam,.8)
  mark(g,'M-5 5L-4 10-1 13M-2 6L-1 10 2 12M3 4L6 7','#859aaa',.85)
  g.restore()
}

function shell(g:Context,p:WalkerPose,light:string){
  const a=p.project(p.spine), b=p.project(p.root)
  const side=Math.cos(p.chestYaw),rim=Math.abs(side)
  const face=side>=0?1:-1
  along(g,a,b,59,face)
  g.scale(1+.31*(1-rim),1)
  const body=materials(g,17,light)
  paint(g,'M-15 41Q-21 52-15 63L-9 69 11 68 16 58 14 41Z',body.coat,seam)
  paint(g,'M-12-6Q-19 0-18 18L-14 35-16 51Q-7 57 14 52L12 34 18 16 16 2 8-7Z',body.coat,seam,1.2)
  paint(g,'M-9-7Q3-11 13-5L19 9 18 19 12 26-3 29-13 19-15 3Z',body.shell,metal)
  paint(g,'M-6-5L5-6 9 4 8 16 2 26-9 21Z','#33495c',metal)
  paint(g,'M7-6L14-5 19 8 17 10 11 9Z',body.bronze)
  mark(g,'M13-3L17 8 16 16',pearl,1.45)
  paint(g,'M11 12L19 10 17 19 12 24 9 20Z',finish(g,14,10,13,25,'#fff5d7','#d0b293','#475163'))
  mark(g,'M10 11L17 10M-1 28L6 27 10 24','#d6faf4',1.1)
  mark(g,'M10 10L8 20 12 25M13 2L14 7M3 28L1 23','#2b3543',.72)
  mark(g,'M15 24L12 33 6 37M-7 33L4 30M7 39L12 40','#a78e71',.9)
  mark(g,'M16 15L11 18M15 19L10 21',seam,1.3)
  mark(g,'M-11 30Q1 34 12 28M-10 36Q3 40 12 33M-13 42L2 44 13 39','#7194ab',1)
  mark(g,'M-10 34L0 37 11 32M-11 39L1 41 12 37','#0e1c30',1.8)
  paint(g,'M-17 45Q-9 48 15 43L16 49Q6 54-16 52Z','#1a2a3b','#7a858c')
  paint(g,'M6 45L13 44 14 49 7 50Z',body.bronze)
  paint(g,'M-16 46L-5 47-6 58-16 57Z',body.coat,seam)
  paint(g,'M-1 46L4 45 4 55-1 55Z',body.shell,metal)
  mark(g,'M1 49V53M-13 54H-8M-10 58L-10 60 1 61 9 57',metal,.78)
  mark(g,'M-10 62L-5 63M7 53H9M-14 48L-6 49','#657b8a',.72)
  mark(g,'M-14 49H-8M-13 51H-10',light,1)
  // Collared neck, flexible pressure seal and back-mounted life-support pack.
  paint(g,'M-8-17L8-17 10-7 7-3-8-4-10-7Z',body.coat,seam)
  paint(g,'M-13-8L-7-6 11-8 13-4 6-2-11-2Z',body.shell,metal,.85)
  mark(g,'M-9-3H5',light,1.4)
  g.translate(-18*rim,0)
  g.scale(1+.68*(1-rim),1)
  const pack=materials(g,9,light)
  paint(g,'M-8-4L4-6 10 0 10 34 6 42-6 42-10 37-11 4Z',pack.coat,seam,1.2)
  paint(g,'M-7-3L4-5 8-1 6 8-9 9Z',pack.shell,metal)
  paint(g,'M-10 8L7 7 8 13-10 15Z',pack.bronze,metal)
  paint(g,'M-8 17L2 15 4 31-8 34Z','#0c1c2b','#436279')
  mark(g,'M-5 19V28',light,2.5)
  mark(g,'M-11 4V35L-7 41',light,1.35)
  mark(g,'M-2 19L1 18M-2 22L1 21M-2 25L1 24M-2 28L1 27','#6d8095')
  paint(g,'M-8 35L6 33 7 37 5 40-6 40Z',pack.shell,metal)
  mark(g,'M-8 2L-7-2 3-4M-9 9L5 8M5 17V29M-8 35H-4',pearl,.8)
  mark(g,'M-5-1V5M-2-1V4M1-2V4M-6 37H0M4 6V10M-9 14L6 12','#31485c',.93)
  mark(g,'M-7 17V32M2 17V21M5 22V30','#526c7a',.8)
  mark(g,'M-6-4L-6-12',metal,2)
  ellipse(g,-6,-12,1.15,1.15,'#ffb24a')
  glow(g,-5,23,8,13,'#35eaff80')
  g.restore()
}

function helmet(g:Context,p:WalkerPose,light:string){
  const a=p.project(p.head)
  const sign=Math.cos(p.headYaw), side=Math.abs(sign)
  g.save()
  g.translate(a.x,a.y)
  g.scale(sign>=0?1:-1,1)
  g.rotate(.035+.33*p.inspection+.028*p.swing)
  const ivory=finish(g,-5,-15,4,13,'#fff6d6','#dbc9b5','#abaeb3','#6c8598','#405779','#182f49')
  const visor=finish(g,3,-9,6,8,'#7f9bb6','#207888','#16466e','#112840','#071832','#081627','#25475e')
  // Rounded composite shell with a separate gasket, mirrored visor and comms.
  paint(g,'M-14-1Q-14-12-3-14Q9-16 14-6Q17 1 12 9L7 13-4 13-11 8Z',ivory,seam,1.2)
  mark(g,'M-12-6Q-4-15 6-11L11-8',pearl,1.8)
  mark(g,'M-13-1L-10 7-5 10',light,1.4)
  mark(g,'M-11-6Q-8-11-1-12L3-10M-9 7L-8 10-3 12','#37384d',1)
  mark(g,'M-11-4L-10-6M-9-7L-6-9M-3-11H2','#b96b35',1.3)
  mark(g,'M4-12Q10-11 13-7','#ffdc9c',1.5)
  if(side>.06){
    g.save()
    g.translate(12*(1-side),0)
    g.scale(side,1)
    paint(g,'M-4-6Q3-10 13-7L16-3Q17 4 13 8L1 7-3 3Z',visor,'#132131',1.65)
    mark(g,'M-1-5Q8-9 13-5L15 0',light,1.4)
    paint(g,'M-1-4Q6-10 13-5L15 0Q5-5 0 0Z',finish(g,7,-7,5,-1,'#94d4ffce','#36ccfe12'))
    mark(g,'M0-2Q9-7 14-3M12-4L13 0M8-1L8-3','#b7eeff',.85)
    mark(g,'M6 5Q11 4 14 2M7 6L9 6','#248fd3',.85)
    mark(g,'M3-4L7-5M9-4L12-4','#e6ffff',1.12)
    paint(g,'M0 8L12 7 14 10 9 14-2 12Z',ivory,metal)
    mark(g,'M4 10L9 11','#785637',1.4)
    g.restore()
  }
  const ear=-6*side+3*(1-side)
  ellipse(g,ear,1,5.6,6.7,'#102136')
  ellipse(g,ear-.5,.6,4.6,5.2,ivory)
  ellipse(g,ear,.9,3.2,3.8,'#223848')
  ellipse(g,ear,1,1.45,1.8,light)
  paint(g,'M-14 1H-10V7L-13 6Z','#d47b33',metal)
  mark(g,'M-12 2L-9 0M-11 5L-6 8-1 8M-12 7L-9 9',light,.7)
  mark(g,'M-13 4H-11M-7 10L-5 12M1 11L6 12','#081523',1)
  if(p.inspection){
    g.globalAlpha=p.inspection
    glow(g,10,4,19,15,'#49e3ff64')
  }
  g.restore()
}

export function drawOfficer(g:Context,p:WalkerPose){
  const violet=Math.exp(-(((p.x-1290)/87)**2))
  const light='rgb('+Math.round(140+79*violet)+' '+Math.round(243-45*violet)+' 255)'
  const [far,near]=Math.cos(p.chestYaw)>0?p.skeleton:[p.skeleton[1],p.skeleton[0]]
  g.lineCap=g.lineJoin='round'
  legPanels(g,p,far,light,true)
  armPanels(g,p,far,light,true)
  legPanels(g,p,near,light,false)
  shell(g,p,light)
  helmet(g,p,light)
  armPanels(g,p,near,light,false)
  if(p.inspection>.02){
    const hand=p.project(p.skeleton[1].wrist)
    g.save()
    g.globalAlpha=p.inspection
    g.translate(hand.x,hand.y)
    g.rotate(-.35)
    glow(g,2,-8,31,22,'#51efff9c')
    paint(g,'M-10-15H13V-2H-10Z','#0b304fc9','#8bffff',1)
    mark(g,'M-7-12H-2M-7-8H1M-7-5H0M4-6L7-11 10-8','#8efffb',1.2)
    g.restore()
  }
  g.save()
  g.globalCompositeOperation='source-atop'
  const aqua=.09+.08*Math.cos((p.x-1100)/25)
  g.fillStyle=finish(g,0,-212,0,0,'#ffc47342','#ffe5ca03','rgba(73,168,255,'+aqua+')','#ac97f535')
  g.fillRect(-100,-220,200,254)
  g.restore()
}
