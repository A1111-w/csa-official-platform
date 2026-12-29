import { globe, guideAt, smooth, story } from './archive-story'
import { glow, stamp } from './archive-optics'
import type { createImpact } from './archive-radiance'

type Context = CanvasRenderingContext2D
const tau=Math.PI*2
export const crop={x:1190,y:68,w:730,h:550}
const frame='M 1615 435 L 1642 230 Q 1662 193 1690 156 L 1920 88 L 1920 493 L 1646 470 Q 1626 463 1615 435 Z'
const sky='M1615 425 L1642 230 Q1662 193 1690 156 L1920 88 L1920 433 Q1820 426 1615 425Z'

function line(g:Context,path:Path2D,color:string,width:number){
  g.lineWidth=width;g.strokeStyle=color;g.stroke(path)
}

// Light is scattered primarily by the original bright glass and brass. A
// smooth radial falloff avoids a rectangle where the small canvas ends.
function bounce(plate:HTMLCanvasElement){
  const lamp=stamp(crop.w,crop.h)
  lamp.g.drawImage(plate,crop.x,crop.y,crop.w,crop.h,0,0,crop.w,crop.h)
  const data=lamp.g.getImageData(0,0,crop.w,crop.h),a=data.data
  for(let y=0;y<crop.h;y++)for(let x=0;x<crop.w;x++){
    const k=(y*crop.w+x)*4
    const l=(.22*a[k]+.65*a[k+1]+.13*a[k+2])/255
    const dx=(x+crop.x-globe.x)/277,dy=(y+crop.y-globe.y)/228
    const reach=Math.exp(-.93*(dx*dx+dy*dy))*smooth(0,63,x)*smooth(0,39,y)*smooth(0,65,crop.h-y)
    a[k]=255;a[k+1]=104+97*l;a[k+2]=28+78*l
    a[k+3]=Math.round(232*(.059+.941*Math.sqrt(l))*reach)
  }
  lamp.g.putImageData(data,0,0)
  return lamp.canvas
}

function reception(g:Context,t:number){
  const pose=guideAt(t)
  if(!pose.opacity)return
  const power=smooth(3.88,4.94,t)*(1-smooth(6.34,7.99,t))
  const x=pose.x-22*pose.size,y=pose.y+8*pose.size
  g.save();g.globalAlpha=pose.opacity
  if(power>.001){
    g.save();g.globalCompositeOperation='screen'
    const extend=smooth(3.91,5.14,t)
    for(let i=0;i<3;i++){
      const arm=new Path2D()
      const offset=i-1
      const point=(u:number)=>{
        const one=1-u,f1=one**3,f2=3*one**2*u,f3=3*one*u*u,f4=u**3
        const flutter=Math.sin(t*3+u*9)*offset*6.3*Math.sin(Math.PI*u)
        return {
          x:x*f1+(x-59)*f2+(globe.x-167)*f3+(globe.x-69)*f4,
          y:y*f1+(y+23)*f2+(globe.y+92)*f3+(globe.y+24)*f4+flutter,
        }
      }
      for(let n=0;n<=36;n++){
        const p=point(extend*n/36)
        arm.lineTo(p.x,p.y)
      }
      const light=power*(i===1?1:.48)
      if(i===1){
        line(g,arm,'rgba(88,109,246,'+light*.24+')',15)
        line(g,arm,'rgba(90,170,255,'+light*.48+')',4.2)
      }
      line(g,arm,'rgba(132,197,255,'+light*.85+')',i===1?1.53:.78)
      const spark=point(extend*(i===1?1:((t-3.91)*.71+i*.332)%1))
      glow(g,spark.x,spark.y,14,'118,173,255',.54*light)
      glow(g,spark.x,spark.y,4,'245,254,255',.96*light)
    }
    g.restore()
  }
  g.restore()
}


// Broad-band halo and the thin filaments share a centreline. Rendering
// a feathered stamp along the orbit avoids a stack of hard-edged rings.
function makeOrbit(){
  const aura=stamp(56,56)
  glow(aura.g,28,28,28,'106,160,255',1)
  return (g:Context,t:number,front:boolean)=>{
    if(t<=4.57||t>=9.46)return
    const wave=smooth(4.57,5.92,t)*(1-smooth(6.86,8.33,t))
    const pulse=smooth(5.78,7.03,t)*(1-smooth(7.55,9.46,t))
    const pull=smooth(5.65,7.86,t)
    g.save()
    g.globalCompositeOperation='screen'
    g.rotate(-.51)
    if(!front){
      glow(g,0,0,152,'53,99,255',.43*wave)
      glow(g,0,0,99,'81,161,255',.51*pulse)
    }
    // Back and front halves share endpoints at angles 0 and π. Rock faces
    // and the reforming globe are composited between the two passes.
    for(let i=0;i<4&&wave>.001;i++){
      const a=(t-4.9)*(2.57+i*.22)+i*1.65
      const flow=wave*smooth(4.42+i*.23,5.17+i*.22,t)
      const radius=(112+i*6)*(1-pull)+(55+i%2*5)*pull
      const level=(i-1.5)*(27-9*pull)
      const dy=28+6*Math.sin(a*.58+i)
      const curl=(1-pull)*10
      const centre=(theta:number)=>{
        const r=radius+curl*(.37*Math.cos(2*theta+a*.24)+.6*Math.sin(theta+i*.4))
        return {
          x:Math.cos(theta)*r,
          y:level+dy*Math.sin(theta)+curl*(.83*Math.sin(theta+.73*i)+.6*Math.cos(theta*2-a*.31))
        }
      }
      const aim=centre(a)
      const beam=g.createLinearGradient(-radius,0,radius,0)
      const peak=Math.max(.01,Math.min(.99,(aim.x/radius+1)*.5))
      const direct=(Math.sin(a)>0)===front
      const gain=flow*(direct?1:.44)
      beam.addColorStop(0,'#a783ff1c')
      beam.addColorStop(peak,'#c4edffef')
      beam.addColorStop(1,'#719ff834')
      const ribbon=new Path2D(),thread=new Path2D()
      for(let n=0;n<=42;n++){
        const theta=(front?0:Math.PI)+n*Math.PI/42
        const {x,y}=centre(theta)
        const falloff=(.5+.5*Math.cos(theta-a))**3
        const off=(.54+Math.cos(3*theta-a))*(.74+2.86*(1-pull))
        ribbon.lineTo(x,y)
        thread.lineTo(x+Math.sin(theta)*off,y+Math.cos(theta)*off)
        if(n===42)continue
        const size=21+13*falloff
        g.globalAlpha=(.067+.215*falloff)*flow
        g.drawImage(aura.canvas,x-size/2,y-size/2,size,size)
        if(n%3===i%3){
          g.globalAlpha=gain*(.44+.48*falloff)
          g.fillStyle='#e7f7ff'
          const r=.27+.43*falloff
          g.beginPath();g.arc(x+off*1.6,y+Math.sin(4*theta+a)*4.6,r,0,tau);g.fill()
        }
      }
      g.strokeStyle=beam
      g.globalAlpha=.24*gain;g.lineWidth=2.8;g.stroke(ribbon)
      g.globalAlpha=.95*gain;g.lineWidth=1.06;g.stroke(ribbon)
      g.globalAlpha=.51*gain;g.lineWidth=.55;g.stroke(thread)
      g.globalAlpha=1
      if(direct){
        glow(g,aim.x,aim.y,23,'73,162,255',.86*gain)
        glow(g,aim.x,aim.y,8,'144,199,255',gain)
        glow(g,aim.x,aim.y,3.1,'241,255,255',gain)
      }
    }
    g.restore()
    if(front&&pulse>.001){
      g.save();g.globalCompositeOperation='screen'
      glow(g,36,-41,33,'117,206,255',pulse*.65)
      glow(g,36,-41,8,'222,249,255',pulse*.84)
      g.restore()
    }
  }
}

export function createArchiveRenderer(
  plate:HTMLCanvasElement,actor:HTMLCanvasElement,surface:HTMLCanvasElement,
  motion?:ReturnType<typeof createImpact>,
) {
  const glass=new Path2D(frame),space=new Path2D(sky),room=new Path2D()
  room.rect(crop.x,crop.y,crop.w,crop.h);room.addPath(glass)
  const lighting=motion&&bounce(plate)
  const fragments=motion?.fragments
  const orbit=motion&&makeOrbit()

  // Empty sky sampled next to the moon. Keep the physical frame, foreground
  // rail and cyan ring still, including at the transition to the cool field.
  const clean=stamp(100,100)
  clean.g.drawImage(plate,1785,152,100,100,0,0,100,100)
  clean.g.globalCompositeOperation='destination-in'
  const feather=clean.g.createRadialGradient(50,50,34,50,50,50)
  feather.addColorStop(0,'white');feather.addColorStop(1,'transparent')
  clean.g.fillStyle=feather;clean.g.fillRect(0,0,100,100)

  function guide(g:Context,t:number){
    const pose=guideAt(t)
    if(!pose.opacity)return
    const power=smooth(3.77,4.49,t)*(1-smooth(6.63,8.12,t))
    g.save();g.globalAlpha=pose.opacity
    g.translate(pose.x,pose.y);g.scale(pose.size,pose.size)
    glow(g,-9,13,42,'79,119,227',power*.27)
    g.drawImage(actor,-31,-16,100,80)
    g.globalCompositeOperation='screen'
    glow(g,-22,8,18,'83,146,255',power*.91)
    glow(g,-22,8,5,'229,248,255',power)
    if(power>.001){
      // The tether spills onto the hood and into the folds of the cape.
      const hem=new Path2D('M-8 1Q-9 6 -13 10Q-16 11 -22 7')
      line(g,hem,'rgba(165,223,255,'+power*.63+')',.74)
      const tint=g.createLinearGradient(1,5,61,42)
      tint.addColorStop(0,'#799dffd2');tint.addColorStop(.7,'#9994fe91');tint.addColorStop(1,'#7391fe00')
      g.strokeStyle=tint
      for(let i=0;i<5;i++){
        const d=Math.sin(3.8*t+i*.63)*3.2
        g.globalAlpha=power*pose.opacity*(.41+i*.085);g.lineWidth=i===4?.83:.39
        g.beginPath();g.moveTo(.28+i,6)
        g.bezierCurveTo(3+i*2.8,33-i*2.8,21+i*3.9,48-i*1.55+d,41+i*5.1,47-i*4.8+d)
        g.stroke()
      }
    }
    g.restore()
  }
  function reflection(g:Context,t:number){
    if(!lighting)return
    const age=t-story.impact
    const hot=age>0?smooth(0,.111,age)*(.58+.35*smooth(.2,.54,age))*(1-smooth(.89,3.04,age)):0
    const cold=smooth(4.41,5.85,t)*(1-smooth(7.58,9.09,t))
    if(hot+cold<.004)return
    g.save();g.globalCompositeOperation='screen'
    g.save();g.clip(room,'evenodd')
    if(hot>.002){
      g.globalAlpha=hot*.87;g.drawImage(lighting,crop.x,crop.y);g.globalAlpha=1
    }
    const colour=hot>cold?'255,139,45':'114,168,255'
    const power=Math.max(hot,cold)
    glow(g,1620,318,162,colour,power*.43)
    g.save();g.translate(1755,532);g.scale(1.91,.16);glow(g,0,0,119,colour,power*.44);g.restore()
    g.restore()
    // Narrow specular highlights follow the actual curved window jamb.
    glow(g,1634,266,25,colour,power*.61)
    glow(g,1667,179,22,colour,power*.44)
    glow(g,1616,368,16,colour,power*.38)
    g.restore()
  }

  function draw(g:Context,t:number){
    g.drawImage(clean.canvas,1704,219,100,100)
    const age=t-story.impact
    const rocks=fragments?.prepare(g,t)
    g.save();g.clip(space)
    g.lineJoin='round';g.lineCap='round'
    g.translate(globe.x,globe.y)
    motion?.radiation(g,t)
    orbit?.(g,t,false)
    rocks?.particles(false)
    const opacity=1-smooth(.23,.53,age)+smooth(6.89,7.37,t)
    if(opacity>0){
      g.globalAlpha=opacity
      g.drawImage(surface,0,0,144,144,-globe.r,-globe.r,2*globe.r,2*globe.r)
      g.globalAlpha=1
    }
    rocks?.draw()
    rocks?.crack()
    motion?.approach(g,t)
    motion?.radiation(g,t,true)
    rocks?.particles(true)
    orbit?.(g,t,true)
    g.restore()
    g.save();g.clip(glass)
    reception(g,t)
    guide(g,t)
    g.restore()
    reflection(g,t)
  }
  return {draw,dispose:()=>fragments?.dispose()}
}
