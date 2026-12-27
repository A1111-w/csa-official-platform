import { onBeforeUnmount, onMounted, ref } from 'vue'

// The live shell owns the single chat dialog and its conversation history.
// Remember the button the user actually clicked, even when a page offers two ways in.
export function useDeskChat(fallback?: () => void) {
  const connected = ref(false)
  const expanded = ref(false)
  let original: HTMLButtonElement | null = null
  let opener: HTMLButtonElement | null = null
  let observer: MutationObserver | undefined
  let frame = 0

  onMounted(() => {
    original = document.querySelector<HTMLButtonElement>('.stack-guide button[aria-controls="stack-chat"]')
    if (!original) return
    connected.value = true
    expanded.value = original.getAttribute('aria-expanded') === 'true'
    observer = new MutationObserver(() => {
      const visible = original?.getAttribute('aria-expanded') === 'true'
      if (expanded.value && !visible && opener) {
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => {
          const current = document.activeElement
          if (!expanded.value && opener?.isConnected && (current === original || current === document.body || current?.closest('#stack-chat'))) {
            opener.focus({ preventScroll:true })
          }
          if (!expanded.value) opener = null
        })
      }
      expanded.value = visible
    })
    observer.observe(original, { attributes:true, attributeFilter:['aria-expanded'] })
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    if (frame) cancelAnimationFrame(frame)
    opener = null
  })

  function ask(event: Event) {
    if (!original?.isConnected) {
      fallback?.()
      return
    }
    if (event.currentTarget instanceof HTMLButtonElement) opener = event.currentTarget
    if (expanded.value) document.getElementById('home-ask-question')?.focus({ preventScroll:true })
    else original.click()
  }
  return { ask, connected, expanded }
}
