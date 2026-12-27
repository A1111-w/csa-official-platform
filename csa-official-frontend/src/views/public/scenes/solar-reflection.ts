// Coordinates use the 1920 × 640 mirror panorama and a pinhole camera.
const focal = 1200
const principal = { x: 960, y: 320 }
export const exposureMs = 1020
export const flybyPeriod = 6050
export const openingTime = 3980

type Vector = { x: number; y: number; z: number }
export type MirrorBank = 'near' | 'upper' | 'far'
export const banks: MirrorBank[] = ['near', 'upper', 'far']

// A normal (nx, ny, 1) describes the orientation of each bank of glass.
const normals = { near: [0, 0], upper: [-.092, -.022], far: [0, .042] } as const

function cameraPosition(x: number, y: number, z: number): Vector {
  return { x: (x - principal.x) * z / focal, y: (y - principal.y) * z / focal, z }
}
const start = cameraPosition(965, 216, 1.28)
const end = cameraPosition(2170, 426, .94)

export function meteoroidAt(time: number): Vector {
  const u = (time - 850) / 4850
  return {
    x: start.x + u * (end.x - start.x),
    y: start.y + u * (end.y - start.y),
    z: start.z + u * (end.z - start.z),
  }
}

export function reflectedPoint(time: number, bank: MirrorBank) {
  const p = meteoroidAt(time)
  const [nx, ny] = normals[bank]
  // Reflect the distant incident ray I=(x,y,-z) around N: I − 2(I·N)N/(N·N).
  const twiceDot = 2 * (p.x * nx + p.y * ny - p.z) / (nx * nx + ny * ny + 1)
  const depth = -p.z - twiceDot
  return {
    x: principal.x + focal * (p.x - twiceDot * nx) / depth,
    y: principal.y + focal * (p.y - twiceDot * ny) / depth,
    scale: 1 / depth,
  }
}

export function reflectionAt(time: number, bank: MirrorBank) {
  const head = reflectedPoint(time, bank)
  const tail = reflectedPoint(time - exposureMs, bank)
  const dx = head.x - tail.x, dy = head.y - tail.y
  return { head, tail, angle: Math.atan2(dy, dx) * 180 / Math.PI, length: Math.hypot(dx, dy) }
}
