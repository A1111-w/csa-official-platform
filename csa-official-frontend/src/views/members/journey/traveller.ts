import type { Walk } from './motion'
import type { Seat } from './transport'
import { localTarget, rideFrame, seatOrigin } from './carriage'
import type { Pen, Realm } from './world'

// Each costume belongs to a landscape. The visitor is an illustrated wanderer,
// never a generated likeness of the person whose résumé is open.
const outfits = {
  'wang-yuwei': ['sword', '#334969', '#17213c', '#ffd577', '#ee533a', '#181d32'],
  'lin-zhiyuan': ['pine', '#279083', '#104049', '#ffe090', '#f57846', '#31243a'],
  'chen-yingxue': ['cat', '#ff87a3', '#932e68', '#ffebab', '#1aa4ab', '#754052'],
  'zhou-baichuan': ['wool', '#e84e2c', '#7c2335', '#ffecb2', '#20779a', '#51302d'],
  'xu-peining': ['radio', '#3e9c92', '#1a3c4f', '#ffdd73', '#f67937', '#482c29'],
  'he-yishan': ['paper', '#4a87d0', '#273881', '#fffbde', '#f37958', '#30274b'],
  'luo-yuhang': ['star', '#a3b7fb', '#483a83', '#c9ffff', '#f37d69', '#222341'],
  'gu-mingche': ['rain', '#ffcc40', '#874727', '#fff6ae', '#e94a3a', '#3d2e44'],
  'shen-jiahe': ['pilot', '#5084f2', '#222f75', '#ffea75', '#fe9f29', '#452e4a'],
  'tang-yuqing': ['dune', '#169593', '#153c4d', '#ffdb83', '#c74333', '#492728'],
  'jiang-shuning': ['cafe', '#dc7954', '#783c45', '#fff3cc', '#299b83', '#502c33'],
  'cheng-siyuan': ['neon', '#904bef', '#2a1555', '#a2fff3', '#ff4387', '#201739'],
} as const satisfies Record<Realm, readonly string[]>

const ink = '#211c35'
const peach = '#ffcc9e'
const cream = '#ffedc8'
const shapes = new Map<string, Path2D>()

export function traveller(g: Pen, f: Walk, slug: Realm) {
  if (!f.ride || f.equipped <= 0) return person(g, f, slug)
  const ride = f.ride
  const frame = rideFrame(f)
  const {x,y,angle} = seatOrigin(f,frame)
  const progress = frame.equipped ** 2 * (3 - 2 * frame.equipped)
  const near = Math.max(.22,1 - Math.max(0,f.ground - y) / 180)
  g.save()
  g.translate(f.x, f.ground)
  g.rotate(Math.atan(f.incline))
  const radius = (20 + (ride.base + 4) * progress) * near
  const shade = g.createRadialGradient(0,0,0,0,0,radius)
  shade.addColorStop(0,'#10112c96')
  shade.addColorStop(.6,'#160e2b60')
  shade.addColorStop(1,'#130d2900')
  g.scale(1,.16)
  g.fillStyle=shade
  g.fillRect(-radius,-radius,radius*2,radius*2)
  g.restore()

  // The two vehicle layers share the same origin and bank. Grip and foot
  // targets are expressed in that system, so even a moving crank stays put.
  g.save()
  g.translate(x, f.y+(y-f.y)*progress)
  g.scale(f.facing, 1)
  g.rotate(angle*progress)
  g.lineJoin = g.lineCap = 'round'
  function draw(layer: typeof ride.rear | undefined) {
    if (!layer) return
    g.save()
    g.globalAlpha *= progress
    g.scale(.55 + progress*.45,.55 + progress*.45)
    g.beginPath()
    layer(g,frame)
    g.restore()
  }
  draw(ride.rear)
  const seat = ride.seat(frame)
  if (progress === 1) person(g,f,slug,seat)
  else {
    const from = (a:number,b:number) => a+(b-a)*progress
    const lift = Math.sin(progress*Math.PI)*13
    person(g,f,slug,{
      ...seat,
      x:seat.x*progress,y:from(-22,seat.y)-lift,scale:from(1,seat.scale),lean:seat.lean*progress,
      hands:seat.hands.map(([a,b],i)=>[from(i?-14:16,a),from(-24,b)-lift]) as unknown as Seat['hands'],
      feet:seat.feet.map(([a,b],i)=>[from(i?5:-5,a),from(0,b)-lift]) as unknown as Seat['feet'],
    })
  }
  draw(ride.front)
  g.restore()
}

function person(g: Pen, f: Walk, slug: Realm, seat?:Seat) {
  const [kind, cloth, shade, trim, scarf, hair] = outfits[slug]
  const reaction = f.discovery >= 0 ? f.sights[f.discovery].age : f.age
  const waving = reaction < 1.25 && !f.reduced && f.aim == null
    ? Math.sin(Math.min(1, reaction * 5) * Math.PI / 2) * Math.min(1, 3.5 * (1.25 - reaction)) : 0
  const air = f.y < f.ground
  const squash = f.landed < .24 ? Math.sin(f.landed * 13) : 0
  const wind = f.reduced ? 0 : Math.sin(f.t * 4.4)
  const gait = f.run * Math.cos(f.step)
  const breath = seat || air || f.reduced ? 0 : (1 - f.run) * 1.05 * Math.sin(f.t * 2.6) - Math.abs(gait) * 2.7 + squash * 3.8
  const sway = air ? -3 : gait * 1.2
  const incline = air ? 0 : f.incline * f.facing
  function finish(p: Path2D, color: string, outline: string, w: number) {
    g.fillStyle = color
    g.fill(p)
    if (w > 0) { g.strokeStyle = outline; g.lineWidth = w; g.stroke(p) }
  }
  function path(d: string, color: string, outline = ink, w = 1.85) {
    let p = shapes.get(d)
    if (!p) { p = new Path2D(d); shapes.set(d, p) }
    finish(p, color, outline, w)
  }
  function oval(x: number, y: number, rx: number, ry: number, color: string, line = '', w = 1.8, angle = 0) {
    g.beginPath()
    g.ellipse(x, y, rx, ry, angle, 0, 2 * Math.PI)
    g.fillStyle = color
    g.fill()
    if (line) { g.strokeStyle = line; g.lineWidth = w; g.stroke() }
  }
  function line(x: number, y: number, x2: number, y2: number, color: string, width: number) {
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x2, y2)
    g.strokeStyle = color
    g.lineWidth = width
    g.stroke()
  }
  function emblem(x: number, y: number, size: number) {
    g.save()
    g.translate(x, y)
    g.scale(size, size)
    path('M0-7 Q1-1 6 0 Q1 1 0 7 Q-1 1-6 0 Q-1-1 0-7', trim, shade, 1.2)
    g.restore()
  }
  function joint(x:number, y:number, tx:number, ty:number, length:number, bend:number) {
    const dx=tx-x, dy=ty-y, reach=Math.max(1,Math.hypot(dx,dy))
    const h=Math.max(1.8,Math.sqrt(Math.max(0,length*length - reach*reach/4)))
    const k=bend*h/reach
    return [(x+tx)*.5 + dy*k,(y+ty)*.5 - dx*k]
  }
  function pedal(front:boolean, target:Seat) {
    const idx=front?1:0
    const [soleX,soleY]=localTarget(target,target.feet[idx])
    const boot=(target.boot?.[idx] || 0) - target.lean
    const ankleX=soleX+10*Math.sin(boot)-2*Math.cos(boot)
    const ankleY=soleY-10*Math.cos(boot)-2*Math.sin(boot)
    const hip=front?-4:3
    const [kx,ky]=joint(hip,-22,ankleX,ankleY,16,1)
    for(const w of [12,8]){
      const tone=w===12?ink:front?shade:'#20233c'
      line(hip,-22,kx,ky,tone,w)
      line(kx,ky,ankleX,ankleY,tone,w-.7)
    }
    if(front)line(kx-1,ky-2,kx+2,ky-1,cloth,1.5)
    g.save()
    g.translate(soleX,soleY)
    g.rotate(boot)
    g.translate(-3,-13)
    path('M-5-2 H5 L6 5 Q12 5 12 10 Q12 13 7 13 H-4 Q-6 13-6 10Z',front?shade:'#191938')
    line(-4,1,4,1,front?scarf:cloth,3)
    line(-4,10,10,10,front?trim:'#e6a05a',2.4)
    line(4,6.5,7,6.8,cream,1.8)
    g.restore()
  }
  function grip(front:boolean, target:Seat) {
    const [handX,handY]=localTarget(target,target.hands[front?1:0])
    const shoulder=front?-8:9
    const [elbowX,elbowY]=joint(shoulder,-40,handX,handY,17,-1)
    for (const w of [12,8]){
      const tone=w===12?ink:front?cloth:shade
      line(shoulder,-40,elbowX,elbowY,tone,w)
      line(elbowX,elbowY,handX,handY,tone,w)
    }
    const theta=Math.atan2(handY-elbowY,handX-elbowX)
    const cx=handX-6*Math.cos(theta), cy=handY-6*Math.sin(theta)
    const nx=4*Math.sin(theta),ny=4*Math.cos(theta)
    line(cx-nx,cy+ny,cx+nx,cy-ny,trim,2.8)
    oval(handX,handY,5.2,4.8,peach,ink,1.7,theta)
    if(front)line(handX-1.3,handY-2.5,handX+1,handY-1.5,cream,1.5)
  }
  function leg(front: boolean) {
    if (seat) return pedal(front,seat)
    // The supporting shoe rolls from heel to toe, while the returning leg
    // flexes at the knee. Place both soles on the actual tangent of the slope.
    const sign = front ? 1 : -1
    const phase = (f.step / (2 * Math.PI) + (front ? 0 : .5)) % 1
    const swing = Math.max(0, Math.sin((phase - .5) * Math.PI * 2)) * f.run
    const reach = phase < .5 ? 1 - phase * 4 : -Math.cos((phase - .5) * Math.PI * 2)
    const hipX = sign * 4 + f.run * 2
    const hipY = -22 + breath
    const toeX = air ? (front ? 11 : -16) : sign * 5 + reach * f.run * 13
    const footX = f.x + f.facing * toeX
    const lineHeight = f.trail.y(footX) - f.ground
    const toeY = air ? (front ? -10 : -5) : lineHeight - swing * 9
    const angle = air ? (front ? -.3 : .82) : Math.atan(f.trail.slope(footX) * f.facing) + swing * .75
    const ankleX = toeX + 10 * Math.sin(angle)
    const ankleY = toeY - 10 * Math.cos(angle)
    const kneeX = (hipX + ankleX) / 2 + (air ? 6 : 1.6 + swing * 6)
    const kneeY = (hipY + ankleY) / 2 - 1.5 - swing
    const trouser = front ? shade : '#253048'
    for (const width of [11, 7.8]) {
      const color = width === 11 ? ink : trouser
      line(hipX, hipY, kneeX, kneeY, color, width)
      line(kneeX, kneeY, ankleX, ankleY, color, width)
    }
    g.save()
    g.translate(toeX, toeY)
    g.rotate(angle)
    g.translate(0,-13)
    path('M-5-2 H5 L6 5 Q12 5 12 10 Q12 13 7 13 H-4 Q-6 13-6 10Z', front ? shade : '#21223a')
    line(-4, 1, 4, 1, front ? scarf : cloth, 3.3)
    line(-4, 10.4, 10, 10.4, front ? trim : '#c58565', 2.35)
    line(4.5, 6.7, 7, 6.9, cream, 1.6)
    g.restore()
  }
  function arm(front: boolean) {
    if (seat) return grip(front,seat)
    const wave = waving * (2.13 + 0.29 * Math.cos(f.t * 19))
    g.save()
    g.translate(front ? -9 : 10, -40)
    g.rotate(front ? (air ? 1.15 : -gait * 0.92 + 0.28) : (air ? -1.43 : gait * 0.92 - 0.4 - wave))
    line(0, 0, 0, 11, ink, 12.8)
    line(0, 0, 0, 11, front ? cloth : shade, 9)
    g.translate(0, 9)
    g.rotate(-0.45 - (front ? 0.2 * f.run : 0))
    oval(0, 10, 4.7, 5.6, peach, ink)
    line(0, 1, 0, 5, ink, 12)
    line(0, 0, 0, 5, front ? cloth : shade, 8.6)
    line(-4, 4, 4, 4, trim, 2.7)
    g.restore()
  }
  g.save()
  g.lineJoin = g.lineCap = 'round'
  if (seat) {
    g.translate(seat.x,seat.y)
    g.rotate(seat.lean)
    g.scale(seat.scale,seat.scale)
    g.translate(0,22)
  } else {
    const close = Math.max(.18, 1 - (f.ground - f.y) / 195)
    const shadowAngle = Math.atan(f.incline)
    oval(f.x, f.ground + 1, 27 * close, 5 * close, '#100a274d', '', 0, shadowAngle)
    oval(f.x, f.ground, 17 * close, 2.6 * close, '#100a274d', '', 0, shadowAngle)
    g.translate(f.x, f.y)
    g.scale(f.facing, 1)
  }
  leg(false)
  leg(true)
  if (!seat) {
    g.translate(sway + f.run * 2.5, breath)
    g.rotate(air ? .07 : (.062 - .09 * incline) * f.run - .026 * incline)
  }
  // Stitched pack, rolled blanket and trailing scarf move behind the torso.
  g.save()
  g.translate(-9, -45)
  g.rotate(-0.38 + wind * 0.11 + f.run * 0.36 - (air ? f.lift * 0.0005 : 0))
  // A continuous, tapered ribbon. Its free end lags behind the knot.
  const flutter = (f.reduced ? 0 : Math.sin(f.t * 6.4 - 1.4)) * (2.4 + f.run * 3.6)
  g.beginPath()
  g.moveTo(3,-4)
  g.bezierCurveTo(-15,-15,-21,flutter,-44,-10 + flutter)
  g.lineTo(-38,-1 + flutter)
  g.lineTo(-45,4 + flutter)
  g.bezierCurveTo(-29,8 + flutter,-12,-2,-3,4)
  g.fillStyle=scarf; g.fill()
  g.strokeStyle=ink; g.lineWidth=1.8; g.stroke()
  line(-38,-6 + flutter,-36,1 + flutter,trim,1.9)
  line(-18,-5,-28,flutter-2,'#ffffff66',1.4)
  g.restore()
  if (kind === 'sword' && !seat) {
    path('M-32-64 L-27-67 L4-20 L3-12 L-2-15Z', '#24304d')
    line(-28, -47, -14, -55, trim, 4)
    line(-31, -65, -28, -60, scarf, 4)
  }
  path('M-12-44 Q-26-48-26-39 V-25 Q-26-18-13-21 L-7-28Z', '#9b4e3c')
  oval(-21, -40, 6.6, 5.4, trim, ink)
  line(-24, -33, -18, -33, peach, 2)
  arm(false)
  path('M-11-46 Q-2-51 10-44 L16-20 Q5-15-16-19Z', cloth)
  path('M-12-40 L-3-28 Q6-25 15-29 L16-20 Q5-15-16-19Z', shade, ink, 0)
  if (kind === 'cafe') path('M-1-43 H8 L14-20 L-9-18Z', trim)
  line(9, -44, -9, -23, '#552d37', 4)
  line(8, -44, -10, -23, '#c17a4a', 2)
  emblem(7, -30, 0.67)
  line(-14, -21, 12, -22, trim, 2)
  arm(true)
  path('M-15-53 Q0-45 14-53 Q17-52 15-44 L8-40 L-15-45Z', scarf)
  line(-6, -45, 5, -44, cream, 1.7)
  g.translate(3, -68)
  const gaze = f.pointer || (f.discovery >= 0 && !f.reduced ? f.targets[f.discovery] : null)
  const aim = gaze ? Math.max(-1, Math.min(1, (gaze.y - f.y + 68) / 130)) : -.28
  g.rotate(aim * .12 - f.run * .055 - .09 * waving - (seat?.lean || 0) * .44)
  oval(-2, -3, 24, 23, hair, ink, 2.3)
  if (kind === 'rain' || kind === 'cat' || kind === 'dune') {
    oval(-3, -4, 25.7, 24.4, cloth, ink, 2.2)
    oval(2, -1, 22, 20.6, hair, shade)
  }
  if (kind === 'sword' || kind === 'pine') {
    oval(-10, -25, 10, 8.8, hair, ink)
    line(-16, -31, -3, -20, scarf, 2)
    line(-22, -22, 1, -26, trim, 2.3)
    path('M-16-10 Q-20 14-35 21 Q-19 23-15 17 L-17 22 Q1 15-3-10Z', hair)
  }
  path('M-14-7 Q-2-18 17-11 L20-5 Q23 8 15 14 Q7 19-6 15 Q-14 13-15 7 Q-22 9-21 2 Q-20-3-15 0Z', peach)
  oval(4, 3, 15.5, 12.2, cream)
  const blink = !f.reduced && f.t % 4.2 > 4.03
  for (const x of [0, 13]) {
    oval(x - 1, 8, 3.8, 1.6, '#ff917cbb')
    const eye = x + (gaze ? Math.max(-1, Math.min(1, (gaze.x - f.x) * f.facing / 120)) : 0)
    oval(eye, 2 + aim, 2.15, blink ? 0.55 : 3.4, ink)
    if (!blink) oval(eye + 0.65, 0.8 + aim, 0.87, 1.18, '#fff')
  }
  path('M5 7 Q7 10 9 7', waving > 0.1 ? '#f47773' : peach, ink, 1.25)
  path('M-16 5 Q-20-9-13-17 Q10-30 21-12 L23-5 Q14-5 11-13 Q8-6-3-5 L-1-11 Q-6-4-12-4 L-12 4Z', hair)
  line(-14, -9, -11, -12, '#ffffff3d', 2.75)
  line(-9.5, -13, -6, -15, '#ffffff3d', 2.4)
  if (kind === 'sword' || kind === 'pine') {
    path('M-22-14 Q-6-20 18-16 L21-11 Q-5-14-22-8Z', cloth)
    emblem(6, -14, 1)
  }
  if (kind === 'cat') {
    for (const x of [-20, 10]) {
      g.save(); g.translate(x, -22)
      path('M-4 5 L-4-11 Q-2-14 9-2', cloth)
      path('M-1 2 L-2-6 L4-2Z', trim, ink, 0)
      g.restore()
    }
  }
  if (kind === 'wool' || kind === 'cafe' || kind === 'paper' || kind === 'dune') {
    path('M-24-9 Q-30-23-12-28 Q8-34 21-19 L20-11 Q0-16-24-9Z', cloth)
    if (kind === 'wool') oval(-10, -29, 6, 6, cream, ink)
    if (kind === 'cafe') path('M-25-15 Q-35-26-27-26 L-22-23 L-15-29 L-14-20Z', scarf)
    if (kind === 'paper') path('M-18-16 L2-28 L-5-15 L-8-20Z', cream, ink, 1.2)
    path('M-23-14 Q1-21 21-16 L22-10 Q-1-14-23-7Z', trim)
    emblem(-17, -8, 0.8)
  }
  if (kind === 'star' || kind === 'rain') {
    path('M-23-9 Q-22-29-2-28 Q15-28 20-16 L26-14 Q29-11 23-9 Q4-15-23-9Z', cloth)
    line(3, -14, 24, -12, trim, 2.4)
    emblem(-7, -20, 0.82)
  }
  if (kind === 'neon' || kind === 'pilot' || kind === 'radio') {
    path('M-23 1 Q-30-27-5-28 Q9-31 17-19 Q1-28-10-21 Q-20-17-17-1Z', cloth)
    if (kind !== 'radio') {
      line(-18, -11, 18, -16, scarf, 4.5)
      for (const x of [-1, 13]) {
        oval(x, -16, 7, 5.1, '#3776bb', trim, 2)
        line(x - 4, -15, x, -19, '#baffff', 1.6)
      }
    }
    oval(-19, 0, 7.8, 10.2, shade, ink)
    oval(-19, 0, 5, 7.1, cloth, trim, 1.7)
    emblem(-19, 0, 0.66)
  }
  if (kind === 'cat' || kind === 'rain') emblem(-18, -8, 0.94)
  g.restore()
}
