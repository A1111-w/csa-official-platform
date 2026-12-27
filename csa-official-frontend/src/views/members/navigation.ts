import { useRouter } from 'vue-router'

function plainClick(event: MouseEvent) {
  return !event.defaultPrevented && event.button === 0 &&
    !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
}

// Keep the original search and list position if this visit started in the gallery.
// A direct visit and modified clicks still use the anchor's real destination.
export function useGalleryReturn() {
  const router = useRouter()
  return (event: MouseEvent) => {
    if (!plainClick(event)) return
    const back = router.options.history.state.back
    if (typeof back === 'string' && /^\/members\/?(?:[?#]|$)/.test(back)) {
      event.preventDefault()
      router.back()
    }
  }
}

// Stay in the editor while switching between editing and previewing on a phone.
// A fragment navigation would also run the router's page-level scroll restoration.
export function jumpToSection(event: MouseEvent) {
  if (!plainClick(event) || !(event.currentTarget instanceof HTMLAnchorElement)) return
  const section = document.getElementById(event.currentTarget.hash.slice(1))
  if (!section) return
  event.preventDefault()
  section.querySelector<HTMLElement>('h1,h2')?.focus({ preventScroll: true })
  section.scrollIntoView({ block: 'start', behavior: 'instant' })
}
