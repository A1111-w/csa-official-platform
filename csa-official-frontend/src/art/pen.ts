/** A small set of drawing primitives. All coordinates are in the scene's own frame. */
export type Ink = string | CanvasGradient
export type Point = readonly [number, number]
type Colors = readonly (string | readonly [number,string])[]
export const tau = Math.PI * 2

function ramp(g:CanvasGradient, colors:Colors) {
  colors.forEach((stop,i)=>typeof stop==='string'
    ? g.addColorStop(i/(colors.length-1),stop) : g.addColorStop(stop[0],stop[1]))
  return g
}

export class Pen {
  private seed: number
  readonly g: CanvasRenderingContext2D
  constructor(ctx: CanvasRenderingContext2D, seed=731) {
    this.g=ctx
    this.seed=seed
    ctx.lineJoin='round'
    ctx.lineCap='round'
  }
  random(lo=0,hi=1) {
    this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0
    return lo+(hi-lo)*this.seed/4294967296
  }
  pick<T>(palette:readonly T[]):T {
    return palette[Math.floor(this.random(0,palette.length))]
  }
  linear(x:number,y:number,a:number,b:number,...colors:Colors) {
    return ramp(this.g.createLinearGradient(x,y,a,b),colors)
  }
  sky(y:number,h:number,...colors:Colors) {return this.linear(0,y,0,y+h,...colors)}
  radial(x:number,y:number,r:number,...colors:Colors) {
    return ramp(this.g.createRadialGradient(x,y,0,x,y,r),colors)
  }
  private finish(path:Path2D,fill?:Ink,stroke?:Ink,width=1) {
    if(fill){this.g.fillStyle=fill;this.g.fill(path)}
    if(stroke){this.g.strokeStyle=stroke;this.g.lineWidth=width;this.g.stroke(path)}
  }
  path(d:string,fill?:Ink,stroke?:Ink,width=1) {
    this.finish(new Path2D(d),fill,stroke,width)
  }
  line(d:string,stroke:Ink,width=1) {this.path(d,undefined,stroke,width)}
  rect(x:number,y:number,w:number,h:number,fill:Ink,r=0,stroke?:Ink,width=1) {
    const path=new Path2D()
    if(r)path.roundRect(x,y,w,h,r)
    else path.rect(x,y,w,h)
    this.finish(path,fill,stroke,width)
  }
  oval(x:number,y:number,rx:number,ry:number,fill?:Ink,stroke?:Ink,width=1,angle=0) {
    const path=new Path2D()
    path.ellipse(x,y,rx,ry,angle,0,tau)
    this.finish(path,fill,stroke,width)
  }
  dot(x:number,y:number,r:number,fill?:Ink,stroke?:Ink,width=1) {
    this.oval(x,y,r,r,fill,stroke,width)
  }
  halo(x:number,y:number,r:number,ink:string,aspect=1) {
    this.g.save()
    this.g.translate(x,y)
    this.g.scale(1,aspect)
    this.dot(0,0,r,this.radial(0,0,r,ink,[.45,ink.slice(0,7)+'24'],ink.slice(0,7)+'00'))
    this.g.restore()
  }
  at(x:number,y:number,scale:number,fn:()=>void,angle=0,sy=scale) {
    this.g.save()
    this.g.translate(x,y);this.g.rotate(angle);this.g.scale(scale,sy)
    fn()
    this.g.restore()
  }
  clip(d:string,fn:()=>void) {
    this.g.save();this.g.clip(new Path2D(d));fn();this.g.restore()
  }
  star(x:number,y:number,r:number,fill:Ink) {
    this.at(x,y,r,()=>this.path('M0-1Q.1-.08.83 0Q.1.08 0 1Q-.1.08-.83 0Q-.1-.08 0-1Z',fill))
  }
  stars(n:number, top=0,bottom=300,width=720) {
    for(let i=0;i<n;i++){
      const x=this.random(0,width), y=this.random(top,bottom)
      if(i%37===3){this.halo(x,y,7,'#bdf2ff66');this.star(x,y,this.random(1,3.5),'#ffedd0')}
      else this.dot(x,y,this.random(.22,.85),this.pick(['#fffcd8ad','#ffffff60','#98d6efae','#ffffffed']))
    }
  }
  text(s:string,x:number,y:number,size:number,ink:Ink,align:CanvasTextAlign='center',family='system-ui,sans-serif',weight=600) {
    this.g.font=weight+' '+size+'px '+family;this.g.fillStyle=ink;this.g.textAlign=align
    this.g.fillText(s,x,y)
  }
  /** A deterministic ridgeline, with less detail at the horizon. */
  ridge(points:Point[],color:Ink,rough=3,floor=380) {
    const vertices:Point[]=[]
    const split=(a:Point,b:Point,jitter:number)=>{
      if(b[0]-a[0]<4){vertices.push(b);return}
      const mid:Point=[(a[0]+b[0])/2,(a[1]+b[1])/2+this.random(-jitter,jitter)]
      split(a,mid,jitter*.6);split(mid,b,jitter*.6)
    }
    vertices.push(points[0])
    for(let i=1;i<points.length;i++)split(points[i-1],points[i],rough)
    const d='M'+vertices.map(v=>v.join(' ')).join('L')
    this.path(d+'V'+floor+'H'+points[0][0]+'Z',color)
    return d
  }
  /** Shared display space for standalone canvases and layered scenes. */
  paint(w:number,h:number,fn:()=>void,align=.5,vertical=.5) {
    const ctx=this.g, {width,height}=ctx.canvas
    const zoom=Math.max(width/w,height/h)
    ctx.save()
    ctx.translate((width-zoom*w)*align,(height-zoom*h)*vertical)
    ctx.scale(zoom,zoom)
    fn()
    ctx.restore()
  }
}

let paper: HTMLCanvasElement|undefined
/** Draw a subtle procedural paper grain at a constant device scale. */
export function grain(ctx:CanvasRenderingContext2D,alpha=.042) {
  if (!paper) {
    paper=document.createElement('canvas')
    paper.width=paper.height=128
    const noise=paper.getContext('2d')!
    const pixels=noise.createImageData(128,128)
    let sample=419
    for(let i=0;i<pixels.data.length;i+=4) {
      sample=(Math.imul(sample,1664525)+1013904223)>>>0
      pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=sample>>>24
      pixels.data[i+3]=255
    }
    noise.putImageData(pixels,0,0)
  }
  const pattern=ctx.createPattern(paper,'repeat')
  if (!pattern)return
  ctx.save();ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=alpha;ctx.fillStyle=pattern
  ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);ctx.restore()
}
