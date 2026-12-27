import { onMounted, onUnmounted, ref, type Ref } from 'vue'

// Keep decorative timelines and autoplay quiet outside the reading area.
export function useVisible(element: Ref<HTMLElement | null>, threshold = 0) {
  const visible = ref(typeof IntersectionObserver === 'undefined')
  let intersects = visible.value
  let observer: IntersectionObserver | undefined
  function update() {
    visible.value = intersects && !document.hidden
  }
  onMounted(() => {
    document.addEventListener('visibilitychange', update)
    if (!element.value || typeof IntersectionObserver === 'undefined') return
    observer = new IntersectionObserver(([entry]) => {
      intersects = entry.isIntersecting && entry.intersectionRatio >= threshold
      update()
    }, { threshold })
    observer.observe(element.value)
  })
  onUnmounted(() => {
    observer?.disconnect()
    document.removeEventListener('visibilitychange', update)
  })
  return visible
}
