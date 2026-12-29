import { inclination, polarRatio, projectSun, ringOpening, type Projection } from './sky-projection'

// This transparent pass adds light only. The full resolution 2D surfaces
// remain in the DOM throughout initialization, context loss and restoration.
const vertex = `#version 300 es
uniform vec4 bounds;
out vec2 pixel;
void main() {
  vec2 corner = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
  pixel = bounds.xy + vec2(corner.x, 1. - corner.y) * bounds.zw;
  gl_Position = vec4(2. * corner - 1., 0., 1.);
}`

const fragment = `#version 300 es
precision highp float;
in vec2 pixel;
out vec4 light;
uniform vec4 sun;     // projected centre, radius, lower edge of the panorama
uniform vec3 planet;  // projected centre and equatorial radius
uniform vec3 key;     // incident direction in planet coordinates
uniform vec4 clock;   // scene seconds, daylight, pointer age, ring azimuth
uniform vec2 contact;
uniform sampler2D cloud;
uniform sampler2D wind;

float noise(vec2 p) { return texture(wind, p / 128.).r; }
float falloff(float x) { return exp(-x * x); }

// A low frequency extinction field drifts across the original cirrus.
// The three fixed irradiance samples pick out lit edges in the panorama.
// No part of the source painting is translated or resampled every frame.
vec3 morning(float response) {
  vec2 p = (pixel - sun.xy) / sun.z;
  float radius = max(.01, length(p));
  vec2 ray = p / radius;
  float t = clock.x;
  vec2 uv = (vec2(1393., 538.) + 42. * p) / vec2(1672., 941.);
  float visible = smoothstep(-19., -15., p.x) * smoothstep(.94, 1.4, radius)
    * (1. - smoothstep(.695, .782, uv.y))
    * (1. - smoothstep(.80, .98, pixel.y / sun.w));
  if (visible < .002) return vec3(0.);
  vec2 stepY = vec2(.0011, .010);
  float edge = texture(cloud, uv).g -
    .5 * (texture(cloud, uv - stepY).g + texture(cloud, uv + stepY).g);
  float silver = smoothstep(.002, .034, edge);
  float drift = noise(vec2(.31 * p.x - .09 * t, p.y * 1.52 + 25.));
  float gates = noise(7. * ray + vec2(.041 * t, 53.))
    + .47 * noise(24. * ray - vec2(39., t * .056))
    + .19 * noise(62. * ray + t * .11);
  vec2 aim = contact - sun.xy;
  float echo = response * smoothstep(.70, .995, dot(ray, aim / max(1., length(aim))));
  float shaft = smoothstep(.60, 1.36, gates) * smoothstep(1., 2.85, radius);
  float distanceFade = 1. / (1. + .039 * radius * radius);
  float veil = .019 + (.165 + .53 * echo) * shaft + .12 * echo;
  float filaments = silver * (.10 + .29 * drift + .22 * echo);
  float corona = falloff((radius - 1.16) / .64) * (.12 + .18 * response);
  vec3 warm = mix(vec3(1., .67, .39), vec3(1., .91, .67), clock.y);
  return visible * distanceFade *
    (warm * (veil + corona) + vec3(1., .94, .84) * filaments);
}

// Reconstruct the oblate surface normal and the depth of the inclined
// ring plane, sharing the same geometry and light as the 2D renderer.
vec3 evening(float response) {
  vec2 pt = (pixel - planet.xy) / planet.z;
  const float c = ${Math.cos(inclination).toFixed(8)};
  const float s = ${Math.sin(inclination).toFixed(8)};
  vec2 p = mat2(c, s, -s, c) * pt;
  float r = length(vec2(p.x, p.y / ${polarRatio}));
  if (r > 2.44) return vec3(0.);
  float z = sqrt(max(0., 1. - r*r));
  float grazing = clamp(dot(vec3(p, z), key) + .16, 0., 1.);
  vec2 lane = vec2(p.x, p.y / ${ringOpening});
  float d = length(lane);
  float ringZ = lane.y * ${Math.sqrt(1-ringOpening**2).toFixed(8)};
  float foreground = r >= 1. || ringZ > z ? 1. : 0.;
  float bands = smoothstep(1.48, 1.59, d) * (1. - smoothstep(1.90, 1.95, d))
    + smoothstep(1.978, 2.02, d) * (1. - smoothstep(2.21, 2.262, d));
  float k = dot(vec3(p, ringZ), key);
  float shadow = k > 0. ? 1. : smoothstep(.84, 1.1, d*d - k*k);
  float ice = bands * foreground * shadow;
  float pulse = clock.w >= 0. ? response : 0.;
  float halo = exp(-abs(r - 1.) * 6.5);
  float rim = falloff((r - .99) * 32.);
  vec3 haze = vec3(.40, .67, 1.) * (.105 * halo + .19 * rim) * (.25 + grazing + .55 * pulse);
  if (r < 1.) {
    float latitude = -${Math.sqrt(1-ringOpening**2).toFixed(8)} * p.y + ${ringOpening} * z;
    vec2 flow = vec2(atan(p.x, max(z, .01)) * 2.6 - clock.x * .27, latitude * 30.);
    float clouds = noise(flow) * .69 + .31 * noise(flow * 2.7);
    float warmth = (.08 + .15 * pulse) * pow(clouds, 2.) * grazing;
    haze += vec3(1., .72, .43) * warmth;
  }
  float angle = atan(lane.y, lane.x + .00001);
  float sweep = angle - clock.x * .17;
  float glitter = pow(max(.0, cos(2. * sweep + 2.6 * d)), 12.);
  float travel = (clock.w > 1.5708 ? -1. : 1.) * (d < 1.95 ? 1.55 : 1.04);
  float age = clamp(clock.z / 1.25, 0., 1.);
  float head = clock.w + travel * (2. - age) * age;
  float wave = pulse * pow(max(0., cos(angle - head)), 22.);
  vec3 reflection = mix(vec3(1., .80, .53), vec3(.59, .83, 1.), smoothstep(1.92, 2., d));
  return haze * (1. - ice * .77) + ice * reflection * (.052 + .22 * glitter + .58 * wave);
}

void main() {
  float pulse = clock.z < 1.36 ? sin(3.14159265 * max(0., clock.z / 1.36)) : 0.;
  float day = 1. - (1. - clock.y) * (1. - clock.y);
  vec3 energy = vec3(0.);
  if (day > .005) energy += day * morning(pulse);
  if (day < .995) energy += (1. - day) * evening(pulse);
  float alpha = max(energy.r, max(energy.g, energy.b));
  light = vec4(energy, alpha);
}`

function pipeline(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()
  if (!program) return null
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const stage = gl.createShader(type)
    if (!stage) { gl.deleteProgram(program); return null }
    gl.shaderSource(stage, source)
    gl.compileShader(stage)
    gl.attachShader(program, stage)
    gl.deleteShader(stage)
  }
  gl.linkProgram(program)
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  const noise = gl.createTexture()
  const cloud = gl.createTexture()
  const dispose = () => {
    gl.deleteTexture(noise)
    gl.deleteTexture(cloud)
    gl.deleteProgram(program)
  }
  if (!noise || !cloud) { dispose(); return null }
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, noise)
  const field = new Uint8Array(128 * 128)
  let seed = 729
  for (let i = 0; i < field.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    field[i] = seed >>> 24
  }
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 128, 128, 0, gl.RED, gl.UNSIGNED_BYTE, field)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.activeTexture(gl.TEXTURE1)
  gl.bindTexture(gl.TEXTURE_2D, cloud)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([0]))

  const locate = () => {
    gl.useProgram(program)
    const find = (name: string) => gl.getUniformLocation(program, name)
    gl.uniform1i(find('wind'), 0)
    gl.uniform1i(find('cloud'), 1)
    return {
      bounds: find('bounds'), sun: find('sun'), planet: find('planet'),
      key: find('key'), clock: find('clock'), contact: find('contact'),
    }
  }
  return { program, parallel, locate, dispose }
}
type LightPass = NonNullable<ReturnType<typeof pipeline>>

type LightingFrame = {
  view: Projection
  key: number[]
  time: number
  minute: number
  framing: number
  daylight: number
}

export function createSkyLight(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', {
    alpha: true, antialias: false, depth: false, stencil: false,
    premultipliedAlpha: true, powerPreference: 'low-power',
  })
  if (!gl) return null
  const modest = navigator.hardwareConcurrency <= 4
  let pass: LightPass | null = null
  let uniforms: ReturnType<LightPass['locate']> | undefined
  let lastView: Projection | undefined
  let lastMinute = -1
  let lastTime = -1
  let previousDay: boolean | undefined
  let cloudLoaded = false
  let trigger = { x: 0, y: 0, angle: -1, time: -10 }

  function fallback() {
    if (gl && !gl.isContextLost()) pass?.dispose()
    pass = null
    uniforms = undefined
    canvas.hidden = true
    canvas.dataset.light = 'canvas2d'
  }
  function lost(event: Event) {
    event.preventDefault()
    fallback()
  }
  function restored() {
    // Do not start a second rendering loop. Rebuild on the next visible frame.
    lastView = undefined
    lastMinute = -1
    cloudLoaded = false
    canvas.dataset.light = 'pending'
  }
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('webglcontextrestored', restored)
  restored()

  function uploadSky() {
    if (!gl || cloudLoaded) return
    const surface = canvas.parentElement?.querySelector<HTMLCanvasElement>('.sunrise[data-drawn]')
    if (!surface) return
    // A small, stationary irradiance map is enough for sky light. The original
    // remains sharp and independent from the low-resolution scattering pass.
    const sample = document.createElement('canvas')
    sample.width = 512
    sample.height = 288
    const ctx = sample.getContext('2d')
    if (!ctx) return
    ctx.drawImage(surface, 0, 0, sample.width, sample.height)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sample)
    cloudLoaded = true
  }

  function draw({ view, key, time, minute, daylight, framing }: LightingFrame) {
    if (!gl || canvas.dataset.light === 'canvas2d' || !view.radius) return
    const elapsed = time - trigger.time
    const day = daylight > .0025
    const resize = lastView !== view || previousDay !== day
    // Slow ambient changes need fewer samples than a tap. The atmosphere
    // is never updated when the hero's own animation clock is stopped.
    const period = elapsed < 1.4 ? .03 : day ? (modest ? .15 : .095) : (modest ? .095 : .062)
    if (!resize && minute === lastMinute && time - lastTime < period) return
    try {
      pass ??= pipeline(gl)
      if (!pass) { fallback(); return }
      if (!uniforms) {
        if (pass.parallel && !gl.getProgramParameter(pass.program, pass.parallel.COMPLETION_STATUS_KHR)) return
        if (!gl.getProgramParameter(pass.program, gl.LINK_STATUS)) { fallback(); return }
        uniforms = pass.locate()
      }
      if (day && !cloudLoaded) uploadSky()
      if (resize || minute !== lastMinute) {
        const { width, height, x, y, radius, mobile } = view
        const sun = projectSun(view, framing)
        if (resize) {
          // Night light is local to the globe. In daylight the sun shafts
          // span the cloud deck, ending behind the clipped observatory.
          const left = day ? Math.max(0, Math.floor(sun.x - 19 * sun.radius)) : Math.max(0, Math.floor(x - radius * 2.5))
          const top = day ? 0 : Math.max(0, Math.floor(y - radius * 1.6))
          const w = (day ? width : Math.min(width, Math.ceil(x + radius * 2.5))) - left
          const h = (day ? Math.ceil(sun.crop) : Math.min(height, Math.ceil(y + radius * 1.6))) - top
          const budget = modest ? 106_000 : mobile ? 144_000 : 216_000
          const ratio = Math.min(day ? .81 : Math.min(window.devicePixelRatio || 1, 1.5), Math.sqrt(budget / (w * h)))
          canvas.width = Math.max(1, Math.floor(w * ratio))
          canvas.height = Math.max(1, Math.floor(h * ratio))
          Object.assign(canvas.style, { left: left+'px', top: top+'px', width: w+'px', height: h+'px' })
          gl.viewport(0, 0, canvas.width, canvas.height)
          gl.uniform4f(uniforms.bounds, left, top, w, h)
          gl.uniform3f(uniforms.planet, x, y, radius)
          lastView = view
          previousDay = day
        }
        gl.uniform3f(uniforms.key, key[0], key[1], key[2])
        gl.uniform4f(uniforms.sun, sun.x, sun.y, sun.radius, sun.crop)
        lastMinute = minute
      }
      gl.uniform2f(uniforms.contact, trigger.x, trigger.y)
      gl.uniform4f(uniforms.clock, time, daylight, elapsed, trigger.angle)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      lastTime = time
      if (canvas.hidden) canvas.hidden = false
      if (canvas.dataset.light !== 'webgl2') canvas.dataset.light = 'webgl2'
    } catch {
      fallback()
    }
  }

  return {
    draw,
    illuminate(x: number, y: number, time: number, angle = -1) {
      if (previousDay || angle >= 0) trigger = { x, y, time, angle }
    },
    cancelPulse() { trigger.time = -10; lastTime = -1 },
    destroy() {
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', restored)
      fallback()
      if (!gl.isContextLost()) {
        gl.useProgram(null)
        gl.getExtension('WEBGL_lose_context')?.loseContext()
      }
    },
  }
}
