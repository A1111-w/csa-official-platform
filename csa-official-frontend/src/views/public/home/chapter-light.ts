import type { gsap } from 'gsap'
import { onMounted, onUnmounted, watch, type Ref } from 'vue'
import { homeSkyPaused } from '@/lib/pointer-preferences'

type Engine = typeof gsap

// Progress is driven by normal document scrolling. A paused timeline never
// owns scrolling, the section's transform, its labels or its focus targets.
function makeTrack(engine: Engine, section: HTMLElement) {
  const title = section.querySelector<HTMLElement>('h2')!
  // Ranking rows can be replaced asynchronously. Their parent outlives them.
  const rank = section.matches('.home-ranking') ? section : null
  const effect = { progress: 0, light: 0, scan: 0 }
  const timeline = engine.timeline({ paused: true })
    .to(effect, { progress: 1, duration: .74, ease: 'power1.inOut' }, 0)
    .to(effect, { light: 1, duration: .18, ease: 'sine.out' }, 0)
    .to(effect, { light: 0, duration: .26, ease: 'sine.in' }, .60)
    .to(effect, { scan: 1, duration: .65, ease: 'power1.out' }, .35)
  let previous = -1
  return {
    render(progress: number) {
      if (progress === previous) return
      previous = progress
      timeline.progress(progress)
      title.style.setProperty('--pass', effect.progress.toFixed(4))
      title.style.setProperty('--light', effect.light.toFixed(4))
      rank?.style.setProperty('--scan', effect.scan.toFixed(4))
    },
    destroy() {
      timeline.kill()
      title.style.removeProperty('--pass')
      title.style.removeProperty('--light')
      rank?.style.removeProperty('--scan')
    },
  }
}

export function useChapterLight(content: Ref<HTMLElement | null>) {
  let observer: IntersectionObserver | undefined
  let preference: MediaQueryList | undefined
  let engine: Engine | undefined
  let requested = false, failed = false, disposed = false
  let frame = 0
  const visible = new Set<HTMLElement>()
  const tracks = new Map<HTMLElement, ReturnType<typeof makeTrack>>()
  const allowed = () => !disposed && !document.hidden && !failed && !homeSkyPaused.value && !preference?.matches

  function draw() {
    frame = 0
    if (!engine || !allowed()) return
    const h = window.innerHeight
    const samples = Array.from(visible, section => {
      const top = section.getBoundingClientRect().top
      return { section, progress: Math.max(0, Math.min(1, (h - top) / (h * .62))) }
    })
    for (const { section, progress } of samples) {
      let track = tracks.get(section)
      if (!track) {
        track = makeTrack(engine, section)
        tracks.set(section, track)
      }
      track.render(progress)
    }
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  function stop() {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    window.removeEventListener('scroll', queue)
    window.removeEventListener('resize', queue)
    for (const track of tracks.values()) track.destroy()
    tracks.clear()
  }
  function update() {
    if (!allowed() || !visible.size) { stop(); return }
    if (!engine) {
      // Only load GSAP core upon reaching a chapter. No CSS plugin and no
      // scroll interception are needed for a three-number timeline.
      if (!requested) {
        requested = true
        void import('gsap/gsap-core').then(module => {
          if (disposed) return
          engine = module.gsap
          update()
        }).catch(() => { failed = true; stop() })
      }
      return
    }
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    queue()
  }

  onMounted(() => {
    if (!content.value || typeof IntersectionObserver === 'undefined') return
    preference = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    preference?.addEventListener?.('change', update)
    document.addEventListener('visibilitychange', update)
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const section = entry.target as HTMLElement
        if (entry.isIntersecting) visible.add(section)
        else {
          visible.delete(section)
          tracks.get(section)?.destroy()
          tracks.delete(section)
        }
      }
      update()
    })
    for (const element of content.value.querySelectorAll(':scope > .home-section, :scope > .home-overview')) {
      observer.observe(element)
    }
  })
  watch(homeSkyPaused, update)
  onUnmounted(() => {
    disposed = true
    observer?.disconnect()
    preference?.removeEventListener?.('change', update)
    document.removeEventListener('visibilitychange', update)
    visible.clear()
    stop()
  })
}
