import { type Router, useRouter } from 'vue-router'

function plainClick(event: MouseEvent) {
  return !event.defaultPrevented && event.button === 0 &&
    !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
}

// The gallery stores its own search, focus and scroll in its history entry.
// A chain of "next résumé" links only needs to carry that entry's position.
// Keep every intermediate member in history for normal Back/Forward actions.
function galleryIndex(router: Router) {
  const { position, back, memberOrigin }=router.options.history.state
  if (typeof position!=='number' || !Number.isSafeInteger(position) || position<1 || typeof back!=='string') return
  if (/^\/members\/?(?:[?#]|$)/.test(back)) return position-1
  if (typeof memberOrigin!=='number' || !Number.isSafeInteger(memberOrigin) ||
    memberOrigin<0 || memberOrigin>=position-1 || !/^\/members\/(?:[a-z]+(?:-[a-z]+)*|\d+)\/?(?:[?#]|$)/.test(back)) return
  return memberOrigin
}

export function useMemberOrigin() {
  const origin=galleryIndex(useRouter())
  return origin===undefined ? {} : { memberOrigin:origin }
}

export function useGalleryReturn() {
  const router = useRouter()
  return (event: MouseEvent) => {
    if (!plainClick(event)) return
    const origin=galleryIndex(router)
    const {position}=router.options.history.state
    if (origin===undefined || typeof position!=='number' || position-origin>=window.history.length) return
    event.preventDefault()
    router.go(origin-position)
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
