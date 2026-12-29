import * as T from '../vendor/three-r188.js'

// In software WebGL, physically-based fragment shading + repeated shadow
// passes are costly. Keep the same meshes, lights and picking coordinates,
// and evaluate the two directional lights and local spill per vertex.
// No adapter string or benchmark is stored or sent off the device.
export function economical(gl){
  try{
    const info=gl.getExtension('WEBGL_debug_renderer_info')
    return !!(info&&/SwiftShader|llvmpipe|softpipe|software rasterizer/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)))||
      navigator.deviceMemory<=2
  }catch{return false}
}

const vertexLight=`
#include <color_vertex>
vec3 n=normalize(mat3(modelMatrix)*normal);
vec3 p=(modelMatrix*vec4(position,1.0)).xyz;
vec3 warm=normalize(vec3(-5.1,8.2,4.9));
vec3 rim=normalize(vec3(4.1,3.2,-6.5));
float sun=max(0.,dot(n,warm));
float cool=max(0.,dot(n,rim));
vec3 light=mix(vec3(.103,.13,.213),vec3(.268,.293,.375),n.y*.5+.5)
  +sun*vec3(1.14,.854,.645)+cool*vec3(.198,.247,.385);
vec3 door=p-vec3(2.33,1.12,.355);
float spill=max(0.,1.-dot(door,door)*.584);
vec3 crt=p-vec3(-.21,1.08,2.63);
float green=max(0.,1.-dot(crt,crt)*.54);
light+=uLamp.x*spill*spill*vec3(1.32,.383,.052)+uLamp.y*green*green*vec3(.085,.45,.26);
float foot=max(0.,1.-abs(p.y-.035)*8.);
float edge=max(abs(p.x-.05)-1.84,abs(p.z)-2.87);
float shade=foot*clamp(.65-edge*1.8,0.,.67);
light*=1.-shade;
vec3 v=normalize(cameraPosition-p);
float spec=max(0.,dot(n,normalize(warm+v)));
spec*=spec; spec*=spec; spec*=spec; spec*=spec;
vColor.rgb=vColor.rgb*light+vec3(.067,.059,.049)*spec;
`
export function fastLighting(parent){
  const lamp={value:new T.Vector2(1,1)}
  const converted=new Map()
  parent.traverse(node=>{
    const source=node.material
    if(!source?.isMeshStandardMaterial)return
    if(!converted.has(source)){
      const finish=new T.MeshBasicMaterial({
        vertexColors:true,side:source.side,clippingPlanes:source.clippingPlanes
      })
      finish.onBeforeCompile=program=>{
        program.uniforms.uLamp=lamp
        program.vertexShader='uniform vec2 uLamp;\n'+program.vertexShader.replace('#include <color_vertex>',vertexLight)
      }
      converted.set(source,finish)
      source.dispose()
    }
    node.material=converted.get(source)
  })
  return pose=>lamp.value.set(pose.energy*(1+.95*pose.hatch),pose.energy)
}
