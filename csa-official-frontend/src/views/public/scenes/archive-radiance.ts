import { makeRocks } from './archive-rocks'
import { glow, stamp } from './archive-optics'
import { makeSmoke } from './archive-smoke'
import { contact, debrisMix, globe, meteorAt, samplesPerPose, poseTimes, smooth, story, textureTime } from './archive-story'

type Context=CanvasRenderingContext2D
const tau=Math.PI*2
const gold='255,151,57',honey='255,217,132'
function approach(g:Context,t:number) {
  if(t<story.entry||t>story.impact+.18)return
  const a=meteorAt(t),x=a.x-globe.x,y=a.y-globe.y
  g.save()
  g.translate(x,y);g.rotate(-.534)
  g.globalCompositeOperation='screen'
  g.globalAlpha=(1-smooth(story.impact,story.impact+.18,t))
  const heat=smooth(.86,1.48,t)
  const l=113-106*smooth(story.impact,story.impact+.19,t)
  const tail=g.createLinearGradient(0,0,l,0)
  tail.addColorStop(0,'#fffce1')
  tail.addColorStop(.19,'#ffcc78ed')
  tail.addColorStop(.53,'#fa682955')
  tail.addColorStop(1,'#dd502000')
  g.fillStyle=tail
  for(let j=0;j<3;j++){
    const h=4.2+j*1.7-heat
    g.save();g.globalAlpha*=j?.19:.95
    g.beginPath();g.moveTo(-1,0)
    g.bezierCurveTo(1,-h,l*.18,-h*1.15,l,.1)
    g.bezierCurveTo(l*.31,h*1.21,7,h,0,1.8)
    g.fill();g.restore()
  }
  for(let i=0;i<23;i++){
    const age=(i*.618+t*(3.7+i%4*.43))%1
    const u=l*age,v=(i%2?1:-1)*(1.1+age*(4+i%9)*.83)
    g.strokeStyle='rgba(255,172,76,'+(1-age)*.76+')'
    g.lineWidth=.39+i%4*.18
    g.beginPath();g.moveTo(u,v);g.lineTo(u+(1-age)*4.7,v+v*.08);g.stroke()
  }
  glow(g,1,0,21,gold,.7)
  glow(g,0,0,6.8,honey,.98)
  g.fillStyle='#ffffe4';g.beginPath();g.ellipse(0,0,4.32,2.52,0,0,tau);g.fill()
  g.restore()
}

function emissiveLayer(art:HTMLCanvasElement){
  const {canvas,g}=stamp(art.width,art.height)
  g.drawImage(art,0,0)
  const img=g.getImageData(0,0,art.width,art.height),a=img.data
  // Keep the incandescent gas from the artist's plume, excluding the
  // original window frame, space and the blue ring painted underneath it.
  for(let y=0;y<art.height;y++)for(let x=0;x<art.width;x++){
    const k=(y*art.width+x)*4
    const warm=smooth(17,124,a[k]-a[k+2])+smooth(165,234,a[k+1])
    const d=Math.hypot((x-139)*.89,y-169)
    const edge=smooth(32,68,x)*smooth(23,70,y)*smooth(0,29,303-y-.27*(x-100))*(1-smooth(87,158,d))
    a[k+3]*=edge*Math.min(1,warm)
  }
  g.putImageData(img,0,0)
  return canvas
}

// The atlas supplies *light* in the moving cloud. Its baked planet, window,
// and guide must not overwrite the live globe, rock positions or blue rings.
function makeCloud(sequence:HTMLCanvasElement) {
  const {canvas,g}=stamp(168,174)
  const alpha=g.createRadialGradient(92,89,28,92,89,87)
  alpha.addColorStop(0,'white');alpha.addColorStop(.7,'#ffffff76');alpha.addColorStop(1,'transparent')
  const last=(poseTimes.length-1)*samplesPerPose
  function sample(i:number){
    g.drawImage(sequence,i%8*168,Math.floor(i/8)*240,168,174,0,0,168,174)
  }
  return (dest:Context,t:number)=>{
    const warm=debrisMix(t)*(1-smooth(3.52,4.55,t))
    const cold=smooth(4.39,5.87,t)*(1-smooth(6.05,6.96,t))
    if(warm+cold<.001)return
    const time=textureTime(t),i=Math.floor(time),f=time-i
    g.clearRect(0,0,168,174)
    g.globalCompositeOperation='source-over';g.globalAlpha=1-f
    sample(i)
    if(i<last&&f>0){
      g.globalCompositeOperation='lighter';g.globalAlpha=f;sample(i+1)
    }
    g.globalCompositeOperation='destination-in';g.globalAlpha=1
    g.fillStyle=alpha;g.fillRect(0,0,168,174)
    dest.save()
    dest.globalCompositeOperation='screen'
    dest.globalAlpha=.36*warm+.56*cold
    const size=1.66+.39*smooth(2.62,5.91,t)-.55*smooth(6.05,6.98,t)
    dest.scale(size,size)
    dest.drawImage(canvas,-92,-90)
    dest.restore()
  }
}

const sparks=Array.from({length:108},(_,i)=>{
  const a=i*2.39996
  const speed=(i*29%83)+59
  const fan=i%4===0?1:.41
  const x=Math.cos(a)*speed,y=Math.sin(a)*speed*fan
  return {
    x:x*.85+y*.53,y:-.53*x+.85*y,life:.58+(i*1.322%1)*1.53,
    lag:i===0?0:(i*.683%1)*.49,width:.22+(i*.733%1)*1.07,
  }
})
function spray(g:Context,age:number) {
  for (const [i,p] of sparks.entries()) {
    const u=age-p.lag
    if(u<=0||u>=p.life)continue
    const a=smooth(0,.046,u)*(1-u/p.life)
    const near=i%4===0
    const distance=near?Math.log1p(u*2.14)*.51:.25+Math.log1p(u*1.27)*.84
    const x=(near?44.8:5)+distance*p.x,y=(near?-33.6:-3)+distance*p.y
    const trail=(.006+.044*a)*a
    g.strokeStyle='rgba(255,'+Math.round(101+127*a)+','+Math.round(31+132*a)+','+a+')'
    g.lineWidth=p.width
    g.beginPath();g.moveTo(x,y);g.lineTo(x-p.x*trail,y-p.y*trail);g.stroke()
    if(p.width>1.05)glow(g,x,y,5,gold,.34*a)
  }
}

function shock(g:Context,age:number){
  if(age<.01||age>1.39)return
  // Two thin, irregular pressure arcs. The second travels in the ejecta plane.
  for(const plane of [0,1]){
    const dt=age-plane*.25
    if(dt<=0)continue
    const k=Math.min(1,dt/(plane?1.12:.81))
    const r=3+(plane?181:105)*(1-(1-k)**2)
    const light=smooth(0,.16,k)*(1-smooth(.21,1,k))
    if(light===0)continue
    g.save()
    g.translate(plane?2:44.8,plane?-2:-33.6)
    g.rotate(-.48);g.scale(1,plane?.315:.84)
    const trace=new Path2D()
    for(let i=0;i<=100;i++){
      const angle=tau*i/100
      const d=r+.26*Math.sin(angle*9+age*4)+.53*Math.cos(angle*4+age*3)
      trace.lineTo(Math.cos(angle)*d,Math.sin(angle)*d)
    }
    trace.closePath()
    const edge=g.createLinearGradient(0,-r*.76,0,r*.88)
    edge.addColorStop(0,'#e68d5b29');edge.addColorStop(.22,'#ffd49098')
    edge.addColorStop(.51,'#fff4b5');edge.addColorStop(.79,'#ff9b5441');edge.addColorStop(1,'#ffbc7e8c')
    g.strokeStyle=edge
    for(const [width,alpha] of [[9,.086],[3,.22],[.85,.52]]){
      g.lineWidth=width;g.globalAlpha=light*alpha;g.stroke(trace)
    }
    g.restore()
  }
}

function makeRadiance(impact:HTMLCanvasElement,sequence:HTMLCanvasElement){
  const flame=emissiveLayer(impact),cloud=makeCloud(sequence),smoke=makeSmoke()
  return (g:Context,t:number,front=false)=>{
    const age=t-story.impact
    if(age<0)return
    const flash=(1-Math.exp(-age/.035))*Math.exp(-age/.31)
    const force=smooth(.073,.55,age)*(1-smooth(1.29,2.84,age))
    const origin=1-smooth(.012,.43,age)
    const cx=3+(contact.x-globe.x-3)*origin,cy=-3+(contact.y-globe.y+3)*origin
    if(!front)cloud(g,t)
    smoke(g,age,front)
    if(age>3.39)return
    g.save()
    g.globalCompositeOperation='screen'
    if(front){
      const exposed=smooth(0,.38,age)*(1-smooth(.56,1.19,age))
      const shimmer=exposed*(.93+.068*Math.sin(age*12.2))
      if(shimmer>.001){
        const scale=.645+.13*smooth(.16,.9,age)
        g.save();g.globalAlpha=shimmer;g.scale(scale,scale)
        g.drawImage(flame,-139,-169);g.restore()
      }
      glow(g,44.8,-33.6,45,gold,flash*.93)
      glow(g,44.8,-33.6,15,honey,flash)
      glow(g,44.8,-33.6,5,'255,255,228',flash)
      g.save()
      g.translate(cx,cy);g.rotate(-.531);g.scale(1.59,.66)
      glow(g,-18,0,64,'255,86,12',.96*exposed)
      glow(g,12,0,57,'253,119,19',.58*exposed)
      g.restore()
      glow(g,cx,cy,54,gold,.56*exposed)
      glow(g,cx,cy,28,honey,.41*exposed)
      shock(g,age)
      spray(g,age)
    }else{
      const activity=smooth(.035,.44,age)*(1-smooth(1.19,2.99,age))
      g.translate(cx,cy)
      glow(g,0,0,147,gold,.89*activity)
      glow(g,0,0,88,'255,107,27',.82*force)
      g.rotate(-.51)
      for(let i=0;i<18;i++){
        const dir=(i%2?1:-1),speed=45+i*37%81
        const a=Math.sin(42.32*i)*.42+.05*Math.cos(4*age+i)
        const length=(21+speed*age)*dir
        const beam=g.createLinearGradient(0,0,length,0)
        beam.addColorStop(0,'#fff0c1c8');beam.addColorStop(.56,'#ff93317d');beam.addColorStop(1,'#fa821e00')
        g.save();g.rotate(a);g.globalAlpha=.083*activity
        g.beginPath();g.moveTo(0,-3);g.lineTo(length,-(i%4+1)*1.6);g.lineTo(length,3);g.lineTo(0,3);g.fillStyle=beam;g.fill()
        g.restore()
      }
      g.scale(1.84,.62)
      glow(g,0,0,112,gold,.87*activity)
      glow(g,0,0,62,'255,187,91',.87*force)
      glow(g,0,0,34,'255,222,158',force)
      glow(g,0,0,16,'255,255,232',force)
    }
    g.restore()
  }
}

export function createImpact(surface:HTMLCanvasElement,impact:HTMLCanvasElement,sequence:HTMLCanvasElement){
  const radiation=makeRadiance(impact,sequence)
  const fragments=makeRocks(surface)
  return {approach,radiation,fragments}
}
