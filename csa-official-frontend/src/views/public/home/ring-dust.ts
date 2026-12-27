// A face-on ice texture can rotate smoothly without ray tracing the globe every frame.
function dustTrack(inner: number, outer: number, seed: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 640
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  const scale = canvas.width / 4.72
  ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2)
  ctx.lineCap = 'round'
  const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
  const tau = Math.PI * 2

  // Broken wakes occupy adjacent lanes. Their clustered longitudes make spin
  // visible even at the ansae, where a uniform circular texture looks still.
  for (let group = 0; group < 8; group++) {
    const head = (group + random() * .6) * tau / 8
    const reach = .16 + random() * .52
    const warm = group % 3 !== 1
    for (let lane = 0; lane < 14; lane++) {
      const across = (lane + random() * .7) / 14
      const r = inner + across * (outer - inner)
      const end = head + .14 * across + random() * .055
      const start = end - reach * (.3 + random() * .7)
      ctx.lineWidth = .007 + random() * .013
      ctx.strokeStyle = warm ? 'rgba(255,235,198,.48)' : 'rgba(61,63,85,.54)'
      ctx.beginPath()
      ctx.arc(0, 0, r, start, end)
      ctx.stroke()
      for (let grain = 0; grain < 5; grain++) {
        const a = start + random() * (end - start)
        ctx.fillStyle = random() > .28 ? '#fff1d4' : '#b1d8ec'
        ctx.globalAlpha = .35 + random() * .55
        ctx.beginPath()
        ctx.arc(r * Math.cos(a), r * Math.sin(a), .004 + random() * .009, 0, tau)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }
  }
  return canvas
}

export function createRingDust() {
  const mask = document.createElement('canvas')
  const frame = document.createElement('canvas')
  const visibility = mask.getContext('2d')
  const drawing = frame.getContext('2d')
  if (!visibility || !drawing) return null
  const tracks = [
    { image: dustTrack(1.55, 1.93, 701), speed: .55 },
    { image: dustTrack(1.99, 2.25, 929), speed: .34 },
  ]

  return {
    resize(width: number, height: number) {
      mask.width = frame.width = width
      mask.height = frame.height = height
      return visibility.createImageData(width, height)
    },
    setVisibility(image: ImageData) {
      visibility.putImageData(image, 0, 0)
    },
    render(scale: number, squash: number, time: number, glint?: { angle: number; time: number }) {
      drawing.clearRect(0, 0, frame.width, frame.height)
      for (const track of tracks) {
        drawing.save()
        drawing.translate(frame.width / 2, frame.height / 2)
        drawing.scale(scale, scale * squash)
        drawing.rotate(time * track.speed)
        drawing.drawImage(track.image, -2.36, -2.36, 4.72, 4.72)
        drawing.restore()
      }
      // A touch lights a short traveling arc on both lanes. The same depth
      // mask as the dust keeps the glint out of the gap and planetary shadow.
      if (glint) {
        const progress = (time - glint.time) / 1.25
        const intensity = Math.sin(Math.PI * progress) ** .7
        drawing.save()
        drawing.translate(frame.width / 2, frame.height / 2)
        drawing.scale(scale, scale * squash)
        drawing.lineCap = 'round'
        const direction = glint.angle > Math.PI * .5 ? -1 : 1
        for (const [lane, speed] of [[1.77, 1.55], [2.11, 1.04]]) {
          const front = glint.angle + direction * speed * (1 - (1 - progress) ** 2)
          for (let i = 0; i < 9; i++) {
            const angle = front - direction * .06 * i
            drawing.strokeStyle = `rgba(255,246,214,${intensity * .56 * (1 - i / 9)})`
            drawing.lineWidth = .18 - i * .016
            drawing.beginPath()
            drawing.arc(0, 0, lane, angle - .037, angle + .037)
            drawing.stroke()
          }
        }
        drawing.restore()
      }
      // The same depth and light sample as the rings hides the far side behind
      // the planet, darkens its shadow and keeps the Cassini division clear.
      drawing.globalCompositeOperation = 'destination-in'
      drawing.drawImage(mask, 0, 0)
      drawing.globalCompositeOperation = 'source-over'
      return frame
    },
  }
}
