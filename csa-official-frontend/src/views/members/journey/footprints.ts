import type { Walk } from './motion'
import type { Pen } from './world'

// Footprints have world coordinates. They stay where the foot landed even if
// the camera reverses, and leave the active list after a few strides.
export function footprints(g: Pen, f: Walk, accent: string) {
  if (f.reduced || !f.footfalls.length) return
  const material = f.trail.surface
  const lasts = material === 'snow' || material === 'sand' ? 3.5 : material === 'water' ? 1.23 : .78
  for (const {x,y,time,front,facing} of f.footfalls) {
    const age = f.t - time
    if (age >= lasts || x < f.camera - 54 || x > f.camera + f.width + 54) continue
    const p = age / lasts, offset = front ? -1 : 1
    g.save()
    g.translate(x, y + offset * 2)
    g.rotate(Math.atan(f.trail.slope(x)))
    g.scale(facing, 1)
    g.lineCap = 'round'
    if (material === 'water') {
      for (let i = 0; i < 2; i++) {
        const u = Math.max(0, p - i * .2)
        if (!u) continue
        g.globalAlpha = Math.sin(Math.PI * Math.sqrt(u)) * .65
        g.beginPath()
        g.ellipse(1, 1, 8 + u * 32, 1.5 + u * 7, 0, .06, 5.95)
        g.strokeStyle = i ? '#5786a4' : '#cdfcff'
        g.lineWidth = 1.6 - u
        g.stroke()
      }
    } else if (material === 'snow' || material === 'sand') {
      const snow = material === 'snow'
      g.globalAlpha = (1 - p * p) * .82
      g.fillStyle = snow ? '#34679178' : '#8e44258c'
      g.beginPath()
      g.ellipse(-4, 0, 6, 3.2, 0, 0, Math.PI * 2)
      g.ellipse(5, 0, 3.5, 2.9, 0, 0, Math.PI * 2)
      g.fill()
      g.strokeStyle = snow ? '#f8ffff' : '#ffdb87'
      g.lineWidth = 1.25
      g.beginPath()
      g.moveTo(-10, 1)
      g.quadraticCurveTo(-6, 5, -2, 3)
      g.moveTo(4, 3)
      g.lineTo(8, 1)
      g.stroke()
    } else if (material === 'glass' || material === 'metal') {
      g.globalAlpha = .66 * (1 - p)
      g.strokeStyle = accent
      g.lineWidth = 1.8
      g.beginPath()
      g.moveTo(1, 0)
      g.lineTo(-8, -2)
      g.lineTo(-13 - p * 9, 0)
      g.lineTo(-8, 2)
      g.closePath()
      g.stroke()
    } else {
      g.fillStyle = '#28172b59'
      g.globalAlpha = .6 * (1 - p)
      g.beginPath()
      g.ellipse(0, 0, 7, 2.5, 0, 0, Math.PI * 2)
      g.fill()
    }
    const burst = age * 2.95
    if (burst < 1) {
      const colors = { snow:'#ffffff', sand:'#ffcd84', wood:'#deaa75', stone:'#c2c6d2',
        metal:accent, glass:'#c4faff', water:'#b2f1ff', paper:'#fff4c6', grass:'#b6eb73' }
      g.fillStyle = colors[material]
      g.globalAlpha = (1 - burst) * .82
      for (let i = 0; i < 4; i++) {
        const dx = -(4 + (i * 9 + offset * 3) * burst)
        const dy = -(i % 3 * 5 + 5) * 4 * burst * (1 - burst)
        g.beginPath()
        g.ellipse(dx, dy, material === 'grass' ? 4.2 : 1.4 + (i % 2) * .85, 1.5, i + 6 * burst, 0, 2 * Math.PI)
        g.fill()
      }
    }
    g.restore()
  }
}
