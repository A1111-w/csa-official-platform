type Point = [number, number]
type Segment = Point | [number, number, number, number, number, number]
type Stroke = { start: Point; segments: Segment[] }

// A common 264 × 80 drawing space keeps the terminals, cap height and gaps
// consistent. The open C and the two bowls of the S are continuous curves.
const strokes: Stroke[] = [
  { start: [73, 17], segments: [[61, 3, 41, 3, 27, 10], [4, 21, 4, 56, 24, 69], [39, 79, 60, 77, 73, 62]] },
  { start: [163, 16], segments: [[151, 5, 131, 3, 119, 11], [106, 20, 109, 32, 126, 37], [138, 41, 149, 42, 157, 47], [174, 58, 163, 76, 143, 75], [130, 76, 116, 71, 109, 63]] },
  { start: [192, 74], segments: [[224, 7], [227, 7], [258, 74]] },
  { start: [204, 49], segments: [[246, 49]] },
]

function along(start: Point, segment: Segment, t: number): Point {
  const u = 1 - t
  if (segment.length === 2) return [start[0] * u + segment[0] * t, start[1] * u + segment[1] * t]
  return [
    u ** 3 * start[0] + 3 * u * u * t * segment[0] + 3 * u * t * t * segment[2] + t ** 3 * segment[4],
    u ** 3 * start[1] + 3 * u * u * t * segment[1] + 3 * u * t * t * segment[3] + t ** 3 * segment[5],
  ]
}

export const markStars = strokes.flatMap(({ start, segments }, glyph) => {
  const nodes = [{ point: start, bright: glyph === 0 || glyph === 2 }]
  let from = start
  for (const [i, segment] of segments.entries()) {
    const end = along(from, segment, 1)
    if (Math.hypot(end[0] - from[0], end[1] - from[1]) > 14) {
      nodes.push({ point: along(from, segment, i % 2 ? .62 : .39), bright: false })
      nodes.push({ point: end, bright: (glyph === 0 && i === 1) || (glyph === 1 && (i === 0 || i === 3)) || (glyph === 2 && i === 0) })
    }
    from = end
  }
  return nodes
})

export function traceCsa(ctx: CanvasRenderingContext2D) {
  ctx.beginPath()
  for (const { start, segments } of strokes) {
    ctx.moveTo(...start)
    for (const segment of segments) {
      if (segment.length === 2) ctx.lineTo(...segment)
      else ctx.bezierCurveTo(...segment)
    }
  }
}
