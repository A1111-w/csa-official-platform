import { atCompanion, changeSky, follow } from './escort'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { configure, discover, headTo, jump, objectAt, resizeView, selectStop, sightAt, startWalk, still, switchRide, tick } from './motion'
import { HEIGHT, STOPS, WIDTH, type Realm, type World } from './world'
import { loadWorld, renderer } from './paint'
import { advanceTour, begin, type Excursion } from './excursion'
import { bodyAt } from './carriage'

// A JourneyScene is keyed by résumé and landscape, so it owns the entire clock,
// canvas, controls and reading progress. No cross-route listeners or save data.
export function useWalk(realm: Realm, frozen: () => boolean, startSky=false) {
  const canvas = ref<HTMLCanvasElement>()
  const area = ref<HTMLDivElement>()
  const pins = ref<HTMLDivElement>()
  const art = shallowRef<World>()
  const issue = ref(false)
  const ready = ref(false)
  const paused = ref(false)
  const reduced = ref(false)
  const overview = ref(false)
  const close = ref(false)
  const composing = ref(false)
  const muted = computed(() => reduced.value || paused.value || frozen())
  const alternate = ref(startSky)
  const creature = ref(false)
  const tourStep = ref(-1)
  const tourText = ref('')
  let trip: Excursion | undefined
  const selected = ref(0)
  const riding = ref(false)
  const trick = ref(false)
  const power = ref<HTMLElement>()
  const cast = ref(0)
  const visited = ref(1)
  const nearby = ref(0)
  const found = ref(0)
  const pointed = ref(-1)
  const seeking = ref(-1)
  const mapDot = ref<SVGCircleElement>()
  const routeMap = ref<SVGSVGElement>()
  const mapView = ref<SVGRectElement>()
  const showing = ref(true)
  const f = startWalk()
  if(startSky) changeSky(f,true)
  const media = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null
  let paint: ReturnType<typeof renderer> | undefined
  let observer: IntersectionObserver | undefined
  let resizer: ResizeObserver | undefined
  let visible = false
  let disposed = false
  let reading = false
  let id = 0
  let last = 0
  let pressX = 0
  let left = false
  let right = false
  let pad: { dir: number, at: number, id: number } | undefined
  let drag: { x: number, y: number, from: number, id: number, moved: boolean } | undefined
  let chartPointer: number | undefined
  let plaque: { id:number, x:number, y:number, from:number } | undefined
  let swiped=false
  let oldCamera = -1
  let oldWidth = -1
  let actorX = -1
  let pendingSize = true
  let screenWidth = 0

  function cancel() {
    cancelAnimationFrame(id)
    id = last = 0
  }
  function request() {
    if (visible && !document.hidden && !disposed && !composing.value && paint && !id) id = requestAnimationFrame(draw)
  }
  function frame() {
    if (!paint || !pins.value || !area.value) return
    paint.paint(f)
    const wrapper = area.value
    if (oldCamera !== f.camera || oldWidth !== f.width) {
      if (oldWidth !== f.width) {
        pins.value.style.width = (WIDTH / f.width) * 100 + '%'
        oldWidth = f.width
      }
      pins.value.style.transform = 'translate3d(' + (-f.camera / WIDTH) * 100 + '%,0,0)'
      oldCamera = f.camera
      // Fade an entire marker before the edge clips one of its characters.
      // Use the last measured width, never force a layout during camera travel.
      const guard = overview.value && screenWidth < 720 ? 16 : 47
      const scale = screenWidth / f.width
      for (let i = 0; i < f.trail.stops.length; i++) {
        const node = pins.value.children.item(i) as HTMLButtonElement | null
        if (!node) continue
        const x = (f.trail.stops[i] - f.camera) * scale
        const edge = Math.min(x, screenWidth - x)
        const alpha = Math.max(0, Math.min(1, (edge - guard) / 14))
        node.style.opacity = String(alpha)
        node.style.visibility = alpha === 0 ? 'hidden' : ''
        node.style.pointerEvents = alpha < .4 ? 'none' : ''
      }
      mapView.value?.setAttribute('x', String(f.camera))
      mapView.value?.setAttribute('width', String(f.width))
    }
    if (actorX !== f.x && mapDot.value) {
      mapDot.value.setAttribute('cx', String(f.x))
      mapDot.value.setAttribute('cy', String(f.ground - 302))
      routeMap.value?.setAttribute('aria-valuenow', String(Math.round(100 * f.x / WIDTH)))
      actorX = f.x
    }
    creature.value = f.guide.hover
    if (art.value?.companion) {
      const gx = String(Math.round(f.guide.x))
      const gy = String(Math.round(f.guide.y))
      if (wrapper.dataset.guideX !== gx) wrapper.dataset.guideX = gx
      if (wrapper.dataset.guideY !== gy) wrapper.dataset.guideY = gy
      const sky = String(Math.round(100*f.guide.blend))
      if (wrapper.dataset.sky !== sky) wrapper.dataset.sky = sky
    }
    const zoom = f.zoom.toFixed(2)
    if (wrapper.dataset.zoom !== zoom) wrapper.dataset.zoom = zoom
    if (wrapper.dataset.x !== String(Math.round(f.x))) wrapper.dataset.x = String(Math.round(f.x))
    if (wrapper.dataset.y !== String(Math.round(f.y))) wrapper.dataset.y = String(Math.round(f.y))
    if (wrapper.dataset.floor !== String(Math.round(f.ground))) wrapper.dataset.floor = String(Math.round(f.ground))
    riding.value = f.riding
    trick.value = f.riding && f.action < 1
    cast.value = f.casts
    if (power.value) power.value.style.transform = 'scaleX(' + f.action + ')'
    nearby.value = f.focus
    pointed.value = f.sights.findIndex(s => s.hover)
    seeking.value = f.discovery
    ready.value = true
  }
  function failed() {
    cancel()
    paint?.release()
    paint = undefined
    ready.value = false
    issue.value = true
  }
  function endTour() {
    if (!trip) return
    trip = undefined
    tourStep.value = -1
    tourText.value = ''
    f.aim = null
    f.speed = 0
  }
  function tour() {
    if (trip) { endTour(); return }
    if (!paint || !ready.value || f.reduced) return
    release()
    trip = begin(f)
    if (!trip) return
    tourStep.value = 0
    const box = area.value?.getBoundingClientRect()
    if (box && (box.top < 4 || box.bottom > window.innerHeight-5)) area.value?.scrollIntoView({behavior:'instant',block:'center'})
    visit()
    if (close.value) changeLens()
    request()
  }
  function draw(time: number) {
    id = 0
    if (!visible || disposed || document.hidden || !paint) return
    if (!pendingSize && last && !f.reduced && time - last < 15) { request(); return }
    if (pendingSize) fitCanvas()
    const dt = last ? (time - last) / 1000 : 0
    tick(f, dt, pad?.dir ?? (Number(right) - Number(left)))
    if (trip) {
      if (!advanceTour(f,trip,dt)) endTour()
      else {
        tourStep.value = trip.at
        const slot = trip.route[trip.at]
        tourText.value = trip.finale ? art.value!.duet : slot.type === 'sight' ? f.targets[slot.id].name
          : (trip.performing || f.action < 1) && f.riding ? f.ride!.trick : '第 ' + (slot.id+1) + ' 站'
        found.value = (f.sights[0].hits ? 1 : 0) | (f.sights[1].hits ? 2 : 0)
      }
    }
    if (art.value?.companion) follow(f,art.value.companion,dt)
    last = time
    try { frame() } catch { failed(); return }
    if (!f.reduced) request()
  }

  function size() {
    // ResizeObserver is also watching the workspace and floating controls.
    // Only invalidate here. Resize the buffer and redraw in one animation
    // frame, outside the browser's resize notification loop.
    pendingSize = true
    request()
  }
  function fitCanvas() {
    const el = canvas.value
    if (!el || !pins.value) return
    const w = el.clientWidth, h = el.clientHeight
    if (!w || !h) return
    screenWidth = w
    const scale = Math.min(window.devicePixelRatio || 1, 2.25, 3000 / w, 1160 / h)
    const width = Math.round(w * scale), height = Math.round(h * scale)
    if (el.width !== width) el.width = width
    if (el.height !== height) el.height = height
    resizeView(f,overview.value ? WIDTH : w / h * HEIGHT,close.value)
    oldCamera = actorX = oldWidth = -1
    pendingSize = false
  }

  async function prepare(retrying = false) {
    if (paint || reading || issue.value || disposed) return
    if (typeof CanvasRenderingContext2D === 'undefined') { failed(); return }
    reading = true
    try {
      const world = await loadWorld(realm, retrying)
      if (!visible || document.hidden || disposed || !canvas.value) return
      art.value = world
      if (world.trail) configure(f, world.trail, world.sights, world.ride)
      paint = renderer(canvas.value, realm, world)
      size()
    } catch { if (!disposed) failed() }
    finally { reading = false }
  }
  function retry() {
    issue.value = false
    void prepare(true)
  }
  function release() {
    left = right = false
    pad = drag = undefined
    plaque = undefined
    chartPointer = undefined
    f.pointer = null
    if (canvas.value) canvas.value.style.cursor = ''
  }
  function sync() {
    showing.value = visible && !document.hidden
    if (showing.value) {
      if (paint) size()
      else void prepare()
    } else { cancel(); release() }
  }
  function motionChange() { reduced.value = !!media?.matches }
  watch(muted, value => {
    f.reduced = value
    if (value) { endTour(); release(); still(f) }
    cancel()
    request()
  }, { immediate: true, flush: 'sync' })
  watch(composing, value => {
    if (value) { endTour(); cancel(); release() }
    else sync()
  }, { flush:'sync' })
  function capture(ctx: CanvasRenderingContext2D, frame: ReturnType<typeof startWalk>, visitor: boolean) {
    if (!paint || disposed) return false
    paint.capture(ctx,frame,visitor)
    return true
  }
  watch(overview, () => {
    // This is an explicit mode change, outside a ResizeObserver callback.
    // Commit the camera, backing buffer and plaque coordinates together in
    // Vue's post-render flush. A quick click (also while paused) can arrive
    // before the next animation frame and must already use the new lens.
    pendingSize = true
    if (!paint || !visible || disposed || document.hidden || composing.value) return
    fitCanvas()
    if (!pendingSize) {
      if (art.value?.companion) follow(f,art.value.companion,0)
      try { frame() } catch { failed(); return }
    }
    request()
  }, { flush: 'post' })
  onMounted(() => {
    motionChange()
    media?.addEventListener('change', motionChange)
    window.addEventListener('blur', release)
    window.addEventListener('resize', size)
    document.addEventListener('visibilitychange', sync)
    if (area.value && typeof ResizeObserver === 'function') {
      resizer = new ResizeObserver(size)
      resizer.observe(area.value)
    }
    if (area.value && typeof IntersectionObserver === 'function') {
      observer = new IntersectionObserver(entries => {
        // A deep link can scroll from hero to résumé before the observer
        // flushes. Only the newest record reflects the current viewport.
        visible = entries.at(-1)!.isIntersecting
        sync()
      })
      observer.observe(area.value)
    } else { visible = true; sync() }
  })
  onBeforeUnmount(() => {
    disposed = true
    cancel()
    release()
    observer?.disconnect()
    resizer?.disconnect()
    media?.removeEventListener('change', motionChange)
    window.removeEventListener('blur', release)
    window.removeEventListener('resize', size)
    document.removeEventListener('visibilitychange', sync)
    paint?.release()
  })

  function select(i: number) {
    endTour()
    release()
    selectStop(f, i)
    selected.value = f.station
    visited.value = f.visited
    request()
  }
  function explore(i: number) {
    endTour()
    if (!f.targets[i]) return
    release()
    discover(f, i)
    found.value |= 1 << i
    seeking.value = i
    request()
  }
  function changeWeather() {
    if (issue.value || !art.value?.companion) return
    alternate.value = !alternate.value
    changeSky(f,alternate.value)
    request()
  }
  function changeLens() {
    close.value = !close.value
    if (overview.value) overview.value = false
    else {
      resizeView(f,f.baseWidth,close.value,false)
      oldCamera = -1
      request()
    }
  }
  function openMap() {
    close.value = false
    overview.value = !overview.value
  }
  function changeMode() {
    endTour()
    release()
    switchRide(f,!f.riding)
    riding.value = f.riding
    request()
  }
  function leap() { endTour(); jump(f); request() }
  function step(dir: number) { endTour(); headTo(f, f.x + dir * 148); request() }
  function keydown(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.target !== area.value) return
    const k = e.key.toLowerCase()
    if (trip && ['escape','arrowleft','arrowright','a','d'].includes(k)) {
      endTour()
      if (k === 'escape') { e.preventDefault(); e.stopPropagation(); return }
    }
    if (!e.repeat && !left && !right) pressX = f.x
    if (k === 'arrowleft' || k === 'a') {
      if (!f.reduced) left = true
      else if (!e.repeat) step(-1)
    } else if (k === 'arrowright' || k === 'd') {
      if (!f.reduced) right = true
      else if (!e.repeat) step(1)
    } else if (k === 't') {
      if (!e.repeat) tour()
    } else if (k === 'b') {
      if (!e.repeat) changeWeather()
    } else if (k === 'c') {
      if (!e.repeat) changeLens()
    } else if (k === 'v') {
      if (!e.repeat) changeMode()
    } else if (k === 'arrowup' || k === ' ' || k === 'w' || k === 'f') {
      if (!e.repeat) leap()
    } else if (/^[1-4]$/.test(k)) select(Number(k) - 1)
    else if ((k === 'q' || k === 'r') && !e.repeat) explore(k === 'q' ? 0 : 1)
    else if (k === 'home') select(0)
    else if (k === 'end') select(3)
    else if (k === 'enter' || k === 'e') {
      if (!e.repeat) {
        const near = f.trail.stops.reduce<number>((best, x, i) => Math.abs(x - f.x) < Math.abs(f.trail.stops[best] - f.x) ? i : best, 0)
        select(near)
      }
    } else return
    e.preventDefault()
    e.stopPropagation()
    request()
  }
  function keyup(e: KeyboardEvent) {
    const k = e.key.toLowerCase()
    const dir = left && (k === 'arrowleft' || k === 'a') ? -1 :
      right && (k === 'arrowright' || k === 'd') ? 1 : 0
    if (dir < 0) left = false
    if (dir > 0) right = false
    if (dir && !left && !right && Math.abs(f.x - pressX) < 32) headTo(f, pressX + dir * 64)
  }
  function hold(e: PointerEvent, dir: number) {
    if (e.button !== 0 || !e.isPrimary) return
    endTour()
    const button = e.currentTarget as HTMLElement
    button.focus({preventScroll:true})
    button.setPointerCapture(e.pointerId)
    pad = { dir, at: f.x, id: e.pointerId }
    request()
  }
  function unhold(e: PointerEvent) {
    if (pad?.id !== e.pointerId) return
    const { dir, at } = pad
    pad = undefined
    if (e.type === 'pointerup' && Math.abs(at - f.x) < 68) {
      headTo(f, at + dir * 148)
      request()
    }
  }
  function point(e: PointerEvent) {
    const rect = canvas.value!.getBoundingClientRect()
    return { x: (e.clientX - rect.left) / rect.width * f.width + f.camera, y: (e.clientY - rect.top) / rect.height * f.height + f.cameraY }
  }
  // Plaques keep their native button taps and keyboard clicks. Once a
  // horizontal drag starts, hand the *same* pointer to the moving canvas,
  // so hiding or moving the plaque cannot interrupt the rest of the swipe.
  function plaqueDown(e:PointerEvent) {
    if(!ready.value || !e.isPrimary || e.button!==0) return
    const button=e.currentTarget as HTMLButtonElement
    button.focus({preventScroll:true})
    button.setPointerCapture(e.pointerId)
    swiped=false
    plaque={id:e.pointerId,x:e.clientX,y:e.clientY,from:f.x}
  }
  function plaqueMove(e:PointerEvent) {
    const start=plaque
    if(!start || !canvas.value || start.id!==e.pointerId) return
    const dx=Math.abs(start.x-e.clientX)
    if(dx<=10 || dx<Math.abs(start.y-e.clientY)) return
    endTour()
    swiped=true
    plaque=undefined
    canvas.value.setPointerCapture(e.pointerId)
    area.value?.focus({preventScroll:true})
    drag={...start,moved:true}
    move(e)
  }
  function plaqueEnd(e:PointerEvent) {
    if(plaque?.id===e.pointerId) plaque=undefined
  }
  function openPlaque(e:MouseEvent,i:number) {
    if(swiped && e.detail>0) return
    select(i)
    visit()
  }
  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0 || !ready.value || !canvas.value) return
    endTour()
    canvas.value.setPointerCapture(e.pointerId)
    area.value?.focus({ preventScroll: true })
    drag = { x: e.clientX, y: e.clientY, from: f.x, id: e.pointerId, moved: false }
  }
  function move(e: PointerEvent) {
    if (!e.isPrimary || !art.value || !canvas.value) return
    const p = point(e)
    if (!f.reduced) f.pointer = p
    const dx = drag ? drag.x - e.clientX : 0
    if (drag && e.pointerId === drag.id && (drag.moved || Math.abs(dx) > 9)) {
      drag.moved = true
      headTo(f, drag.from + dx / canvas.value.clientWidth * f.width)
    }
    const hit = objectAt(p.x, p.y, art.value.labels, f.trail) >= 0 || sightAt(f, p.x, p.y) >= 0 || onActor(p) || atCompanion(f,p.x,p.y)
    canvas.value.style.cursor = drag?.moved ? 'grabbing' : hit ? 'pointer' : 'grab'
    request()
  }
  function chartMove(e: PointerEvent) {
    if (chartPointer !== e.pointerId || !routeMap.value) return
    const rect = routeMap.value.getBoundingClientRect()
    headTo(f, (e.clientX - rect.left) / rect.width * WIDTH)
    request()
  }
  function chartDown(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0 || !routeMap.value) return
    release()
    endTour()
    // Focus moves out of the scene on pointerdown. Let its blur handler run
    // before we start a new captured drag, or the first move gets cancelled.
    routeMap.value.focus({ preventScroll:true })
    chartPointer = e.pointerId
    routeMap.value.setPointerCapture(e.pointerId)
    chartMove(e)
  }
  function chartUp(e: PointerEvent) {
    if (chartPointer === e.pointerId) chartPointer = undefined
  }
  function chartKey(e: KeyboardEvent) {
    if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return
    const k = e.key
    if (k === 'ArrowRight' || k === 'ArrowUp') step(1)
    else if (k === 'ArrowLeft' || k === 'ArrowDown') step(-1)
    else if (k === 'Home') select(0)
    else if (k === 'End') select(3)
    else if (k === 'Enter') {
      if (f.focus >= 0) select(f.focus)
      else visit()
    } else return
    e.preventDefault()
  }
  function onActor(p: { x: number, y: number }) {
    return bodyAt(f,p.x,p.y)
  }
  function clear() {
    drag = undefined
    f.pointer = null
  }
  function up(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId || !art.value || !canvas.value) return
    const p = point(e)
    const click = !drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 12
    clear()
    if (!click) return
    const target = objectAt(p.x, p.y, art.value.labels, f.trail)
    const extra = sightAt(f, p.x, p.y)
    // The two characters share a viewport. Give the visible traveller and
    // the middle of a device priority while the companion is crossing over.
    const buddy=atCompanion(f,p.x,p.y)
    const overActor=onActor(p)
    const nearDevice=extra>=0 && Math.hypot(f.targets[extra].x-p.x,f.targets[extra].y-p.y)<26
    if (buddy && !overActor && !nearDevice) changeWeather()
    else if (overActor && !f.reduced && extra < 0) leap()
    else if (extra >= 0) explore(extra)
    else if (target >= 0) select(target)
    else { headTo(f, p.x); request() }
  }
  function visit() {
    area.value?.focus({ preventScroll: true })
    const bounds = area.value?.getBoundingClientRect()
    if (!visible && bounds && bounds.height > 0 && bounds.top < innerHeight && bounds.bottom > 0) {
      visible = true
      sync()
    }
  }
  return {
    area, pins, canvas, art, paused, muted, reduced, overview, issue, ready, visited, selected, nearby, retry,
    alternate, creature, changeWeather, tourStep, tourText, tour, close, changeLens, openMap, riding, trick, power, cast, changeMode, composing, capture, mapDot, mapView, routeMap, chartDown, chartMove, chartUp, chartKey, explore, found, pointed, seeking, showing,
    plaqueDown, plaqueMove, plaqueEnd, openPlaque, select, keydown, keyup, hold, step, leap, unhold, release, down, up, move, clear, visit,
    pin: (i: number) => {
      const world = art.value
      const point = (world?.trail?.stops ?? STOPS)[i]
      // Bridge plaques hang from the arch, out of the two dragons' flight path.
      const underside = realm === 'wang-yuwei' && (i === 1 || i === 2)
      const y = underside && world ? world.trail.y(point) + 57 : world?.labels[i] ?? 170
      return { left: point / WIDTH * 100 + '%', top: y / HEIGHT * 100 + '%' }
    },
  }
}
