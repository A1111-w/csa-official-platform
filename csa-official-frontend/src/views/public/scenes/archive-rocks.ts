import { crust, platePose, project, type Plate, type Vertex, type Pose } from './archive-fracture'
import { createRockMesh } from './archive-mesh'
import { globe, smooth, story } from './archive-story'

type Context=CanvasRenderingContext2D
const {r}=globe
const tau=Math.PI*2
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
const rgba=(r:number,g:number,b:number,a=1)=>'rgba('+r+','+g+','+b+','+clamp(a)+')'
function stamp(w:number,h:number) {
  const canvas=document.createElement('canvas')
  canvas.width=w; canvas.height=h
  return {canvas,g:canvas.getContext('2d')!}
}

// The surface coordinates remain locked to the same piece during the whole
// flight. Two small precomputed caps retain the clouds and charred stone.
function bake(p:Plate,surface:HTMLCanvasElement) {
  const path=new Path2D()
  for (const v of p.outer)path.lineTo(v.x,v.y)
  path.closePath()
  const pad=Math.ceil(Math.max(...p.outer.map(v=>Math.max(Math.abs(v.x),Math.abs(v.y)))))+1
  const half=pad*3
  const clean=stamp(half*2,half*2),stone=stamp(half*2,half*2)
  for(const layer of [clean,stone]){
    layer.g.scale(3,3)
    layer.g.translate(pad,pad)
    layer.g.clip(path)
    layer.g.drawImage(surface,0,0,144,144,-p.centre.x-r,-p.centre.y-r,r*2,r*2)
  }
  const g=stone.g
  const img=g.getImageData(0,0,half*2,half*2)
  const a=img.data
  // Ridged strata exposed by the fracture, with a brighter edge above.
  for(let y=0;y<half*2;y++)for(let x=0;x<half*2;x++){
    const i=4*(y*half*2+x)
    if(a[i+3]===0)continue
    const u=x+5.3*p.index,v=y-3.7*p.index
    const grain=Math.sin(u*.5+v*.63)+.61*Math.sin(v*2.31-u*1.25)+.44*Math.sin(v*1.15+u*3.43)
    const ridge=Math.sin(u*.41+v*.33+2.8*Math.cos(.13*v)*Math.sin(.12*u))
    const relief=clamp(.41+.0043*(a[i]-72)+.001*(a[i+2]-142)+.076*grain+.12*ridge+.12*(x-y)/half)
    const value=relief*relief*1.5+.028
    a[i]=23+value*88;a[i+1]=19+value*86;a[i+2]=27+value*106
    if(a[i+3]>32)a[i+3]=255
  }
  g.putImageData(img,0,0)
  const bevel=g.createLinearGradient(0,-p.radius*.82,0,p.radius*.94)
  bevel.addColorStop(0,'#ffe9cfac')
  bevel.addColorStop(.49,'#a9887e52')
  bevel.addColorStop(1,'#321810b8')
  g.strokeStyle=bevel;g.lineWidth=1.34;g.lineJoin='round';g.stroke(path)
  g.strokeStyle='#e7bb9b6b';g.lineWidth=.42;g.stroke(path)
  return {clean:clean.canvas,stone:stone.canvas,pad,path}
}

function facet(g:Context,a:Vertex,b:Vertex,c:Vertex,m:Pose,heat:number,cold:number,grain:number) {
  const ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z
  const vx=c.x-a.x,vy=c.y-a.y,vz=c.z-a.z
  const z=ux*vy-uy*vx
  if(z<.045)return
  const x=uy*vz-uz*vy,y=uz*vx-ux*vz
  const n=1/Math.hypot(x,y,z)
  const sky=clamp((.47*x-.83*y+.34*z)*n)
  const direct=clamp(-(x*m.x+y*m.y+z*m.z)*n/(Math.hypot(m.x,m.y,m.z)||1))
  const ambient=grain*(.12+sky*.72)
  const fire=heat*(.14+direct*.93)*grain
  const light=cold*(.16+direct*.84)*grain
  g.fillStyle=rgba(21+ambient*96+fire*217+light*58,14+ambient*91+fire*91+light*109,21+ambient*114+fire*13+light*193)
  g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.lineTo(c.x,c.y);g.closePath()
  g.fill()
}

function slab(g:Context,p:Plate,m:Pose,cap:ReturnType<typeof bake>,heat:number,cold:number) {
  const amount=m.fracture
  const rim=p.outer.map(v=>project(v,m))
  const root=p.inner.map(v=>project(v,m))
  const base=project({x:-.19*p.radius,y:.07*p.radius,z:-p.depth*1.46},m)
  if(amount>.008){
    // Cull the back faces. Each broken edge has its own two sloping faces,
    // and the underside closes on the much darker tip of the fragment.
    for(let i=0;i<rim.length;i++){
      const j=(i+1)%rim.length
      const grain=.54+.47*Math.abs(Math.cos((i+1)*(p.index+1)*7.348))
      facet(g,rim[i],root[i],rim[j],m,heat,cold,grain)
      facet(g,rim[j],root[i],root[j],m,heat,cold,grain*.79)
      if(m.m22<.9)facet(g,root[j],root[i],base,m,heat,cold,grain*.65)
    }
  }
  if(m.m22<=.001)return
  g.save()
  g.transform(m.m00*m.size,m.m10*m.size,m.m01*m.size,m.m11*m.size,m.x,m.y)
  const {clean,stone,pad,path}=cap
  const alpha=g.globalAlpha
  if(amount<1)g.drawImage(clean,-pad,-pad,pad*2,pad*2)
  if(amount>.001){
    g.globalAlpha=alpha*amount
    g.drawImage(stone,-pad,-pad,pad*2,pad*2)
    const energy=heat+cold
    if(energy>.05){
      const x=-m.m00*m.x-m.m10*m.y,y=-m.m01*m.x-m.m11*m.y
      const k=p.radius/Math.max(.1,Math.hypot(x,y))
      const edge=g.createLinearGradient(x*k,y*k,-x*k,-y*k)
      edge.addColorStop(0,heat>cold?rgba(255,137,41,.88*heat):rgba(138,207,255,.86*cold))
      edge.addColorStop(.36,heat>cold?rgba(236,77,20,.22*heat):rgba(135,155,255,.2*cold))
      edge.addColorStop(1,'rgba(21,20,25,0)')
      g.fillStyle=edge;g.fill(path)
      g.strokeStyle=edge;g.lineJoin='round';g.lineWidth=.76;g.stroke(path)
    }
  }
  g.restore()
}

function faultAtlas(){
  const {canvas,g}=stamp(368,368)
  g.translate(184,184);g.scale(3,3)
  const cracks=new Path2D()
  for(const p of crust){
    for(let i=0;i<p.outer.length;i++){
      const a=p.outer[i],b=p.outer[(i+1)%p.outer.length]
      const ax=a.x+p.centre.x,ay=a.y+p.centre.y,bx=b.x+p.centre.x,by=b.y+p.centre.y
      if(Math.hypot(ax,ay)>r-.1&&Math.hypot(bx,by)>r-.1)continue
      cracks.moveTo(ax,ay);cracks.lineTo(bx,by)
    }
  }
  g.lineCap='round';g.lineJoin='round'
  for(const [width,tint] of [[7,'#ff80331f'],[4,'#fb581b42'],[2.3,'#fd71217d'],[1.17,'#ffae50ef'],[.51,'#fffbe0']] as const){
    g.strokeStyle=tint;g.lineWidth=width;g.stroke(cracks)
  }
  return canvas
}

const grains=Array.from({length:193},(_,i)=>{
  const belt=i%3!==0
  const a=i*2.39996
  const seed=.06+.88*Math.abs(Math.sin(i*2.38))
  const x0=Math.cos(a)*seed*r,y0=Math.sin(a)*seed*r*.78
  const speed=5+(i*157%104)
  const dx=Math.cos(a)*speed,dy=Math.sin(a)*speed*(belt?.29:.86)
  return {x0,y0,dx:.88*dx+.48*dy,dy:-.48*dx+.88*dy,
    radius:.12+1.68*Math.pow((i*.7189)%1,2),delay:.19+(i*.332%1)*.51,depth:Math.sin(a*1.77),angle:a}
})

export function makeRocks(surface:HTMLCanvasElement){
  // The same moving plates use a depth buffer when available. Build the
  // cheaper canvas materials only for a device that actually needs them.
  let mesh:ReturnType<typeof createRockMesh>
  try {mesh=createRockMesh(surface)} catch { /* Canvas-only browser. */ }
  let caps:ReturnType<typeof bake>[]|undefined
  const fissures=faultAtlas()
  const seal=stamp(368,368)
  seal.g.drawImage(fissures,0,0)
  seal.g.globalCompositeOperation='source-in'
  seal.g.fillStyle='#8fdfff';seal.g.fillRect(0,0,368,368)
  function prepare(g:Context,time:number){
    const age=time-story.impact
    const heat=smooth(-.04,.6,age)*(1-smooth(1.26,3.27,age))
    const cold=smooth(4.1,5.8,time)*(1-smooth(6.68,7.73,time))
    const fade=smooth(.11,.31,age)*(1-smooth(7.12,7.59,time))
    const order=fade>0?crust.map(p=>({p,m:platePose(p,time)})).sort((a,b)=>a.m.z-b.m.z):[]
    function particles(front:boolean){
      if(fade<=0)return
      const pull=smooth(5.08,7.16,time)
      g.save()
      for(const p of grains){
        if((p.depth>0)!==front)continue
        const dt=age-p.delay
        if(dt<=0)continue
        const distance=Math.log1p(dt*2.01)*.61
        const x=p.x0+p.dx*distance,y=p.y0+p.dy*distance
        const spin=p.depth*pull*tau*.64
        const d=1-pull
        const cx=(x*Math.cos(spin)-y*Math.sin(spin))*d,cy=(x*Math.sin(spin)+y*Math.cos(spin))*d
        const r=p.radius*(1+.19*p.depth)
        g.globalAlpha=smooth(0,.31,dt)*fade*(1-pull)
        const mx=r*Math.cos(p.angle+dt*3.1),my=r*Math.sin(p.angle+dt*3.1)
        g.beginPath();g.moveTo(cx-mx,cy-my);g.lineTo(cx+.66*my,cy-.66*mx)
        g.lineTo(cx+1.21*mx,cy+1.21*my);g.lineTo(cx-.86*my,cy+.86*mx);g.closePath()
        g.fillStyle=p.radius>.97?'#1d1c2b':heat>.42?'#ffb978':'#b8d2fa';g.fill()
        g.strokeStyle=heat>.4?'#feb46a':'#97bcff91'
        g.lineWidth=.32
        g.beginPath();g.moveTo(cx-mx,cy-my);g.lineTo(cx+.66*my,cy-.66*mx);g.lineTo(cx+mx,cy+my);g.stroke()
      }
      g.restore()
    }
    function draw(){
      if(!order.length)return
      g.save()
      g.globalAlpha=fade
      let rendered=false
      if(mesh){
        try{rendered=mesh.draw(g,order,heat,cold)}catch{ /* A retired device may fail to present. */ }
        if(!rendered){mesh.dispose();mesh=undefined}
      }
      if(!rendered){
        caps??=crust.map(p=>bake(p,surface))
        for(const {p,m} of order)slab(g,p,m,caps[p.index],heat,cold)
      }
      const path=rendered?'webgl2':'canvas'
      if(g.canvas.dataset.debris!==path)g.canvas.dataset.debris=path
      g.restore()
    }
    function crack(){
      if(time>6.9&&time<7.64){
        // Residual blue light seals the final fissures as the pieces seat.
        g.save()
        g.globalCompositeOperation='screen'
        g.globalAlpha=smooth(6.9,7.22,time)*(1-smooth(7.27,7.64,time))*.59
        g.drawImage(seal.canvas,-184/3,-184/3,368/3,368/3)
        g.restore()
      }
      if(age<0||age>.78)return
      g.save()
      g.beginPath();g.arc(44.8,-33.6,3+age*363,0,tau);g.clip()
      g.globalAlpha=smooth(.005,.127,age)*(1-smooth(.27,.55,age))
      g.drawImage(fissures,-184/3,-184/3,368/3,368/3)
      g.restore()
    }
    return {particles,draw,crack}
  }
  return {prepare,dispose:()=>mesh?.dispose()}
}
