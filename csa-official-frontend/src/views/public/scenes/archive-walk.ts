// The walkway recedes to the left. Units along it are independent of the
// projected pixels, so a planted sole stays fixed while the pelvis moves.
const pi=Math.PI, growth=.0006
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t
function smooth(a:number,b:number,t:number) {
  const x=Math.min(1,Math.max(0,(t-a)/(b-a)))
  return x*x*(3-2*x)
}
const arc=(t:number)=>Math.sin(pi*t)**2
export const stepSeconds=.617
export const thigh=47.5, shin=47
export type Point={x:number,y:number}
export type Joint={s:number,h:number,z:number}
export type Route=ReturnType<typeof patrolRoute>

export function patrolRoute(visibleFrom:number){
  // Keep the turn and the fully extended leading foot inside a narrow crop.
  const start=Math.min(1252,Math.max(960,visibleFrom+94))
  const end=1502
  const scale=.25+start*growth
  const distance=Math.log((.25+end*growth)/scale)/growth
  const steps=Math.round(distance/58)
  const passage=(steps+1)*stepSeconds
  return {start,scale,distance,steps,passage,stride:distance/steps,period:passage*2+5.12}
}

function offset(base:Joint,yaw:number,forward:number,up:number,side:number):Joint{
  return {
    s:base.s+Math.cos(yaw)*forward-Math.sin(yaw)*side,
    h:base.h+up,
    z:base.z+Math.sin(yaw)*forward+Math.cos(yaw)*side,
  }
}

function kneeBetween(a:Joint,b:Joint,yaw:number){
  const dx=b.s-a.s,dy=b.h-a.h,dz=b.z-a.z
  const d=Math.hypot(dx,dy,dz)
  const along=(d*d+thigh*thigh-shin*shin)/(2*d)
  const f=Math.cos(yaw),g=Math.sin(yaw)
  const dot=(dx*f+dz*g)/(d*d)
  const bend=Math.sqrt(Math.max(0,thigh*thigh-along*along))
  const k=bend/Math.hypot(f-dx*dot,dy*dot,g-dz*dot)
  return {s:a.s+dx*along/d+(f-dx*dot)*k,
    h:a.h+dy*along/d-dy*dot*k,z:a.z+dz*along/d+(g-dz*dot)*k}
}

export function archivePose(route:Route,time:number) {
  const {steps,passage,stride,distance,period}=route
  // Start already in motion on the illuminated side of the central post.
  const t=((time+1.92*stepSeconds)%period+period)%period
  const returning=t>=passage+2.06
  const local=returning?t-passage-2.06:t
  const heading=returning?0:-pi
  const wait=Math.max(0,local-passage)
  const inspection=returning?smooth(.08,.65,wait)*(1-smooth(1.24,1.81,wait)):0
  const turn=smooth(returning?1.83:.76,returning?2.98:1.99,wait)
  const yaw=heading+(returning?-pi:pi)*turn
  const u=Math.min(steps+1,local/stepSeconds)
  const k=Math.min(steps,Math.floor(u)), f=u-k
  const strideCount=u<1?u*u*.5:u>steps?steps-(steps+1-u)**2*.5:u-.5
  const pace=smooth(0,1,u)*(1-smooth(steps,steps+1,u))
  const swing=Math.cos(pi*u)*pace
  const walk=(returning?0:distance)+(returning?1:-1)*stride*strideCount
  const support=k%2?1:-1
  const sway=pace*support*arc(f)*2.5+Math.sin(4*pi*turn)*1.7
  const origin={s:walk,h:0,z:0}
  const root=offset(origin,yaw,0,0,sway)
  const legs=[-1,1].map(side=>{
    const moving=side===-support
    const s0=Math.max(0,k-1), s1=Math.min(steps,k+1)
    // Toe remains the pivot during push-off. The heel is the next point to
    // touch the floor. The stance foot never follows the body's translation.
    const flight=smooth(.085,.91,f)
    const landing=k===steps?0:.225
    const pitch=moving?
      lerp(k===0?0:-.30,-.57,smooth(0,.25,f))+(.57+landing)*smooth(.25,.91,f):
      (k===0?0:.225)*(1-smooth(0,.18,f))-(k===steps?0:.30)*smooth(.79,1,f)
    const advance=moving?lerp(s0,s1,flight):k
    const trace=(returning?0:distance)+(returning?1:-1)*stride*advance
    // Turn in four alternating steps around a planted foot. Do not spin
    // both boots about the centre of the body.
    const a=side>0?smooth(0,.25,turn):smooth(.25,.5,turn)
    const b=side>0?smooth(.5,.75,turn):smooth(.75,1,turn)
    const pivot=side>0 ? .36*a+.64*b : .64*a+.36*b
    const bearing=heading+(returning?-pi:pi)*pivot
    const rise=(moving?10.6*arc(flight):0)+5.4*(arc(a)+arc(b))
    const stagger=(step:number)=>step===0 || step===steps ? side*5.1 : 0
    const rest=moving?lerp(stagger(s0),stagger(s1),flight):stagger(k)
    const base=offset({s:trace,h:rise,z:0},bearing,rest,0,side*8.3)
    const pin=pitch<0?19:-8
    const sole=(x:number,h:number)=>offset(base,bearing,
      pin+(x-pin)*Math.cos(pitch)-h*Math.sin(pitch),
      (x-pin)*Math.sin(pitch)+h*Math.cos(pitch),0)
    const ankle=sole(0,9)
    const hip=offset(root,yaw,-side*swing*2.2,0,side*8.3)
    return {side,hip,ankle,heel:sole(-8,0),toe:sole(19,0),pitch,bearing,moving}
  })
  // Limit the hip lift by both leg lengths at heel strike.
  const limit=Math.min(...legs.map(({hip,ankle})=>ankle.h+Math.sqrt(
    (thigh+shin-.12)**2-(hip.s-ankle.s)**2-(hip.z-ankle.z)**2)))
  root.h=Math.min(limit,103+pace*(4.5*arc(f)-5)-1.9*arc(turn))
  const breath=Math.sin(t*pi*2*4/period)
  const spine=offset(root,yaw,3.6*pace+2.4*inspection,59+.63*breath,0)
  const chestYaw=yaw-.14*swing-.23*inspection
  const headYaw=yaw+.07*swing-.28*inspection+
    (returning?-1:1)*.52*Math.sin(pi*turn)
  const head=offset(spine,headYaw,2.55+3*inspection,25.2,0)
  const skeleton=legs.map(leg=>{
    const {side}=leg
    leg.hip.h=root.h
    const knee=kneeBetween(leg.hip,leg.ankle,yaw)
    const shoulder=offset(spine,chestYaw,0,side*swing*.67,side*19.6)
    const lift=inspection*(side>0?1:.86)
    const upper=lerp(-.1+.396*swing*side,side>0?.39:.78,lift)
    const lower=lerp(.24+.54*swing*side,side>0?2.19:1.72,lift)
    const upperReach=Math.sqrt(33*33-4)
    const lowerReach=Math.sqrt(28*28-100*lift*lift)
    const elbow=offset(shoulder,chestYaw,upperReach*Math.sin(upper),-upperReach*Math.cos(upper),side*2)
    const wrist=offset(elbow,chestYaw,lowerReach*Math.sin(lower),-lowerReach*Math.cos(lower),-side*lift*10)
    const handReach=Math.sqrt(81-9*lift*lift)
    const fist=offset(wrist,chestYaw,handReach*Math.sin(lower*.73),-handReach*Math.cos(lower*.73),-side*lift*3)
    return {...leg,knee,shoulder,elbow,wrist,fist}
  })
  const depth=route.scale*Math.exp(growth*walk)
  const x=route.start+(depth-route.scale)/growth
  const y=417+x*.113
  function project(j:Joint):Point{
    const zScale=Math.exp(growth*(j.s-walk))
    const dx=(zScale-1)/growth
    return {x:dx+j.z*.22,y:.113*dx-j.h*zScale+j.z*.19}
  }
  const phase=local<passage?'walking':turn>0?'turning':inspection>.05?'checking':'looking'
  return {root,spine,head,skeleton,yaw,chestYaw,headYaw,inspection,swing,pace,turn,breath,x,y,depth,project,phase}
}
export type WalkerPose=ReturnType<typeof archivePose>
export type Limb=WalkerPose['skeleton'][number]
