import { onBeforeUnmount } from 'vue'
import { loadSurface } from '@/art/surfaces'

// Browsers often sample a scaled canvas from only four source pixels. At
// less than half size a one-pixel orbit or mirror edge can fall between
// consecutive samples. Prefilter the opaque panorama once at that scale.
// The shared surface stays at full resolution for other pages and zooming.
export function usePanoramaSampling() {
  let target: WeakRef<HTMLCanvasElement> | undefined
  let filtered = false
  let revision = 0

  async function fit() {
    const canvas = target?.deref()
    if (!canvas?.isConnected || !canvas.dataset.surface) return
    const box = canvas.getBoundingClientRect()
    const scale = Math.max(box.width / canvas.width, box.height / canvas.height)
    const small = scale > 0 && scale * (window.devicePixelRatio || 1) < .5
    const generation = ++revision
    if (small === filtered) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    // Always sample from the shared original, including after rapid resizes.
    const original = await loadSurface(canvas.dataset.surface).catch(() => null)
    if (!original || generation !== revision || !canvas.isConnected) return
    if (!small) {
      ctx.drawImage(original, 0, 0)
      filtered = false
      return
    }
    const level = document.createElement('canvas')
    level.width = Math.ceil(canvas.width / 2)
    level.height = Math.ceil(canvas.height / 2)
    const down = level.getContext('2d')
    if (!down) return
    down.imageSmoothingQuality = 'high'
    down.drawImage(original, 0, 0, level.width, level.height)
    ctx.drawImage(level, 0, 0, canvas.width, canvas.height)
    filtered = true
  }

  onBeforeUnmount(() => {
    revision++
    window.removeEventListener('resize', fit)
  })
  return (canvas: HTMLCanvasElement) => {
    revision++
    target = new WeakRef(canvas)
    filtered = false
    window.addEventListener('resize', fit)
    void fit()
  }
}
