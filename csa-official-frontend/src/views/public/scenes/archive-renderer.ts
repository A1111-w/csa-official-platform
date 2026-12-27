import { Pen } from '@/art/pen'
import { contact, debrisMix, globe, guideAt, meteorAt, smooth, story, textureTime } from './archive-story'

type Context = CanvasRenderingContext2D
const tau = Math.PI * 2
export const crop = { x: 1190, y: 68, w: 730, h: 550 }
const frame = 'M 1615 435 L 1642 230 Q 1662 193 1690 156 L 1920 88 L 1920 493 L 1646 470 Q 1626 463 1615 435 Z'

function glow(g: Context, x: number, y: number, radius: number, color: string, alpha: number) {
  if (alpha < .004 || radius <= 0) return
  const gradient = g.createRadialGradient(x, y, 0, x, y, radius)
  gradient.addColorStop(0, `rgba(${color},${alpha})`)
  gradient.addColorStop(.28, `rgba(${color},${alpha * .58})`)
  gradient.addColorStop(1, `rgba(${color},0)`)
  g.fillStyle = gradient
  g.fillRect(x-radius,y-radius,2*radius,2*radius)
}
function line(g: Context, color: string, width: number, path: Path2D) {
  g.strokeStyle = color; g.lineWidth = width; g.stroke(path)
}
function stamp(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  return {canvas, g: canvas.getContext('2d')!}
}

function meteor(g: Context, t: number) {
  if (t < story.entry || t > story.impact + .27) return
  const head = meteorAt(t), previous = meteorAt(t - .29)
  const dx = previous.x-head.x, dy = previous.y-head.y
  g.save()
  g.globalAlpha = 1-smooth(story.impact, story.impact+.27,t)
  const tail = g.createLinearGradient(head.x,head.y,head.x+dx+.001,head.y+dy)
  tail.addColorStop(0,'#fffbe2'); tail.addColorStop(.15,'#ffd48c')
  tail.addColorStop(.5,'#ff9547bd'); tail.addColorStop(1,'#ef695600')
  g.fillStyle=tail; g.beginPath()
  g.moveTo(head.x-1,head.y-3.8); g.lineTo(previous.x,previous.y); g.lineTo(head.x+1,head.y+2.9); g.fill()
  g.strokeStyle=tail; g.lineWidth=.9; g.beginPath()
  g.moveTo(head.x,head.y);g.lineTo(previous.x-1,previous.y-2.5);g.stroke()
  glow(g,head.x,head.y,19,'255,151,54',.94)
  g.fillStyle='#fff5cf';g.beginPath();g.ellipse(head.x,head.y,4.8,2.7,-.53,0,tau);g.fill()
  g.restore()
}

const sparks = Array.from({length:58},(_,i) => {
  const a=i*2.39996, speed=20+(i*43%99)
  return {vx: Math.cos(a)*speed-5, vy: Math.sin(a)*speed*.82, life: .55+(i*23%142)/100, size:.65+(i*11%17)/10}
})
const plumeOrigin={x:139,y:169}
const rubbleSamples=[[204,112,12,10],[209,135,15,12],[151,97,13,11],[94,145,14,12],[123,181,14,12]] as const

// The drawn cabin supplies the steel's reflectance. Bright edges catch more of the pulse than dark recesses.
function reflectedInterior(plate: HTMLCanvasElement, centre: typeof globe) {
  const light=stamp(crop.w,crop.h)
  light.g.drawImage(plate,crop.x,crop.y,crop.w,crop.h,0,0,crop.w,crop.h)
  const data=light.g.getImageData(0,0,crop.w,crop.h)
  for(let y=0;y<crop.h;y++) for(let x=0;x<crop.w;x++){
    const k=(y*crop.w+x)*4, a=data.data
    const luminance=(.22*a[k]+.65*a[k+1]+.13*a[k+2])/255
    const dx=(x+crop.x-centre.x)/305,dy=(y+crop.y-centre.y)/260
    const reach=Math.exp(-.86*(dx*dx+dy*dy))
    const reflection=(.08+.92*Math.sqrt(luminance))*reach
    a[k]=255; a[k+1]=111+96*luminance; a[k+2]=38+76*luminance; a[k+3]=Math.round(235*reflection)
  }
  light.g.putImageData(data,0,0)
  return light.canvas
}

function cabin(canvas:HTMLCanvasElement) {
  canvas.width=1920; canvas.height=685
  const p=new Pen(canvas.getContext('2d')!)
  p.rect(0,0,1920,685,p.linear(240,0,1811,530,'#091526','#152e47','#374c65','#081830'))
  p.path(frame,p.sky(70,420,'#051026','#101840','#39517f'))
  p.clip(frame,()=>{p.stars(1440,40,516,1920);p.halo(1854,218,221,'#4057bb5e')})
  p.line(frame,p.linear(1516,155,1770,389,'#738da3','#f5c786','#2a485b','#7396b2'),14)
  p.line(frame,'#101d2b',6)
  p.line('M1570 478L1606 206 1668 105 1920 39M1625 493L1920 538','#8197aa',5)
  for(let i=0;i<24;i++)p.line('M'+(i*76)+' 10L1498 252 0 '+(601+i*9),'#49749140',2)
  for(let i=0;i<14;i++){
    const x=220+i*92
    p.rect(x,55,72,428,p.linear(x,0,x+75,15,'#07182e','#345273','#142938'),7,'#5e86a6',2)
    p.rect(x+8,83,9,94,'#f6d395',4)
    for(let j=0;j<8;j++)p.rect(x+26,91+j*25,33,4,j%3?'#668fb3':'#ffca7e')
  }
  p.path('M0 598L1395 441 1920 531V685H0Z',p.sky(471,209,'#173652','#395975','#0e223f'))
  for(let i=0;i<23;i++)p.line('M1385 446L'+i*103+' 693','#7dbbcb45',1.7)
  p.path('M1105 518L1386 369 1581 430 1421 560Z','#172832','#8fadc7',3)
  for(let i=0;i<8;i++)p.rect(1310+i*28,461+i*3,17,12,i%3?'#8df8fa':'#f9b764',3)
}

function surfaces() {
  const surface=stamp(144,144),impact=stamp(288,336)
  const globe=new Pen(surface.g)
  globe.dot(72,72,71,globe.radial(112,35,131,'#fffadd','#93e1fe','#357fd5','#172e78','#020c2a'),'#aeeefc',1.5)
  globe.clip('M1 72a71 71 0 1 0 142 0a71 71 0 1 0-142 0',()=>{
    for(let i=0;i<300;i++){
      const x=globe.random(0,144),y=globe.random(0,144)
      const shape=Math.sin(x/10+y/43)+Math.cos(y/14)+Math.cos((x-y)/13)
      if(shape<.55)continue
      globe.oval(x,y,globe.random(5,14),globe.random(4,9),globe.pick(['#39969986','#a7cc96b5','#6bc4bb6e']),undefined,1,x)
    }
    for(let i=0;i<85;i++){
      globe.line('M'+globe.random(0,147)+' '+globe.random(0,145)+'q16 6 32-6','#e8fbffd1',globe.random(.36,1.63))
    }
    globe.rect(0,0,144,144,globe.radial(126,34,118,'#fffbe18c','#369ee300','#05184c36','#030a2ca9'))
  })
  const spark=new Pen(impact.g)
  spark.halo(139,169,138,'#ffb54d')
  spark.halo(139,169,86,'#fff19f')
  for(let i=0;i<130;i++){
    const angle=spark.random(0,tau),r=spark.random(6,96)
    spark.at(139,169,1,()=>{
      spark.oval(r,0,spark.random(3,19),spark.random(1.2,7.2),spark.pick(['#f5de96bc','#914227b6','#ff993acc','#1e2640ba']))
    },angle)
  }
  return {surface:surface.canvas,impact:impact.canvas}
}

export function createArchiveRenderer(plate:HTMLCanvasElement) {
  cabin(plate)
  const {surface,impact}=surfaces()
  const glass = new Path2D(frame)
  const room = new Path2D()
  room.rect(crop.x, crop.y, crop.w, crop.h)
  room.addPath(glass)
  const impactGlass = new Path2D('M 1615 437 L 1642 230 Q 1662 193 1690 156 L 1920 88 L 1920 435 Z')
  const impactSky = new Path2D('M 1617 382 L 1642 230 Q 1662 193 1690 156 L 1920 88 L 1920 268 Q 1765 310 1617 382 Z')
  const impactRoom = new Path2D()
  impactRoom.rect(crop.x,crop.y,crop.w,crop.h);impactRoom.addPath(impactSky)
  const impactInterior = reflectedInterior(plate,globe)
  const trim = new Path2D('M 1611 428 L 1636 228 Q 1662 189 1684 151 L 1920 82 M 1611 428 Q 1611 453 1636 477 L 1920 503')
  const incoming = stamp(1,1)
  // Each fragment keeps its initial radial direction and momentum.
  // The restoration field bends it into a spiral before it rejoins the globe.
  const bits=Array.from({length:102},(_,i)=>({
    angle:i*2.39996, speed:18+(i*17%83), radius:1.45+(i*37%93)*.115,
    spin:(i%2===0?1:-1)*(.43+i%4*.19), shade:['#4c4052','#865942','#965039','#545363','#272a41'][i%5],
  }))
  function debris(g:Context,t:number){
    const strength=1-smooth(5.84,7.17,t)
    if(strength<=0)return
    const speed=textureTime(t)/48, pull=smooth(5.1,7.16,t)
    const age=t-story.impact
    g.save();g.translate(globe.x,globe.y)
    glow(g,0,0,145,'249,137,60',.62*(1-smooth(2.4,5.8,t)))
    glow(g,0,0,135,'105,154,255',.75*smooth(3.91,5.8,t)*strength)
    const p=new Pen(g)
    const heat=1-smooth(3.55,4.29,t)
    const swirl=smooth(4.35,5.91,t)*(1-smooth(6.44,7.6,t))
    glow(g,0,0,102,'255,198,88',.93*heat)
    glow(g,0,0,40,'255,251,209',heat)
    // Long incandescent filaments linger in the wake before they cool.
    g.save();g.rotate(-.29);g.scale(1,.46)
    glow(g,6,50,153,'255,124,19',.76*heat)
    g.restore()
    if(swirl>.002){
      g.save()
      for(let i=0;i<5;i++){
        g.rotate(.115)
        const arc=new Path2D()
        arc.ellipse(0,0,148-i*9,105-i*4,-.63,Math.PI*.42+i*.42,Math.PI*2.1+i*.38)
        line(g,`rgba(56,96,250,${swirl*.15})`,13,arc)
        line(g,`rgba(146,231,255,${swirl*.65})`,1.55,arc)
      }
      g.restore()
      glow(g,34,-72,99,'47,99,255',.94*swirl)
    }
    for(const bit of bits){
      const a=bit.angle+speed*bit.spin+pull*3
      const distance=(5+bit.speed*(.46+speed))*(1-pull*.69)
      const x=Math.cos(a)*distance,y=Math.sin(a)*distance*.78
      g.globalAlpha=strength
      p.at(x,y,bit.radius,()=>{
        p.path('M-1 0L-.43-.86 .33-.66 1 .09 .42 .91-.55 .5Z',bit.shade,t<4.9?'#ffba73':'#99cdff',.09)
        p.path('M-1 0L-.43-.86 .33-.66-.3-.15Z',t<4.9?'#ffb854':'#85aef6')
      },a+bit.spin*age)
    }
    if(heat>.01){
      // Backlight the opaque leading fragment with the retreating plasma core.
      glow(g,14,-12,36,'255,242,198',.95*heat)
      const travel=(t-2.7)*38
      p.at(43+travel,-37-travel*.68,1,()=>{
        p.path('M-11-4L-3-15 8-9 13 5 3 12-13 6Z','#322333','#ffb055',1.1)
        p.path('M-10-4L-3-15 7-9Z','#dc773d')
      },travel*.023)
    }
    g.restore()
  }

  function earth(g: Context, opacity=1) {
    g.save()
    g.globalAlpha=opacity
    g.drawImage(surface,0,0,144,144,globe.x-globe.r,globe.y-globe.r,2*globe.r,2*globe.r)
    g.restore()
  }

  function guide(g: Context,t: number) {
    const pose=guideAt(t)
    if (!pose.opacity) return
    const power = smooth(3.74,4.69,t) * (1-smooth(6.63,8.12,t))
    const palmX=pose.x-22*pose.size, palmY=pose.y+8*pose.size
    g.save()
    g.globalAlpha=pose.opacity
    if (power > 0) {
      const tether = new Path2D()
      tether.moveTo(palmX,palmY)
      tether.bezierCurveTo(palmX-54,palmY+21,globe.x-167,globe.y+92,globe.x-55,globe.y+24)
      g.globalCompositeOperation='screen'
      for (const [width,alpha] of [[17,.09],[7,.2],[2.3,.5],[.8,.8]]) {
        line(g,`rgba(98,161,255,${alpha*power})`,width,tether)
      }
      g.globalCompositeOperation='source-over'
    }
    g.translate(pose.x,pose.y);g.scale(pose.size,pose.size)
    const pen=new Pen(g)
    const sway=4*Math.sin(t*2.7)
    pen.path('M-12 16Q-14 29-10 49L-2 53 1 32 7 50 18 51 14 14Z','#162949','#a0bafa',1.7)
    pen.line('M-5 22L-22 8M12 18L23 27','#c2e3ff',7)
    pen.rect(-13,3,27,26,pen.sky(6,25,'#dde7f2','#48689b'),6,'#90b7ff',2)
    pen.rect(-17,-15,34,26,'#a3c9e8',10,'#eefbfc',2)
    pen.rect(-15,-12,29,17,pen.sky(-11,20,'#355383','#0a1536'),6)
    pen.text('W',0,0,12,'#81ebff')
    pen.path('M10 9q23 4 38 '+sway+'l-12 12 10 6-34-8Z','#cf6442')
    g.restore()
    glow(g,palmX,palmY,22,'101,160,255',power*.87)
    glow(g,palmX,palmY,6,'226,249,255',power)
  }

  function repair(g: Context,t: number) {
    if (t < 5.15) return
    const flow = smooth(5.15,6.47,t) * (1-smooth(7.12,8.56,t))
    const pulse = smooth(5.94,7.34,t) * (1-smooth(8.05,9.63,t))
    const opacity = smooth(5.93,7.18,t)
    // Each stroke follows a tilted orbit. Its back half passes behind the
    // fixed sphere while the front half catches light above the surface.
    for (const foreground of [false,true]) {
      if (foreground) earth(g,opacity)
      if (!flow && !pulse) continue
      g.save()
      g.translate(globe.x,globe.y);g.globalCompositeOperation='screen'
      if (!foreground) glow(g,0,0,111,'58,135,255',.52*pulse)
      g.rotate(-.52)
      for (let i=0; i<4 && flow; i++) {
        const a = (t-5.2)*2.84 + i*1.57
        const radius = 55 + (54+i*6)*(1-smooth(5.3,8.45,t))
        const level = (i-1.5)*18
        const path = new Path2D()
        path.ellipse(0,level,radius,26+5*Math.sin(a),0,foreground ? 0 : Math.PI,foreground ? Math.PI : tau)
        const brush = g.createLinearGradient(-radius,0,radius,0)
        const point = (Math.cos(a)+1)/2
        const intensity = flow*(.26+.72*Math.max(0,(foreground ? 1 : -1)*Math.sin(a)))
        brush.addColorStop(0,`rgba(92,139,255,${flow*.2})`)
        brush.addColorStop(point,`rgba(192,236,255,${intensity})`)
        brush.addColorStop(1,`rgba(92,139,255,${flow*.2})`)
        g.strokeStyle=brush
        for (const [width,alpha] of [[12,.11],[4,.33],[1.35,.84]]) {
          g.globalAlpha=alpha;g.lineWidth=width;g.stroke(path)
        }
        g.globalAlpha=1
        if ((Math.sin(a)>0)===foreground) {
          const x=radius*Math.cos(a), y=level+(26+5*Math.sin(a))*Math.sin(a)
          glow(g,x,y,15,'99,183,255',intensity)
          glow(g,x,y,4,'236,253,255',intensity)
        }
      }
      g.restore()
    }
    if (pulse > 0) {
      g.save();g.globalCompositeOperation='screen'
      glow(g,globe.x+35,globe.y-40,33,'117,206,255',pulse*.72)
      glow(g,globe.x+34,globe.y-40,7,'220,249,255',pulse*.84)
      g.restore()
    }
  }
  function spall(g: Context,t: number) {
    const age=t-2.4
    if(age<=0 || age>=1.68)return
    const strength=smooth(0,.23,age)*(1-smooth(.78,1.68,age))
    // Tiny, quickly cooling grains continue along the oblique spray behind the large rocks.
    for (let i=0;i<23;i++) {
      const dir=-.48+(i%2)*Math.PI+Math.sin(i*9.4)*.56
      const distance=26+(24+i*19%63)*age
      const x=globe.x+Math.cos(dir)*distance, y=globe.y+Math.sin(dir)*distance
      const r=.8+(i*5%8)*.24
      const [sx,sy,sw,sh]=rubbleSamples[i%rubbleSamples.length]
      g.save();g.translate(x,y);g.rotate(dir+age*(i%3-1));g.globalAlpha=strength*(.35+(i%5)*.1)
      g.beginPath();g.moveTo(-r,0);g.lineTo(-.35*r,-.7*r);g.lineTo(r,-.2*r);g.lineTo(.45*r,.72*r);g.closePath();g.clip()
      g.drawImage(impact,sx,sy,sw,sh,-r,-r,2*r,2*r);g.restore()
    }
  }
  function reflection(g: Context,t: number) {
    const hot=smooth(story.impact,2.05,t)*(1-smooth(2.86,4.85,t))
    const cool=smooth(4.65,6.0,t)*(1-smooth(7.96,9.55,t))
    if(hot+cool<.002)return
    g.save();g.globalCompositeOperation='screen'
    g.save();g.clip(room,'evenodd')
    if(hot>.002){g.globalAlpha=hot*.79;g.drawImage(impactInterior,crop.x,crop.y);g.globalAlpha=1}
    for (const [strength,color] of [[hot,'255,148,65'],[cool*.80,'126,153,255']] as const) {
      if(strength<.002)continue
      glow(g,1610,342,156,color,strength*.29)
      g.save();g.translate(1740,555);g.scale(1.85,.18);glow(g,0,0,115,color,strength*.36);g.restore()
    }
    g.restore()
    if(hot>.002)line(g,`rgba(255,173,81,${hot*.56})`,2.3,trim)
    if(cool>.002)line(g,`rgba(158,173,255,${cool*.36})`,1.8,trim)
    g.restore()
  }
  function blast(g: Context,t: number) {
    const age=t-story.impact
    if(age<0 || age>3.15)return
    const flare=(1-Math.exp(-age/.046))*Math.exp(-age/.50)
    const cloud=smooth(.015,.24,age)*(1-smooth(.84,1.62,age))
    if(cloud>.001){
      g.save()
      if(age<.40){
        g.beginPath();g.arc(contact.x,contact.y,8+235*smooth(0,.40,age),0,tau);g.clip()
      }
      const scale=.75+.10*smooth(.06,.75,age)+.085*smooth(.8,1.62,age)
      g.translate(globe.x-2*smooth(.4,1.6,age),globe.y);g.scale(scale,scale)
      // Normal compositing preserves opaque rock silhouettes against its white-gold core.
      g.globalAlpha=cloud;g.drawImage(impact,-plumeOrigin.x,-plumeOrigin.y)
      g.save();g.rotate(-.57);g.scale(1,.53)
      glow(g,-22,0,109,'255,117,20',.95)
      glow(g,-36,0,61,'255,132,30',.78)
      g.restore()
      glow(g,0,-3,51,'255,240,153',.99)
      glow(g,0,-3,29,'255,252,220',.95)
      g.restore()
    }
    if(age<.31){
      g.save();g.beginPath();g.arc(globe.x,globe.y,globe.r,0,tau);g.clip()
      g.beginPath();g.arc(contact.x,contact.y,3+age*435,0,tau);g.clip()
      g.translate(globe.x,globe.y)
      const fault=new Path2D('M 47 -35 L 37 -29 38 -24 26 -24 21 -14 13 -16 5 -4 -7 -3 -18 6 -22 3 -35 17 -52 20 M 25 -23 L 26 -34 18 -42 21 -53 M 5 -4 L 13 5 10 11 21 16 18 26 34 37 M -7 -3 L -13 -14 -23 -20 -25 -31')
      g.globalAlpha=(1-smooth(.16,.31,age));line(g,'#ff7c3599',3.7,fault);line(g,'#ffebaf',1.05,fault);g.restore()
    }
    glow(g,contact.x,contact.y,23+age*38,'255,166,71',flare)
    glow(g,contact.x,contact.y,9+age*10,'255,246,209',flare)
    g.save();g.translate(contact.x+age*18,contact.y-age*10);g.rotate(-.51);g.scale(1.65,.55)
    glow(g,0,0,30+age*44,'252,129,52',flare*.73);g.restore()
    for(const [i,s] of sparks.entries()){
      if(age>s.life)continue
      const fade=(1-age/s.life)*smooth(0,.09,age)
      const x=contact.x+s.vx*age,y=contact.y+s.vy*age
      g.strokeStyle=`rgba(255,${170+i%54},104,${fade})`;g.lineWidth=s.size
      g.beginPath();g.moveTo(x-s.vx*.036,y-s.vy*.036);g.lineTo(x,y);g.stroke()
    }
    for(let i=0;i<34;i++){
      const dir=i*2.39996,travel=(14+i*13%33)*age
      const x=globe.x+Math.cos(dir)*(27+travel),y=globe.y+Math.sin(dir)*(27+travel)*.8
      const radius=.9+(i*7%12)/5
      g.save();g.translate(x,y);g.rotate(dir+age*(i%3-1));g.globalAlpha=smooth(.10,.36,age)*(1-smooth(1.6,3.15,age))
      g.beginPath();g.moveTo(-radius,0);g.lineTo(-.48*radius,-radius*.8);g.lineTo(.3*radius,-radius*.62);g.lineTo(radius,.1*radius);g.lineTo(.35*radius,radius*.6);g.closePath();g.clip()
      const [sx,sy,sw,sh]=rubbleSamples[i%rubbleSamples.length]
      g.drawImage(impact,sx,sy,sw,sh,-radius,-radius,2*radius,2*radius);g.restore()
    }
  }
  function impactReflection(g: Context,t: number) {
    const age=t-story.impact
    const hot=age<0 ? 0 : smooth(0,.14,age)*(1-smooth(.66,2.05,age))*(.88+.12*Math.exp(-age/.6))
    if(hot<.004)return
    g.save();g.globalCompositeOperation='screen'
    if(hot>.005){
      g.save();g.clip(impactRoom,'evenodd');g.globalAlpha=hot*.88
      g.drawImage(impactInterior,crop.x,crop.y);g.restore()
    }
    g.save();g.clip(impactGlass);glow(g,globe.x+22,globe.y-18,205,'255,147,58',.37*hot);g.restore()
    g.save();g.translate(1565,327);g.scale(1.8,.95);glow(g,0,0,125,'255,147,58',.18*hot);g.restore()
    line(g,`rgba(255,147,58,${hot*.72})`,2.8,trim)
    g.save();g.translate(1735,562);g.scale(1.8,.16);glow(g,0,0,105,'255,147,58',hot*.27);g.restore()
    g.restore()
  }

  function opening(g: Context,t: number) {
    g.save()
    g.save();g.clip(impactSky);g.lineCap='round';g.lineJoin='round'
    earth(g)
    meteor(g,t);blast(g,t)
    g.restore();impactReflection(g,t);g.restore()
  }

  function debrisAndRepair(g: Context,t: number) {
    g.save()
    g.save();g.clip(glass)
    debris(g,t)
    spall(g,t)
    repair(g,t)
    guide(g,t)
    g.restore();reflection(g,t);g.restore()
  }

  return (g:Context,t:number) => {
    const mix=debrisMix(t)
    if(mix===0){opening(g,t);return}
    if(mix===1){debrisAndRepair(g,t);return}

    // Mix the two light fields once without translating the intact sphere.
    opening(g,t)
    const {width,height}=g.canvas
    if(incoming.canvas.width!==width || incoming.canvas.height!==height){
      incoming.canvas.width=width;incoming.canvas.height=height
    }
    const layer=incoming.g
    layer.resetTransform();layer.clearRect(0,0,width,height);layer.setTransform(g.getTransform())
    debrisAndRepair(layer,t)
    g.save();g.resetTransform()
    g.globalCompositeOperation='destination-in';g.globalAlpha=1-mix;g.fillStyle='#000';g.fillRect(0,0,width,height)
    g.globalCompositeOperation='lighter';g.globalAlpha=mix;g.drawImage(incoming.canvas,0,0)
    g.restore()
  }
}
