// A subdivision surface in the image plane. The six refinement passes
// introduce vertices at edge midpoints. Only non-affine vertices carry
// adjustments. Each colour plane is stored relative to the green component.
// Coordinates and UVs stay in source space so parts can be lit and picked
// independently of the CSS size or the current device scale.
export async function renderGradientMesh(model, draft = false) {
  const { format, width, height, levels, knots } = model
  if (!Number.isInteger(width) || !Number.isInteger(height) ||
      width < 1 || height < 1 || width * height > 6000000 || levels.length !== 7 ||
      !Number.isInteger(knots) || knots < 0 || knots > width * height ||
      !levels.every((level,i)=>level.step===(64>>i) && Number.isInteger(level.vertices) &&
        level.vertices>0 && level.vertices<=width*height && Number.isInteger(level.knots) &&
        level.knots>=0 && level.knots<=level.vertices)) throw Error('Invalid colour surface')
  const scale = draft ? 4 : 1
  const w = Math.ceil(width / scale), h = Math.ceil(height / scale)
  const result = new Uint8ClampedArray(w * h * 4)
  if (format === 'csa-gradient-mesh-1' && !draft) {
    await refine(result,w,h,1,levels,model.controls)
  } else if (format === 'csa-gradient-mesh-2') {
    await refine(result,w,h,scale,levels.slice(0,5),model.basis)
    if (!draft) await refine(result,w,h,1,levels.slice(5),model.detail)
  } else throw Error('Unknown colour surface')
  return result
}

async function refine(result,width,height,scale,levels,controls) {
  const knots = levels.reduce((total,layer)=>total+layer.knots,0)
  const bitBytes = levels.reduce((total, layer) => total + Math.ceil(layer.vertices / 8), 0)
  const count = knots * 4 + bitBytes
  const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(controls) : decodeText(controls)
  const source = new globalThis.Response(bytes).body.pipeThrough(new globalThis.DecompressionStream('gzip'))
  const packed = new Uint8Array(await new globalThis.Response(source).arrayBuffer())
  if (packed.length !== count) throw Error('Invalid surface stream length')

  let offset = 0, rIndex = bitBytes + knots, bIndex = rIndex + knots, aIndex = bIndex + knots
  for (let layer = 0; layer < levels.length; layer++) {
    const level = levels[layer], step = level.step / scale
    const initial = level.step===64
    const mask = offset
    offset += Math.ceil(level.vertices / 8)
    let vertex = 0, mark = 0
    const jump = step * 2
    for (let y = 0; y < height; y += step) {
      const mid = (y & step) !== 0
      const y0 = mid ? y - step : y
      const y1 = mid && y + step < height ? y + step : y0
      const stride = initial || mid ? step : jump
      for (let x = stride === step ? 0 : step; x < width; x += stride) {
        const x0 = x & step ? x - step : x
        const x1 = (x & step) && x + step < width ? x + step : x0
        const target = (y * width + x) * 4
        let red = 0, green = 0, blue = 0, alpha = 255
        if (!initial) {
          const a = (y0 * width + x0) * 4, b = (y1 * width + x1) * 4
          red = (result[a] + result[b] + 1) >> 1
          green = (result[a + 1] + result[b + 1] + 1) >> 1
          blue = (result[a + 2] + result[b + 2] + 1) >> 1
          alpha = (result[a + 3] + result[b + 3] + 1) >> 1
        }
        if (packed[mask + (vertex >> 3)] & (1 << (vertex & 7))) {
          const light = packed[offset + mark++]
          red += light + packed[rIndex++]
          green += light
          blue += light + packed[bIndex++]
          alpha += packed[aIndex++]
        }
        result[target] = red & 255
        result[target + 1] = green & 255
        result[target + 2] = blue & 255
        result[target + 3] = alpha & 255
        vertex++
      }
    }
    if (mark !== level.knots || vertex !== level.vertices) throw Error('Invalid surface topology')
    offset += mark
  }
  if (aIndex !== packed.length) throw Error('Incomplete colour surface')
}

function decodeText(encoded) {
  const text = globalThis.atob(encoded)
  const bytes = new Uint8Array(text.length)
  for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i)
  return bytes
}

// One HTTP response. The first completed band can be displayed while the
// high-frequency colour adjustments are still in transit.
export async function readGradientMesh(response, show) {
  if (!response.ok) throw Error('Surface unavailable')
  if (!show || !response.body) return response.json()
  const reader = response.body.getReader()
  const decoder = new globalThis.TextDecoder()
  let body = '', complete = false, started = false
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    const start = body.length
    body += decoder.decode(value, { stream:true })
    if (started) continue
    const line = body.indexOf('\n', start)
    if (line < 0) continue
    started = true
    const plan = JSON.parse(body.slice(0,line)+'}')
    const width = Math.ceil(plan.width / 4), height = Math.ceil(plan.height / 4)
    if (width*height < 15000) continue
    void renderGradientMesh(plan,true).then(colors=>{
      if (!complete) show(new globalThis.ImageData(colors,width,height))
    }).catch(()=>{ /* The full pass below will report a damaged surface. */ })
  }
  complete = true
  return JSON.parse(body+decoder.decode())
}
