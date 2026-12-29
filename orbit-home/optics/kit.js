import * as T from '../vendor/three-r188.js'

export const tau=Math.PI*2
export const V=(x,y,z)=>new T.Vector3(x,y,z)
export const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
export function rng(seed){
  return (a=0,b=1)=>{
    seed=(1664525*seed+1013904223)>>>0
    return a+seed/4294967296*(b-a)
  }
}
export function group(parent,name,x=0,y=0,z=0){
  const node=new T.Group()
  node.name=name
  node.position.set(x,y,z)
  parent.add(node)
  return node
}
export function metal(roughness=.72,metalness=.14) {
  return new T.MeshStandardMaterial({vertexColors:true,roughness,metalness})
}
export function luminous(){
  return new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
}
const q=new T.Quaternion(),euler=new T.Euler(),transform=new T.Matrix4()
const P=V(0,0,0),N=P.clone(),S=P.clone(),U=V(0,1,0)
const colour=new T.Color()
const shared=new Map()
function shape(key,build){
  if(!shared.has(key)) shared.set(key,build())
  return shared.get(key)
}

// Bake the local coordinates of small fixtures together. One mesh per
// rigid assembly instead of hundreds of draw calls for bolts, fins and rails.
export function batch(){
  const pos=[],normal=[],colors=[],index=[]
  function add(geometry,x,y,z,w,h,d,tint,rot) {
    const {position:a,normal:b}=geometry.attributes,offset=pos.length/3
    if(rot?.isQuaternion) q.copy(rot)
    else q.setFromEuler(euler.set(...(rot||[0,0,0])))
    transform.compose(P.set(x,y,z),q,S.set(w,h,d))
    colour.set(tint)
    for(let i=0;i<a.count;i++){
      P.fromBufferAttribute(a,i).applyMatrix4(transform)
      N.fromBufferAttribute(b,i).divide(S).normalize().applyQuaternion(q)
      pos.push(P.x,P.y,P.z)
      normal.push(N.x,N.y,N.z)
      colors.push(colour.r,colour.g,colour.b)
    }
    const src=geometry.index?.array
    if(src)for(const j of src)index.push(j+offset)
    else for(let j=0;j<a.count;j++)index.push(j+offset)
  }
  function face(a,b,c,tint) {
    const n=V(0,0,0).subVectors(b,a).cross(V(0,0,0).subVectors(c,a)).normalize()
    colour.set(tint)
    for(const v of [a,b,c]){
      index.push(pos.length/3)
      pos.push(v.x,v.y,v.z)
      normal.push(n.x,n.y,n.z)
      colors.push(colour.r,colour.g,colour.b)
    }
  }
  function box(x,y,z,w,h,d,tint,rot){
    add(shape('box',()=>new T.BoxGeometry()),x,y,z,w,h,d,tint,rot)
  }
  function beveled(x,y,z,w,h,d,bevel,tint,rot){
    if(h<.061&&bevel<.020){
      // Pressed relief: a thin highlight at the top of the floor tiles.
      box(x,y-bevel*.5,z,w,h-bevel,d,new T.Color(tint).multiplyScalar(.55),rot)
      box(x,y+(h-bevel)*.5,z,w-bevel,bevel,d-bevel,tint,rot)
      return
    }
    const geometry=new T.RoundedBoxGeometry(w,h,d,1,bevel)
    add(geometry,x,y,z,1,1,1,tint,rot)
    geometry.dispose()
  }
  function cylinder(x,y,z,r,h,tint,n=16,rot){
    add(shape('c'+n,()=>new T.CylinderGeometry(1,1,1,n)),x,y,z,r,h,r,tint,rot)
  }
  function cone(x,y,z,r1,r2,h,tint,n=16,rot){
    const geom=new T.CylinderGeometry(r1,r2,h,n)
    add(geom,x,y,z,1,1,1,tint,rot)
    geom.dispose()
  }
  function sphere(x,y,z,r,tint,n=12){
    add(shape('s'+n,()=>new T.SphereGeometry(1,n,Math.max(5,n>>1))),x,y,z,r,r,r,tint)
  }
  function ring(x,y,z,r,rim,tint,rot=[Math.PI/2,0,0],n=48){
    const geom=new T.TorusGeometry(r,rim,rim<.02?4:6,Math.min(n,Math.max(16,Math.ceil(64*r))))
    add(geom,x,y,z,1,1,1,tint,rot)
    geom.dispose()
  }
  function rod(start,end,r,tint,n=8){
    const a=V(...start),b=V(...end),u=b.sub(a),h=u.length()
    if(!h)return
    const mid=a.addScaledVector(u,.5)
    // Struts terminate at joints. Share an open tube without hidden end
    // caps, which made the tower and every panel seam unnecessarily heavy.
    const sides=r<.017?Math.min(4,n):n
    const tube=shape('rod'+sides,()=>new T.CylinderGeometry(1,1,1,sides,1,true))
    add(tube,mid.x,mid.y,mid.z,r,h,r,tint,q.setFromUnitVectors(U,u.normalize()))
  }
  function pipe(points,r,tint,n=8){
    const geom=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),points.length*3,r,n,false)
    add(geom,0,0,0,1,1,1,tint)
    geom.dispose()
  }
  function mount(parent,material,name,cast=true){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geometry.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geometry.setIndex(index)
    geometry.computeBoundingSphere()
    const obj=new T.Mesh(geometry,material)
    obj.name=name
    obj.castShadow=cast;obj.receiveShadow=cast
    parent.add(obj)
    return obj
  }
  return {add,face,box,beveled,cylinder,cone,sphere,ring,rod,pipe,mount}
}
export function disposeBranch(scene) {
  const resources=new Set()
  scene.traverse(node=>{
    if(node.geometry)resources.add(node.geometry)
    if(node.shadow)node.shadow.dispose()
    for(const m of node.material ? [].concat(node.material) : []) {
      resources.add(m)
      if(m.map)resources.add(m.map)
    }
  })
  for(const resource of resources)resource.dispose()
  scene.clear()
}

export function glowTexture(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=96
  const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48)
  for (const [u,a] of [[0,.96],[.14,.61],[.34,.24],[.6,.075],[1,0]])g.addColorStop(u,'rgba(255,255,255,'+a+')')
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96)
  return new T.CanvasTexture(canvas)
}
export function aura(parent,map,colour,x,y,z,scale,opacity){
  const mat=new T.SpriteMaterial({map,color:colour,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity})
  const halo=new T.Sprite(mat)
  halo.position.set(x,y,z)
  halo.scale.set(scale,scale,1)
  halo.userData.ignoreHit=true
  parent.add(halo)
  return halo
}
