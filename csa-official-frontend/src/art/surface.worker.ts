import { renderGradientMesh } from './gradient'

self.onmessage = async ({ data: { id, model } }) => {
  try {
    const colors = await renderGradientMesh(model)
    self.postMessage({ id, colors }, { transfer: [colors.buffer] })
  } catch {
    self.postMessage({ id, error: true })
  }
}
