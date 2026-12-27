import { ref, shallowRef, watch } from 'vue'

const storageKey = 'csa-pointer-effects'

function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    return { follow: saved?.follow !== false, burst: saved?.burst !== false }
  } catch {
    return { follow: true, burst: true }
  }
}

export const pointerPreferences = ref(readPreferences())
export const homeSkyPaused = ref(false)
export const keyboardBurst = shallowRef<{ x: number; y: number }>()

watch(pointerPreferences, settings => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(settings))
  } catch { /* Keep the preferences for this visit when storage is unavailable. */ }
}, { deep: true })
