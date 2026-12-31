import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import { homeSkyPaused } from '@/lib/pointer-preferences'
import { autoPlace, fitPet, panelBounds, type Bounds, type Point } from './layout'

const docks = '.desk-dock, .listening-dock, .page-dock, .page-dock[open] .action-list, .notices .notice'
const header = '.site-header, .desk-bar, .desk-compact'
const dragThreshold = 7
const controls = [
  '#main :is(input:not([type=hidden]), textarea, select, button, summary, a, [role=button], .scene-handle, .member-break canvas, .j-area, .j-article .guide-art, .j-facts)',
  '.site-footer a, .hero-observe, .story-image, .lab-photo',
  '.member-break .cartridge, .member-break .seal-art',
  '.folio :is(.slogan, .lead, .signature, .nameplate)',
  '.postcard :is(.motto, .invitation, .arrow, .interests, .j-poster)',
].join(', ')

function visibleBoxes(selector: string, view: Bounds) {
  const boxes: DOMRect[] = []
  for (const node of document.querySelectorAll(selector)) {
    // Keep the portrait text clear without ruling out the entire postcard.
    if (node.matches('a.postcard:not(:focus), [inert] *')) continue
    const box = node.getBoundingClientRect()
    if (!box.width || !box.height || box.top >= view.bottom || box.bottom <= view.top) continue
    // Closed details can still report a rectangle for their hidden controls.
    if (node.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) === false) continue
    boxes.push(box)
  }
  return boxes
}

// A block may span the entire viewport even when a line ends halfway across.
// Measure the line fragments, not every character or the enclosing card.
function visibleLines(view: Bounds, width: number) {
  const lines: DOMRect[] = []
  const range = document.createRange()
  for (const root of document.querySelectorAll('#main, .site-footer')) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const owner = node.parentElement
      if (!owner || !node.nodeValue?.trim() ||
        owner.closest('script, style, svg, textarea, option, button, summary, a:not(.postcard), [inert], .sr-only')) continue
      const rect = owner.getBoundingClientRect()
      if (rect.bottom <= view.top || rect.top >= view.bottom ||
        (rect.left > view.left + width && rect.right < view.right - width)) continue
      if (owner.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) === false) continue
      range.selectNodeContents(node)
      for (const line of range.getClientRects()) {
        if (line.width && line.height && line.top < view.bottom && line.bottom > view.top) lines.push(line)
      }
    }
  }
  return lines
}

export function useStackLayout(pet: Ref<HTMLElement | undefined>, open: Ref<boolean>) {
  const route = useRoute()
  const viewport = window.visualViewport
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const quiet = ref(document.hidden || reducedMotion.matches)
  const still = computed(() => quiet.value || homeSkyPaused.value)
  const compact = ref(false)
  const mode = ref<'full' | 'mini' | 'edge'>('full')
  const dragging = ref(false)
  const position = shallowRef<Point>()
  const panel = shallowRef(panelBounds({ left: 0, top: 0, right: 390, bottom: 700 }, false))
  let manual: Point | undefined
  let drag: { id: number; start: Point; origin: Point } | undefined
  let touch: Touch | undefined
  let suppressClick = false
  let frame = 0
  let scrollTimer = 0
  let natural: DOMRect | undefined
  let lookFrame = 0
  let resize: ResizeObserver | undefined
  let changes: MutationObserver | undefined

  function place(next: Point) {
    if (position.value?.x !== next.x || position.value.y !== next.y) position.value = next
  }
  function layout() {
    const width = document.documentElement.clientWidth || window.innerWidth
    const left = viewport?.offsetLeft ?? 0
    const top = viewport?.offsetTop ?? 0
    const view = {
      left, top,
      right: left + Math.min(width, viewport?.width || width),
      bottom: top + Math.min(window.innerHeight, viewport?.height || window.innerHeight),
    }
    const dock = document.querySelector('.desk-dock')?.getBoundingClientRect()
    if (dock?.height && dock.top > top + 130) view.bottom = Math.min(view.bottom, dock.top)
    if (open.value) {
      const player = document.querySelector('.listening-dock')?.getBoundingClientRect()
      if (player?.height && player.top > top + 320) view.bottom = Math.min(view.bottom, player.top)
      panel.value = panelBounds(view, !!manual && manual.x < left + (view.right - left) / 2)
      return
    }

    const node = pet.value
    if (!node?.offsetWidth) return
    if (mode.value === 'full' || !natural) natural = node.getBoundingClientRect()
    const { width: w, height: h } = natural
    const fixed = visibleBoxes(docks, view)
    if (manual) {
      place(fitPet(manual, w, h, view, fixed))
      return
    }

    const home = route.path === '/'
    const margin = !home && width <= 365 ? 8 : width < 700 ? 10 : 20
    const gutter = home ? Math.max(margin, (width - 1480) / 2 - w - 16) : margin
    const bar = document.querySelector(header)?.getBoundingClientRect()
    if (bar && bar.bottom > top && bar.bottom < view.bottom - h - 18) view.top = bar.bottom

    const avoid = visibleBoxes(controls, view)
    if (home && width <= 820) avoid.push(...visibleBoxes('.hero-content, .map-copy', view))
    const space = visibleLines(view, w + gutter + 8)
    const placement = autoPlace(natural, view, gutter, margin, fixed, avoid, space)
    mode.value = placement.mode
    place(placement.point)
  }

  function schedule() {
    frame ||= requestAnimationFrame(() => {
      frame = 0
      layout()
    })
  }
  function down(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0 || !pet.value || !(event.currentTarget instanceof HTMLElement)) return
    const rect = pet.value.getBoundingClientRect()
    suppressClick = false
    drag = {
      id: event.pointerId,
      start: { x: event.clientX, y: event.clientY },
      origin: {
        x: rect.left + (rect.width - (natural?.width ?? rect.width)) / 2,
        y: rect.top + (rect.height - (natural?.height ?? rect.height)) / 2,
      },
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function move(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.id) return
    const dx = event.clientX - drag.start.x
    const dy = event.clientY - drag.start.y
    if (!dragging.value && Math.hypot(dx, dy) < dragThreshold) return
    dragging.value = true
    mode.value = 'full'
    manual = { x: drag.origin.x + dx, y: drag.origin.y + dy }
    schedule()
  }
  function end(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.id) return
    suppressClick = dragging.value
    drag = undefined
    dragging.value = false
  }
  function activate(event: MouseEvent) {
    // Keyboard activation and useDeskChat's programmatic click have detail 0.
    return !suppressClick || event.detail === 0
  }
  function touchStart(event: TouchEvent) {
    touch = event.touches.length === 1 ? event.touches[0] : undefined
  }
  function touchEnd(event: TouchEvent) {
    // A browser can swallow the first native click after a swipe. Handle one
    // stationary finger here and prevent the duplicate compatibility click.
    const start = touch
    touch = undefined
    const last = event.changedTouches[0]
    if (!start || !last || event.touches.length || event.type === 'touchcancel') return
    if (Math.hypot(last.clientX - start.clientX, last.clientY - start.clientY) >= dragThreshold) return
    const button = event.target instanceof Element ? event.target.closest('button') : null
    if (button && (!suppressClick || button.classList.contains('stack-fold'))) button.click()
  }
  function reset() {
    manual = undefined
    schedule()
  }
  function nudge(event: KeyboardEvent) {
    if (!position.value || !event.altKey) return
    const { x, y } = position.value
    switch (event.key) {
      case 'Home': reset(); break
      case 'ArrowLeft': manual = { x: x - 32, y }; break
      case 'ArrowRight': manual = { x: x + 32, y }; break
      case 'ArrowUp': manual = { x, y: y - 32 }; break
      case 'ArrowDown': manual = { x, y: y + 32 }; break
      default: return
    }
    event.preventDefault()
    if (manual) mode.value = 'full'
    schedule()
  }
  function look(event: PointerEvent) {
    if (lookFrame || open.value || compact.value || still.value || dragging.value || event.pointerType === 'touch') return
    lookFrame = requestAnimationFrame(() => {
      lookFrame = 0
      if (!pet.value || !position.value) return
      const { x, y } = position.value
      const amount = (distance: number) => Math.max(-1, Math.min(1, distance / 170)).toFixed(2)
      pet.value.style.setProperty('--look-x', amount(event.clientX - x - pet.value.offsetWidth * .5))
      pet.value.style.setProperty('--look-y', amount(event.clientY - y - pet.value.offsetHeight * .38))
    })
  }
  function motionChanged() { quiet.value = document.hidden || reducedMotion.matches }
  function onScroll() {
    // Keep the control still during a swipe. Measure text once the page settles.
    clearTimeout(scrollTimer)
    scrollTimer = window.setTimeout(schedule, 64)
  }
  function onResize() {
    mode.value = 'full'
    schedule()
  }
  function observeLayout() {
    resize?.disconnect()
    document.querySelectorAll(['#main', '.hero-content', '.hero-observe', '.site-footer', header, docks].join(', '))
      .forEach(node => resize?.observe(node))
    schedule()
  }

  watch([() => route.path, compact], () => { mode.value = 'full' })
  watch(() => route.path, observeLayout, { flush: 'post' })
  watch([open, compact], layout, { flush: 'post' })
  onMounted(() => {
    if (typeof ResizeObserver !== 'undefined') resize = new ResizeObserver(schedule)
    // Some controls are teleported to the body after a route finishes loading.
    changes = new MutationObserver(records => {
      if (records.some(record => (record.target instanceof Element && record.target.matches('#main, .notices')) ||
        [...record.addedNodes, ...record.removedNodes].some(node => node instanceof Element && node.matches(docks)))) {
        observeLayout()
      }
    })
    changes.observe(document.body, { childList: true })
    const app = document.getElementById('app')
    if (app) changes.observe(app, { childList: true, subtree: true })
    observeLayout()
    layout()
    document.addEventListener('focusin', schedule)
    document.addEventListener('toggle', schedule, true)
    document.addEventListener('click', schedule, true)
    reducedMotion.addEventListener('change', motionChanged)
    document.addEventListener('visibilitychange', motionChanged)
    window.addEventListener('resize', onResize)
    window.addEventListener('scroll', onScroll, { passive: true })
    viewport?.addEventListener('resize', schedule)
    viewport?.addEventListener('scroll', onScroll)
    window.addEventListener('pointermove', look, { passive: true })
  })
  onBeforeUnmount(() => {
    resize?.disconnect()
    changes?.disconnect()
    cancelAnimationFrame(frame)
    clearTimeout(scrollTimer)
    cancelAnimationFrame(lookFrame)
    document.removeEventListener('focusin', schedule)
    document.removeEventListener('toggle', schedule, true)
    document.removeEventListener('click', schedule, true)
    reducedMotion.removeEventListener('change', motionChanged)
    document.removeEventListener('visibilitychange', motionChanged)
    window.removeEventListener('resize', onResize)
    window.removeEventListener('scroll', onScroll)
    viewport?.removeEventListener('resize', schedule)
    viewport?.removeEventListener('scroll', onScroll)
    window.removeEventListener('pointermove', look)
  })

  return { position, panel, compact, mode, dragging, still, down, move, end, touchStart, touchEnd, activate, nudge, reset }
}
