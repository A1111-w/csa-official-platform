import { smooth } from './archive-story'

let grains:Float32Array|undefined
function field(){
  if(grains)return grains
  const values=new Float32Array(256*256)
  let state=97531
  for(let i=0;i<values.length;i++){
    state=(Math.imul(state,1664525)+1013904223)>>>0
    values[i]=state/4294967296
  }
  return grains=values
}
function noise(x:number,y:number){
  const grains=field()
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
  const row=(j&255)*256,other=((j+1)&255)*256
  const left=i&255,right=(i+1)&255
  const k=u*u*(3-2*u),l=v*v*(3-2*v)
  return (grains[row+left]*(1-k)+grains[row+right]*k)*(1-l)
    +(grains[other+left]*(1-k)+grains[other+right]*k)*l
}
function vapor(x:number,y:number){
  let value=0,weight=.515
  for(let i=0;i<6;i++){
    value+=weight*noise(x,y)
    const v=x*.94+y*1.818
    y=x*1.818-y*.94+2;x=v+4;weight*=.51
  }
  return value
}

// Two parallax layers of turbulent gas and the colder return flow. Each
// texture is sampled once, then advected along the inclined plane of debris.
export function makeSmoke(){
  const size=208
  const layers=Array.from({length:3},(_,i)=>{
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=size
    const g=canvas.getContext('2d')!,img=g.createImageData(size,size)
    const a=img.data
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const k=(y*size+x)*4
      const u=x/size-.5,v=y/size-.5
      const d=Math.hypot(u,v)
      if(d>.5)continue
      const s=x*.034+18*i,t=y*.044+3*i
      const w=vapor(s+1.56*noise(s,t),t+1.29*noise(t,s))
      const edge=1-smooth(.23,.49,d+.12*(w-.48))
      const ridges=1-smooth(.02,.163,Math.abs(w-.50))
      const streak=1-smooth(.004,.04,Math.abs(w-.54))
      const gain=.28+1.15*ridges+.33*streak
      if(i===0){
        a[k]=145*gain;a[k+1]=63*gain;a[k+2]=21*gain
        a[k+3]=edge*218*smooth(.17,.58,w)
      }else if(i===1){
        a[k]=43*gain;a[k+1]=22*gain;a[k+2]=28*gain
        a[k+3]=edge*215*smooth(.45,.78,w)
      }else{
        a[k]=43*gain;a[k+1]=68*gain;a[k+2]=147*gain
        a[k+3]=edge*170*smooth(.37,.65,w)
      }
    }
    g.putImageData(img,0,0)
    return canvas
  })
  return (g:CanvasRenderingContext2D,age:number,front:boolean)=>{
    if(age<.05||age>5.66)return
    const start=smooth(.11,.61,age)
    const thermal=start*(1-smooth(1.59,3.53,age))
    const cold=smooth(2.12,3.28,age)*(1-smooth(4.46,5.62,age))
    const spread=1-Math.exp(-1.17*age)
    g.save()
    g.rotate(-.521)
    if(!front){
      g.globalCompositeOperation='screen'
      // Vents widen along the initial line of impact. Violet haze stays
      // behind when the gold dust has cooled.
      for(let i=0;i<8;i++){
        const side=i%2?1:-1
        const d=(13+i*8.2)*spread
        const length=(67+spread*131)*(1+.22*Math.sin(i*5))
        const h=(39+spread*63)*(.7+.4*Math.sin(i*6.62))
        g.save()
        g.translate(d*side,(i-3)*9.2*spread)
        g.rotate(side*(.16+age*.08)+.1*Math.cos(i))
        g.globalAlpha=.54*thermal
        g.drawImage(layers[0],-length*.5,-h*.5,length,h)
        g.globalAlpha=.36*cold
        g.drawImage(layers[2],-length*.66,-h*.72,length*1.32,h*1.44)
        g.restore()
      }
    }else{
      g.globalCompositeOperation='source-over'
      for(let i=0;i<6;i++){
        const size=27+spread*(68+11*(i%3))
        g.save()
        g.translate((i%2?1:-1)*(15+10*i)*spread,Math.cos(i*6.87)*32*spread)
        g.rotate(age*(i%2?.38:-.42)+i*3.1)
        g.globalAlpha=.47*start*(1-smooth(1.26,3.35,age))
        g.drawImage(layers[1],-size*.5,-size*.5,size,size)
        g.restore()
      }
    }
    g.restore()
  }
}
