import table from './surface-index.json'

// All built-in art is local, fingerprinted and selected from this allow-list.
// Keep decoded browser images as the cache. Only callers doing pixel work
// (e.g. separating a keycap or a lens) need an extra full-resolution canvas.
const index = table as Record<string, (string | number)[]>
interface Layer {
  image: HTMLImageElement
  canvas?: HTMLCanvasElement
}
const inflight = new Map<string, Promise<Layer>>()
const resident = new Map<string, Layer>()
const maxPixels = 8_000_000
let pixels = 0
export function hasSurface(name:string) { return Object.hasOwn(index, name) }
export function dimensions(name:string): [number,number] {
  if (!hasSurface(name)) return [720,360]
  const [,w,h] = index[name]
  return [Number(w),Number(h)]
}
export function surfaceUrl(name:string) {
  if (!hasSurface(name)) throw Error('Unknown surface')
  return import.meta.env.BASE_URL+'assets/plates/'+index[name][0]
}

async function decode(name:string, priority:RequestPriority):Promise<Layer> {
  const image = new Image()
  image.decoding = 'async'
  image.fetchPriority = priority
  const url = surfaceUrl(name)
  if (typeof image.decode === 'function') {
    image.src = url
    await image.decode()
  } else {
    await new Promise<void>((resolve,reject) => {
      image.onload = () => resolve()
      image.onerror = () => reject(Error('Image unavailable'))
      image.src = url
    })
  }
  const [w,h]=dimensions(name)
  if (image.naturalWidth !== w || image.naturalHeight !== h) throw Error('Unexpected surface dimensions')
  return {image}
}

function releaseOldLayers() {
  while (pixels > maxPixels && resident.size > 1) {
    const [key, layer] = resident.entries().next().value!
    const image=layer.image
    pixels -= image.naturalWidth * image.naturalHeight * (layer.canvas ? 2 : 1)
    resident.delete(key)
  }
}
function getLayer(name:string, priority:RequestPriority, retry:boolean): Promise<Layer> {
  if(!hasSurface(name))return Promise.reject(Error('Unknown surface'))
  const old=resident.get(name)
  if (old) {
    resident.delete(name)
    resident.set(name,old)
    return Promise.resolve(old)
  }
  const pending=inflight.get(name)
  if (pending) return pending
  const task=decode(name,priority).catch(reason=>{
    // A visible plate can retry once. Optional motion sequences keep their
    // own still frame and a user-controlled retry button.
    if (!retry) throw reason
    return decode(name,priority)
  }).then(layer=>{
    resident.set(name,layer)
    pixels += layer.image.naturalWidth * layer.image.naturalHeight
    releaseOldLayers()
    return layer
  }).finally(()=>inflight.delete(name))
  inflight.set(name,task)
  return task
}

// Draw straight from the browser decoder. No JSON, inflate, pixel transfers
// or reference canvas allocation for display-only backgrounds.
export async function surfaceImage(name:string, priority:RequestPriority='auto') {
  return (await getLayer(name,priority,true)).image
}

export async function loadSurface(name: string): Promise<HTMLCanvasElement> {
  const layer=await getLayer(name,'auto',false)
  if (layer.canvas) return layer.canvas
  const image=layer.image
  const canvas=document.createElement('canvas')
  canvas.width=image.naturalWidth
  canvas.height=image.naturalHeight
  const g=canvas.getContext('2d')
  if(!g)throw Error('2D canvas unavailable')
  g.drawImage(image,0,0)
  layer.canvas=canvas
  if(resident.get(name)===layer) {
    pixels += canvas.width * canvas.height
    releaseOldLayers()
  }
  return canvas
}
