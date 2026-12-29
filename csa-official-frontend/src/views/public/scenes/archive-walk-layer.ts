import { archivePose, patrolRoute, type WalkerPose } from './archive-walk'
import { drawOfficer } from './archive-walk-paint'

export const deck={x:836,y:300,width:814,height:385}
const actor={x:96,y:226,width:192,height:256}
type Context=CanvasRenderingContext2D

// The front handrail and the two steel uprights belong to the original
// painting. Cut them out of this layer so the brushed metal remains visible.
const rail=[
  'M833 459L1016 478L1042 480L1218 498L1327 511L1543 536L1650 551V594L1513 568L1345 542L1284 533L1150 512L1020 494L880 478L833 474Z',
  'M1017 479L1028 480L1029 510L1035 514L1038 602L1020 598L1021 512L1024 510V492L1019 491Z',
  'M1286 515L1303 516L1307 543L1318 545L1320 566L1332 570V596L1326 597L1327 685H1291V568L1294 566V540L1288 538Z',
  'M869 470H888V568L874 565V494L877 492V479H869Z',
].join('')
const glass='M836 469L1018 491L1298 535L1650 589V685H1254L1023 602L867 566L836 556Z'

function contact(g:Context,x:number,y:number,r:number,rise:number){
  g.save()
  g.translate(x,y)
  g.rotate(.113)
  g.scale(r+rise*.15,2.4+rise*.12)
  const pen=g.createRadialGradient(0,0,0,0,0,1)
  pen.addColorStop(0,'#050919ed')
  pen.addColorStop(.56,'#070b1dc4')
  pen.addColorStop(1,'#0a103000')
  g.fillStyle=pen
  g.globalAlpha=.93*Math.exp(-rise*.15)
  g.fillRect(-1,-1,2,2)
  g.restore()
}

function ground(g:Context,p:WalkerPose,body:HTMLCanvasElement,shade:HTMLCanvasElement){
  const draw=()=>g.drawImage(body,-actor.x,-actor.y,actor.width,actor.height)
  // The ring lamp throws a foreshortened shadow towards the camera.
  // Its base and the mirrored figure both follow the sloping floor line.
  g.save()
  g.transform(1,.13,-.29,-.133,0,0)
  g.drawImage(shade,-actor.x,-actor.y,actor.width,actor.height)
  g.restore()
  g.save()
  g.globalCompositeOperation='source-in'
  g.fillStyle='#060d2084'
  g.fillRect(-98,-225,265,345)
  g.restore()
  g.save()
  g.globalCompositeOperation='destination-over'
  g.transform(1,.207,-.055,-.83,0,0)
  g.globalAlpha=.205
  draw()
  g.translate(-1,.9);g.globalAlpha=.125;draw()
  g.translate(2.1,.65);draw()
  g.restore()
  g.save()
  g.globalCompositeOperation='destination-in'
  const fade=g.createLinearGradient(0,1,0,96)
  fade.addColorStop(0,'#fff')
  fade.addColorStop(.33,'#ffffffb3')
  fade.addColorStop(1,'#ffffff00')
  g.fillStyle=fade
  g.fillRect(-99,-228,268,530)
  g.restore()
  for(const leg of p.skeleton){
    const heel=p.project(leg.heel),toe=p.project(leg.toe)
    contact(g,heel.x,heel.y,11,leg.heel.h)
    contact(g,toe.x,toe.y,13,leg.toe.h)
    contact(g,(heel.x+toe.x)/2,(heel.y+toe.y)/2,20,(leg.heel.h+leg.toe.h)/2)
  }
  draw()
}

export function createWalkLayer(canvas:HTMLCanvasElement){
  const g=canvas.getContext('2d')
  const figure=document.createElement('canvas')
  const person=figure.getContext('2d')
  const shade=document.createElement('canvas')
  shade.width=33
  shade.height=44
  const projection=shade.getContext('2d')
  if(!g||!person||!projection)return
  // A fine, deterministic texture breaks up the broad plates in close-up.
  const surface=document.createElement('canvas')
  surface.width=surface.height=96
  const paper=surface.getContext('2d')!
  const pattern=paper.createImageData(96,96)
  let seed=381
  for(let i=0;i<pattern.data.length;i+=4){
    seed=(1664525*seed+1013904223)>>>0
    pattern.data[i]=pattern.data[i+1]=pattern.data[i+2]=seed&0x80000000?255:0
    pattern.data[i+3]=(seed>>>18)&23
  }
  paper.putImageData(pattern,0,0)
  const grain=person.createPattern(surface,'repeat')
  const steel=new Path2D(rail),pane=new Path2D(glass)
  let route=patrolRoute(0)
  let lastPhase=''
  function resize(){
    const plate=canvas.parentElement!
    const view=plate.parentElement!
    // At the tablet breakpoint the introduction sits beside the glass.
    // A phone instead puts its copy below the route, exposing the full width.
    const text=view.clientWidth>620 ? Math.min(view.clientWidth*.47,374) : 0
    const visible=Math.max(0,(1-(view.clientWidth-text)/Math.max(1,plate.clientWidth))*1920)
    route=patrolRoute(visible)
    const scale=Math.max(.6,Math.min(2,canvas.clientWidth/deck.width*Math.min(devicePixelRatio||1,2)))
    canvas.width=Math.round(deck.width*scale)
    canvas.height=Math.round(deck.height*scale)
    figure.width=actor.width*(scale>1.6?3:2)
    figure.height=actor.height*(scale>1.6?3:2)
    return route.period
  }
  const draw=(time:number)=>{
    const p=archivePose(route,time)
    if(lastPhase!==p.phase){lastPhase=p.phase;canvas.dataset.pose=p.phase}
    const unit=figure.width/actor.width
    person.setTransform(1,0,0,1,0,0)
    person.clearRect(0,0,figure.width,figure.height)
    person.setTransform(unit,0,0,unit,actor.x*unit,actor.y*unit)
    drawOfficer(person,p)
    if(grain){
      person.save()
      person.globalCompositeOperation='source-atop'
      person.fillStyle=grain
      person.fillRect(-actor.x,-actor.y,actor.width,actor.height)
      person.restore()
    }
    projection.clearRect(0,0,shade.width,shade.height)
    projection.drawImage(figure,0,0,shade.width,shade.height)
    const ctx=g
    ctx.setTransform(1,0,0,1,0,0)
    ctx.clearRect(0,0,canvas.width,canvas.height)
    ctx.scale(canvas.width/deck.width,canvas.height/deck.height)
    ctx.translate(-deck.x,-deck.y)
    // Constrain all source-in composites to the subject and its reflection.
    ctx.save()
    ctx.beginPath()
    ctx.rect(p.x-actor.x*p.depth,p.y-actor.y*p.depth,actor.width*p.depth,338*p.depth)
    ctx.clip()
    ctx.save()
    ctx.translate(p.x,p.y)
    ctx.scale(p.depth,p.depth)
    ctx.imageSmoothingQuality='medium'
    ground(ctx,p,figure,shade)
    ctx.restore()
    ctx.save()
    ctx.globalCompositeOperation='source-atop'
    ctx.fillStyle='#5696d727'
    ctx.fill(pane)
    ctx.globalCompositeOperation='destination-out'
    ctx.fillStyle='#000'
    ctx.fill(steel)
    ctx.restore()
    ctx.restore()
  }
  return {resize,draw}
}
