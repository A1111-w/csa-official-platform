import { crust, type Vertex, type Plate, type Pose } from './archive-fracture'
import { globe } from './archive-story'

// Only the moving crust is rendered in this transparent viewport. The
// original texture is sampled in its own plane before each rigid transform.
const vertexShader='#version 300 es\n#define COUNT '+crust.length+'\n'+`
precision highp float;
layout(location=0) in vec3 local;
layout(location=1) in vec3 softNormal;
layout(location=2) in vec2 texturePoint;
layout(location=3) in vec2 identity;
uniform mat3 rotation[COUNT];
uniform vec4 placement[COUNT];
uniform float opening[COUNT];
out vec3 point;
out vec3 lightNormal;
out vec3 mineral;
out vec2 uv;
out float change;
flat out float isCap;
void main(){
  int i=int(identity.x);
  float f=opening[i];
  vec3 pos=local;
  pos.z*=smoothstep(0.,.34,f);
  point=placement[i].xyz+rotation[i]*pos*placement[i].w;
  lightNormal=rotation[i]*softNormal;
  uv=texturePoint;
  mineral=local+float(i)*5.371;
  change=f;
  isCap=identity.y;
  gl_Position=vec4(point.x/163.,-point.y/167.,-point.z/245.,1.);
}`

const fragmentShader=`#version 300 es
precision highp float;
in vec3 point;
in vec3 lightNormal;
in vec3 mineral;
in vec2 uv;
in float change;
flat in float isCap;
uniform sampler2D sky;
uniform sampler2D relief;
uniform vec2 temperature;
out vec4 ink;
void main(){
  // Facets supply the fractured planes. Interpolated normals round off the
  // ridges, and a local noise field gives the fresh rock a rough edge.
  vec3 face=normalize(cross(dFdy(point),dFdx(point)));
  if(face.z<0.)face=-face;
  vec3 smoothN=normalize(lightNormal);
  vec2 st=(mineral.xy+vec2(.42,-.53)*mineral.z);
  vec3 strata=texture(relief,st*.011).rgb*.51+
    texture(relief,st*.039).rgb*.32+texture(relief,st*.11).rgb*.17;
  vec3 n=normalize(mix(face,smoothN,.38)+.66*(strata-.5));
  vec3 sun=normalize(vec3(.56,.77,.42)*vec3(1.,-1.,1.));
  float key=clamp(dot(n,sun),0.,1.);
  vec3 toCore=normalize(vec3(4.,-2.,-5.)-point);
  float bounce=clamp(dot(n,toCore)+.1,0.,1.);
  float border=pow(1.-clamp(n.z,0.,1.),2.15);
  float stone=clamp(.29+strata.r*.71-.23*strata.g,.1,.95);
  vec3 base=vec3(.069,.063,.098)+vec3(.48,.442,.432)*stone*(key*.91+.07);
  float ridge=smoothstep(.63,.81,strata.b);
  vec3 facing=vec3(.32,.44,.59)*(border*.52+ridge*.3)*(.3+key);
  float vein=1.-smoothstep(.013,.071,abs(strata.g-.51));
  float heat=temperature.x;
  float flow=temperature.y;
  float energy=clamp(1.28-length(point)*.004,0.,1.);
  vec3 inferno=mix(vec3(.97,.383,.079),vec3(1.,.7,.28),bounce*border);
  vec3 light=inferno*heat*(.043+.65*bounce+.64*border*bounce+.075*vein)*energy;
  light+=vec3(.32,.61,1.)*flow*(.14+.53*border+.55*bounce)*energy;
  vec3 fracture=base+facing+light;
  vec3 crust=texture(sky,uv).rgb;
  vec3 rgb=mix(crust,fracture,(isCap>.5)?smoothstep(.0,.94,change):1.);
  ink=vec4(rgb,1.);
}`

function geometry(){
  const values:number[]=[]
  for(const p of crust){
    const random=(i:number)=>.5+.5*Math.sin(i*52.352+p.index*17.98)
    const middle=p.outer.map((v,i)=>{
      const amount=.48+.19*random(i)
      return {x:v.x*amount,y:v.y*amount,z:p.radius*(.16+.21*random(i+22))}
    })
    const edge=p.outer.map((v,i)=>({...v,z:(random(i+43)-.5)*p.radius*.32}))
    const top={x:0,y:0,z:p.radius*.405}
    const base={x:-.13*p.radius,y:.066*p.radius,z:-p.depth*1.41}
    function triangle(a:Vertex,b:Vertex,c:Vertex,skin=false){
      for(const v of [a,b,c]){
        values.push(v.x,v.y,v.z,v.x,v.y,v.z+p.depth*.39,
          (.5+(p.centre.x+v.x)/(2*globe.r))*.5,.5+(p.centre.y+v.y)/(2*globe.r),
          p.index,+skin)
      }
    }
    for(let i=0;i<edge.length;i++){
      const j=(i+1)%edge.length,a=edge[i],b=edge[j]
      triangle(middle[i],a,b,true)
      triangle(middle[i],b,middle[j],true)
      triangle(top,middle[i],middle[j],true)
      triangle(a,p.inner[i],b)
      triangle(b,p.inner[i],p.inner[j])
      triangle(p.inner[j],p.inner[i],base)
    }
  }
  return new Float32Array(values)
}

type Piece={p:Plate,m:Pose}
export function createRockMesh(surface:HTMLCanvasElement){
  const canvas=document.createElement('canvas')
  canvas.width=326;canvas.height=334
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})
  if(!gl)return
  const lost=()=>{disabled=true}
  let disabled=false
  const program=gl.createProgram(),buffer=gl.createBuffer(),image=gl.createTexture(),noise=gl.createTexture()
  function dispose(){
    disabled=true
    canvas.removeEventListener('webglcontextlost',lost)
    gl!.deleteProgram(program);gl!.deleteBuffer(buffer)
    gl!.deleteTexture(image);gl!.deleteTexture(noise)
    if(!gl!.isContextLost())gl!.getExtension('WEBGL_lose_context')?.loseContext()
  }
  if(!image||!noise||!buffer||!program){dispose();return}
  canvas.addEventListener('webglcontextlost',lost)
  try{
    for(const [kind,src] of [[gl.VERTEX_SHADER,vertexShader],[gl.FRAGMENT_SHADER,fragmentShader]] as const){
      const shader=gl.createShader(kind)
      if(!shader)throw Error('Shader allocation')
      gl.shaderSource(shader,src);gl.compileShader(shader)
      gl.attachShader(program,shader);gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Unusable fragment program')
    gl.useProgram(program)
    const triangles=geometry()
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,triangles,gl.STATIC_DRAW)
    for(const [location,count,offset] of [[0,3,0],[1,3,12],[2,2,24],[3,2,32]]){
      gl.enableVertexAttribArray(location)
      gl.vertexAttribPointer(location,count,gl.FLOAT,false,40,offset)
    }
    const uniform=(name:string)=>gl.getUniformLocation(program,name)
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,image)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,surface)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.uniform1i(uniform('sky'),0)
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,noise)
    const field=new Uint8Array(64*64*4)
    let state=2239
    for(let i=0;i<field.length;i++){
      state=(Math.imul(state,1664525)+1013904223)>>>0
      field[i]=state>>>24
    }
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,64,64,0,gl.RGBA,gl.UNSIGNED_BYTE,field)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.uniform1i(uniform('relief'),1)
    const rotation=uniform('rotation[0]'),placement=uniform('placement[0]'),opening=uniform('opening[0]')
    const temperature=uniform('temperature')
    const turns=new Float32Array(crust.length*9),spots=new Float32Array(crust.length*4),amounts=new Float32Array(crust.length)
    gl.enable(gl.DEPTH_TEST)
    const gpu=gl
    function draw(ctx:CanvasRenderingContext2D,pieces:Piece[],heat:number,cold:number){
      if(disabled||gpu.isContextLost())return false
      const factor=Math.min(2,Math.max(1,ctx.getTransform().a))
      if(canvas.width!==Math.round(326*factor)){
        canvas.width=Math.round(326*factor);canvas.height=Math.round(334*factor)
      }
      gpu.viewport(0,0,canvas.width,canvas.height)
      for(const {p:{index:i},m} of pieces){
        turns.set([m.m00,m.m10,m.m20,m.m01,m.m11,m.m21,m.m02,m.m12,m.m22],i*9)
        spots.set([m.x,m.y,m.z,m.size],i*4)
        amounts[i]=m.fracture
      }
      gpu.uniformMatrix3fv(rotation,false,turns);gpu.uniform4fv(placement,spots)
      gpu.uniform1fv(opening,amounts);gpu.uniform2f(temperature,heat,cold)
      gpu.clear(gpu.COLOR_BUFFER_BIT|gpu.DEPTH_BUFFER_BIT)
      gpu.drawArrays(gpu.TRIANGLES,0,triangles.length/10)
      ctx.drawImage(canvas,-163,-167,326,334)
      return true
    }
    return {draw,dispose}
  }catch{dispose();return}
}
