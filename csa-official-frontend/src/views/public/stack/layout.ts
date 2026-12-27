export interface Point { x: number; y: number }
export type Bounds = Pick<DOMRect, 'top' | 'right' | 'bottom' | 'left'>
type Size = Pick<DOMRect, 'width' | 'height'>

export function panelBounds(view: Bounds, alignLeft: boolean) {
  const width = view.right - view.left
  const height = view.bottom - view.top
  const margin = width <= 520 || height <= 500 ? 10 : 22
  const panelWidth = Math.min(392, Math.max(1, width - 2 * margin))
  return {
    width: panelWidth,
    height: Math.min(542, Math.max(1, height - 2 * margin)),
    left: alignLeft && width > 540 ? view.left + margin : view.right - panelWidth - margin,
    bottom: view.bottom - margin,
  }
}

// Merge the vertical intervals occupied on one edge. This scans the visible
// lines once per edge, even when a long list has no space for the full cat.
function clearSpot(target: Point, size: Size, view: Bounds, obstacles: Bounds[], gap: number) {
  const top = view.top + gap
  const bottom = view.bottom - size.height - gap
  const left = view.left + gap
  const right = view.right - size.width - gap
  if (bottom < top || right < left) return
  const x = Math.max(left, Math.min(right, target.x))
  const y = Math.max(top, Math.min(bottom, target.y))

  function fitAt(side: number) {
    let cursor = top
    let best: number | undefined
    function consider(end: number) {
      if (cursor > end) return
      const candidate = Math.max(cursor, Math.min(y, end))
      if (best === undefined || Math.abs(candidate - y) < Math.abs(best - y)) best = candidate
    }
    for (const box of obstacles) {
      if (box.left >= side + size.width + gap || box.right <= side - gap) continue
      consider(Math.min(bottom, box.top - size.height - gap))
      cursor = Math.max(cursor, box.bottom + gap)
      if (cursor > bottom) break
    }
    consider(bottom)
    if (best !== undefined) return { x: side, y: best }
  }

  return fitAt(x) ?? fitAt(x > (left + right) / 2 ? left : right)
}

function sorted(boxes: Bounds[]) {
  return [...boxes].sort((a, b) => a.top - b.top)
}

export function fitPet(target: Point, width: number, height: number, view: Bounds, docks: Bounds[]): Point {
  const size = { width, height }
  return clearSpot(target, size, view, sorted(docks), 8) ?? clearSpot(target, size, view, [], 8) ??
    { x: view.left, y: view.top }
}

export function autoPlace(size: Size, view: Bounds, margin: number, bottom: number, docks: Bounds[], controls: Bounds[], text: Bounds[]) {
  const obstacles = sorted([...docks, ...controls, ...text])
  const target = { x: view.right - size.width - margin, y: view.bottom - size.height - bottom }
  const full = clearSpot(target, size, view, obstacles, 8)
  if (full) return { point: full, mode: 'full' as const }

  // On dense pages retain a tappable entry. The small circle and the edge tab
  // use the same dimensions as .stack-pet.mini and .stack-pet.edge.
  const corner = { x: view.right, y: view.bottom }
  const mini = clearSpot(corner, { width: 46, height: 46 }, view, obstacles, 4)
  if (mini) return { point: mini, mode: 'mini' as const }
  const tab = { width: 28, height: 46 }
  const point = clearSpot(corner, tab, view, obstacles, 0)
    ?? clearSpot(corner, tab, view, sorted([...docks, ...controls]), 0)
    ?? fitPet(corner, tab.width, tab.height, view, docks)
  return { point, mode: 'edge' as const }
}
