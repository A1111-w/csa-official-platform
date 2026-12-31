import { groundPose } from './footing'
import { perch } from './landing'
import type { Walk } from './motion'
import type { Companion, CompanionFrame, SkyFrame } from './companion'
import type { Pen } from './world'

export interface Escort {
  x: number
  y: number
  facing: number
  stride: number
  ready: boolean
  raised: boolean
  support: number
  rearToe: number
  frontToe: number
  shadowX: number
  shadowY: number
  active: boolean
  blend: number
  reaction: number
  following: boolean
  hover: boolean
  gazeX: number
  gazeY: number
  lean: number
}

const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x))
const ease=(x:number)=>x*x*(3-2*x)

export function createEscort(): Escort {
  return {
    ready:false, x:0, y:0, facing:1, stride:0, raised:false, support:0, rearToe:0, frontToe:0, shadowX:0, shadowY:0, active:false, blend:0,
    reaction:Infinity, following:false, hover:false, gazeX:.35, gazeY:0, lean:0,
  }
}

export function changeSky(f: Walk, on: boolean) {
  const pet=f.guide
  pet.active=on
  pet.reaction=f.reduced ? Infinity : 0
  if (f.reduced) pet.blend=on?1:0
}

export function atCompanion(f: Walk,x: number,y: number) {
  const pet=f.guide
  if (!pet.ready) return false
  return ((x-pet.x)/39)**2+((y-pet.y)/35)**2 <= 1
}

function happiness(f:Walk) {
  if (f.reduced) return 0
  const age=Math.min(f.guide.reaction,f.age)
  const shake=age<1.22 ? Math.sin(Math.PI*age/1.22) : 0
  const trick=f.riding ? Math.sin(Math.PI*f.action) : Math.min(.85,(f.ground-f.y)/80)
  return Math.max(0,shake,trick,f.guide.hover ? .59:0)
}

// Work in scene coordinates until the very last draw, including for pointer
// hits. Changing scale, entering a dialog or taking a picture cannot leak
// CSS measurements into the movement of the two characters.
export function follow(f: Walk, animal:Companion, elapsed: number) {
  const pet=f.guide
  const dt=clamp(elapsed,0,.055)
  const snap=!pet.ready || f.reduced
  const step=snap ? 1 : -Math.expm1(-dt*11)
  const previousX=pet.x
  const t=f.reduced ? 0 : f.t
  const airborne=animal.motion!=='hop'
  const gait=f.riding ? f.throttle : f.run
  const margin=Math.min(49,f.width*.16)
  const left=f.camera+margin,right=f.camera+f.width-margin
  const span=f.riding ? (airborne?118:131) : (airborne?93:94)
  // At either end of the trail keep the animal beside its partner, switching
  // shoulders only where the outside edge would clip it.
  const behind=f.facing<0 ? right-f.x : f.x-left
  const side=behind < (f.riding?39:42) ? f.facing : -f.facing
  const idle=airborne?Math.sin(t*1.59)*4:0
  const target=clamp(f.x+side*(span+idle),left,right)
  pet.x=snap ? target : clamp(pet.x+(target-pet.x)*step,left,right)
  pet.facing=pet.x<f.x ? 1:-1
  const dx=Math.abs(f.x-pet.x)
  const speed=snap?0:Math.min(1,Math.abs(pet.x-previousX)/Math.max(1,dt*315))
  if (!snap) pet.stride=(pet.stride+(3+speed*11)*dt)%(Math.PI*4)
  pet.following=!snap && (speed>.08 || gait>.1)
  pet.reaction=snap?Infinity:pet.reaction+dt
  const blend=pet.blend+(pet.active ? 1:-1)*dt/.86
  pet.blend=snap?Number(pet.active):clamp(blend,0,1)
  const joy=happiness(f)
  const bounce=Math.sin(pet.stride)
  const crossing=1-ease(clamp((dx-(f.riding?56:47))/(f.riding?69:46),0,1))
  const bed=f.trail.y(pet.x)
  const hop=(gait*.54+speed*.46)*21*(.5-.5*Math.cos(pet.stride*1.5))
  const ground=animal.perch ? groundPose(f.trail,pet.x,pet.facing,animal.perch) : undefined
  const stand=ground?.y ?? bed-26
  const rest=stand-hop-15*joy
  const flying=f.y-(f.riding?108:91)+(animal.motion==='float'?14:0)+
    Math.sin(t*2.4+.73)*6-11*joy+speed*bounce*2
  const level=airborne?Math.min(flying,bed-45):rest
  const raised=f.y-(f.riding ? 149 + (f.ride?.hover || 0) : 132)
  let desired=Math.min(level,level+(raised-level)*crossing)
  // A flying guide might otherwise hover directly in front of a light,
  // drum or sail after a stop. Rise smoothly over the interactive centre.
  if (airborne) for (const obj of f.targets) {
    const distance=Math.abs(pet.x-obj.x)
    if (distance>=96 || Math.abs(desired-obj.y)>80) continue
    const across=1-ease(clamp((distance-24)/72,0,1))
    // Pass under high objects (e.g. a rocket) so the lens does not push
    // the animal back onto them. Never dive across the moving rider.
    const below=obj.y<300
    const sign=below ? 1 : -1
    const rise=sign*(desired-obj.y)
    const near=1-ease(clamp((-rise-28)/52,0,1))
    const around=below ? ease(clamp((dx-65)/30,0,1)) : 1
    desired+=sign*Math.max(0,52-rise)*across*near*around
  }
  // On a reversal the companion crosses on an arc above the traveller.
  // A close lens still contains the whole silhouette at either trail edge.
  const top=f.cameraY+40
  const edge=f.cameraY+f.height
  // Stay on the trail when both paws still fit in the close-up. Only
  // reserve room for a platform as the road drops out of the picture.
  const reserve=ground ? 40+16*ease(clamp((stand-edge+40)/9+crossing,0,1)) : 39
  const bottom=Math.min(ground ? stand : bed-23,edge-reserve)
  pet.y=clamp(snap ? desired : Math.min(pet.y+(desired-pet.y)*step,desired+2),top,bottom)
  // Separate a deliberate hop from sustained lift, including the lower edge
  // of a close lens. Feet bank with the road, the high perch stays level.
  const clearance=Math.max(0,Math.min(stand-pet.y, Math.max(rest-pet.y,stand-bottom)))
  const strength=ground ? ease(clamp((clearance-.5)/12,0,1)) : 0
  // The animal springs free for the short arc over the driver's head.
  // This also keeps the edge of the platform clear of a hat or a scarf.
  pet.support=strength*ease(clamp((dx-29)/17,0,1))
  pet.raised=pet.support>0
  pet.shadowX=ground?.shadowX ?? pet.x
  pet.shadowY=ground?.shadowY ?? bed
  const weight=ground ? (1-strength)*(1-clamp((hop+15*joy)/13,0,1)) : 0
  const lean=clamp((desired-pet.y)*.018,-.27,.25)
  pet.rearToe=weight*(ground?.rear ?? 0)
  pet.frontToe=weight*(ground?.front ?? 0)
  pet.lean=weight*(ground?.tilt ?? 0)+(1-weight)*lean
  const mouse=f.reduced ? null : f.pointer
  pet.hover=!!mouse && atCompanion(f,mouse.x,mouse.y)
  const gx=mouse?.x ?? f.x, gy=mouse?.y ?? (f.y-(f.riding?90:68))
  const gazeX=clamp((gx-pet.x)*pet.facing/126,-1,1)
  const gazeY=clamp((gy-pet.y)/118,-1,1)
  pet.gazeX=snap ? gazeX : pet.gazeX+(gazeX-pet.gazeX)*step
  pet.gazeY=snap ? gazeY : pet.gazeY+(gazeY-pet.gazeY)*step
  pet.ready=true
}

export function skyFrame(f:Walk): SkyFrame {
  const p=f.guide
  return { t:f.reduced?0:f.t, season:ease(p.blend), reduced:f.reduced,
    left:f.camera, width:f.width,x:p.x,y:p.y,joy:happiness(f),floor:f.trail.y }
}

export function portraitFrame(time:number,chapter:number,season:number): CompanionFrame {
  return {t:time,chapter,season,joy:0,lookX:.5,lookY:0,run:0,stride:time,reduced:true}
}

function companionFrame(f: Walk): CompanionFrame {
  const p=f.guide
  return {
    t:f.reduced?0:f.t, reduced:f.reduced, stride:f.reduced?0:p.stride,
    run:f.reduced?0:Math.max(f.throttle,f.run,p.following ? .3:0),
    rearToe:p.rearToe,frontToe:p.frontToe,
    joy:happiness(f),chapter:f.station,season:ease(p.blend),lookX:p.gazeX,lookY:p.gazeY,
  }
}

// During a pass over the rider, a companion flies in front of the open
// umbrella or wing tips, changing depth only when clear of the face.
export function crossesAbove(f: Walk) {
  return f.riding && f.action<1 && f.guide.y<f.y-112-(f.ride?.hover||0)
}

export function drawEscort(g: Pen, f: Walk, animal: Companion, accent:string) {
  const p=f.guide
  const bed=f.trail.y(p.x)
  const shape=companionFrame(f)
  g.save()
  if (animal.motion==='hop') {
    g.save()
    g.translate(p.shadowX,p.shadowY)
    g.rotate(Math.atan(f.trail.slope(p.shadowX)))
    g.globalAlpha*=clamp(1-(bed-p.y)/145,.04,.8)
    g.beginPath()
    g.ellipse(0,1,18,4,0,0,Math.PI*2)
    g.fillStyle='#140b34a3'
    g.fill()
    g.restore()
  }
  g.translate(p.x,p.y)
  g.lineJoin=g.lineCap='round'
  if(p.hover || p.reaction<1.08) {
    const age=clamp(p.reaction/1.08,0,1)
    g.save()
    g.rotate(age*Math.PI*.6)
    g.lineWidth=1.4
    g.strokeStyle=accent
    g.globalAlpha*=p.hover ? .75:1-age
    for(let i=0;i<4;i++) {
      g.rotate(Math.PI/2)
      g.beginPath()
      g.arc(0,0,p.hover?36:25+age*34,.03,.39)
      g.stroke()
    }
    g.restore()
  }
  g.scale(p.facing,1)
  g.rotate(p.lean)
  if(p.raised && animal.perch) perch(g,animal.perch,p.support,shape.t,shape.joy)
  g.beginPath()
  animal.draw(g,shape)
  g.restore()
}
