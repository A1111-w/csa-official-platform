import table from './surface-index.json'
import { renderGradientMesh, readGradientMesh } from './gradient'

const index = table as Record<string, (string | number)[]>
const inflight = new Map<string, Promise<HTMLCanvasElement>>()
const resident = new Map<string, HTMLCanvasElement>()
const maxPixels = 9_000_000
let pixels = 0
let worker: Worker | undefined
let mainThread = false
let sequence = 0
const jobs = new Map<number, { resolve: (a: Uint8ClampedArray<ArrayBuffer>) => void, reject: () => void }>()

function stopWorker() {
  mainThread = true
  worker?.terminate()
  worker = undefined
  for (const job of jobs.values()) job.reject()
  jobs.clear()
}
async function paint(model: unknown) {
  if (!mainThread && typeof Worker !== 'undefined') {
    try {
      if (!worker) {
        worker = new Worker(new URL('./surface.worker.ts', import.meta.url), { type:'module' })
        worker.onerror = stopWorker
        worker.onmessageerror = stopWorker
        worker.onmessage = ({ data }) => {
          const job = jobs.get(data.id)
          jobs.delete(data.id)
          if (data.error) job?.reject()
          else job?.resolve(data.colors)
        }
      }
      const id = ++sequence
      return await new Promise<Uint8ClampedArray<ArrayBuffer>>((resolve, reject) => {
        jobs.set(id, { resolve, reject })
        worker!.postMessage({ id, model })
      })
    } catch {
      stopWorker()
    }
  }
  return renderGradientMesh(model)
}

export function hasSurface(name: string) { return Object.hasOwn(index, name) }
export function dimensions(name: string): [number, number] {
  const row = index[name]
  return row ? [Number(row[1]), Number(row[2])] : [720, 360]
}

type FirstPass = (source: HTMLCanvasElement) => void

async function request(name: string, onDraft?: FirstPass) {
  const response = await fetch(import.meta.env.BASE_URL + 'material/' + index[name][0], { credentials:'omit' })
  return readGradientMesh(response, onDraft ? (colors: ImageData) => {
    const initial = document.createElement('canvas')
    initial.width = colors.width
    initial.height = colors.height
    initial.getContext('2d')?.putImageData(colors,0,0)
    onDraft(initial)
  } : undefined)
}

async function build(name: string, onDraft?: FirstPass) {
  const [w,h] = dimensions(name)
  // Autoretry visible art once. Large optional animation sequences have
  // their own poster and explicit replay path, so avoid a second transfer.
  const model = await (onDraft
    ? request(name, onDraft).catch(() => request(name, onDraft))
    : request(name))
  if (model.width !== w || model.height !== h) throw Error('Wrong surface dimensions')
  const data = await paint(model)
  const plate = document.createElement('canvas')
  plate.width=w
  plate.height=h
  const ctx = plate.getContext('2d')
  if (!ctx) throw Error('2D canvas unavailable')
  ctx.putImageData(new ImageData(data, w, h), 0, 0)
  return plate
}

export function loadSurface(name: string, onDraft?: FirstPass): Promise<HTMLCanvasElement> {
  if (!hasSurface(name)) return Promise.reject(Error('Unknown surface'))
  const existing = resident.get(name)
  if (existing) {
    resident.delete(name)
    resident.set(name, existing)
    return Promise.resolve(existing)
  }
  const running = inflight.get(name)
  if (running) return running
  const ready = build(name, onDraft).then(plate => {
    resident.set(name, plate)
    pixels += plate.width * plate.height
    while (pixels > maxPixels && resident.size > 1) {
      const [oldest, surface] = resident.entries().next().value!
      resident.delete(oldest)
      pixels -= surface.width * surface.height
    }
    return plate
  }).finally(() => inflight.delete(name))
  inflight.set(name, ready)
  return ready
}
