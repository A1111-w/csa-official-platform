import { contact, debrisMix, globe, guideAt, meteorAt, poseTimes, samplesPerPose, smooth, story, textureTime } from './archive-story'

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

// The source plate supplies the steel's reflectance. Bright edges catch more of the pulse than dark recesses.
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

// The debris plate is registered to the blast. Its framing is never used to size the Earth.
const registration = { x: 1769 - 67 * 2.65, y: 249 - 71 * 2.65, w: 125 * 2.65, h: 160 * 2.65 }
const tile = { width: 168, height: 240, columns: 8 }
const lastSample = (poseTimes.length - 1) * samplesPerPose

export function createArchiveRenderer(
  plate: HTMLCanvasElement, actor: HTMLCanvasElement, surface: HTMLCanvasElement,
  motion?: { impact: HTMLCanvasElement, sequence: HTMLCanvasElement },
) {
  const glass = new Path2D(frame)
  const room = new Path2D()
  room.rect(crop.x, crop.y, crop.w, crop.h)
  room.addPath(glass)
  const impactGlass = new Path2D('M 1615 437 L 1642 230 Q 1662 193 1690 156 L 1920 88 L 1920 435 Z')
  const impactSky = new Path2D('M 1617 382 L 1642 230 Q 1662 193 1690 156 L 1920 88 L 1920 268 Q 1765 310 1617 382 Z')
  const impactRoom = new Path2D()
  impactRoom.rect(crop.x,crop.y,crop.w,crop.h);impactRoom.addPath(impactSky)
  const impactInterior = motion && reflectedInterior(plate, globe)
  const trim = new Path2D('M 1611 428 L 1636 228 Q 1662 189 1684 151 L 1920 82 M 1611 428 Q 1611 453 1636 477 L 1920 503')
  const incoming = stamp(1,1)
  const composite = stamp(tile.width, tile.height)

  // Reconstruct the small pre-painted moon's sky using pixels from the same panorama.
  const clean = stamp(100,100)
  clean.g.drawImage(plate,1785,152,100,100,0,0,100,100)
  clean.g.globalCompositeOperation = 'destination-in'
  const feather = clean.g.createRadialGradient(50,50,34,50,50,50)
  feather.addColorStop(0,'white'); feather.addColorStop(1,'transparent')
  clean.g.fillStyle=feather; clean.g.fillRect(0,0,100,100)

  function sample(g: Context,index: number,x: number,y: number,w: number,h: number) {
    if (!motion) return
    g.drawImage(motion.sequence,(index % tile.columns)*tile.width,Math.floor(index / tile.columns)*tile.height,
      tile.width,tile.height,x,y,w,h)
  }
  // Remove the guide baked into the bottom of the low-resolution plate.
  // The feather is applied after interpolation, including at exact keyframes.
  const mask = composite.g.createLinearGradient(0, (295-registration.y)*tile.height/registration.h,
    0, (340-registration.y)*tile.height/registration.h)
  mask.addColorStop(0,'transparent')
  mask.addColorStop(1,'black')

  function debris(g: Context,t: number) {
    const opacity = 1 - smooth(5.85, 6.93, t)
    if (opacity <= 0) return
    const frameTime = textureTime(t), index = Math.floor(frameTime), mix = frameTime - index
    const blend = composite.g
    blend.clearRect(0,0,tile.width,tile.height)
    blend.globalCompositeOperation='source-over'; blend.globalAlpha=1-mix
    sample(blend,index,0,0,tile.width,tile.height)
    if (index < lastSample && mix > 0) {
      blend.globalCompositeOperation='lighter'; blend.globalAlpha=mix
      sample(blend,index+1,0,0,tile.width,tile.height)
    }
    blend.globalCompositeOperation='destination-out'
    blend.globalAlpha=smooth(3.48,3.93,t)
    blend.fillStyle=mask; blend.fillRect(0,0,tile.width,tile.height)
    // Align the remaining dust with the fixed globe before it condenses.
    const pull = smooth(5.83,6.92,t)
    const scale = 1 - .32*pull
    g.save(); g.globalAlpha=opacity
    g.translate(globe.x,globe.y); g.scale(scale,scale)
    g.drawImage(composite.canvas,registration.x-globe.x-21*pull,registration.y-globe.y+9*pull,registration.w,registration.h)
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
    for (let row=0;row<80;row+=4) {
      const sway=2.7*Math.sin(t*2.7+row*.07)*smooth(25,77,row)
      g.drawImage(actor,0,row,100,4,-31+sway,-16+row,100,4.2)
    }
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
    if (!motion) return
    const { impact } = motion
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
    if(impactInterior && hot>.002){g.globalAlpha=hot*.79;g.drawImage(impactInterior,crop.x,crop.y);g.globalAlpha=1}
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
    if (!motion) return
    const { impact } = motion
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
    if (!impactInterior || hot < .004) return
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
    g.save();g.drawImage(clean.canvas,1704,219,100,100)
    g.save();g.clip(impactSky);g.lineCap='round';g.lineJoin='round'
    earth(g)
    meteor(g,t);blast(g,t)
    g.restore();impactReflection(g,t);g.restore()
  }

  function debrisAndRepair(g: Context,t: number) {
    g.save();g.drawImage(clean.canvas,1704,219,100,100)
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
