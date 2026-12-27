import { computed, ref, watchEffect } from 'vue'
import { beijingMinute } from '@/views/public/home/solar-theme'

const manualTheme = ref<'light' | 'dark' | null>(null)
export const previewMinute = ref<number | null>(null)
const clock = ref(beijingMinute(new Date()))
export const skyMinute = computed(() => previewMinute.value ?? clock.value)
export const colorMode = computed(() => {
  if (manualTheme.value) return manualTheme.value
  return skyMinute.value >= 360 && skyMinute.value < 1140 ? 'light' : 'dark'
})

export function toggleAppearance() {
  manualTheme.value = colorMode.value === 'light' ? 'dark' : 'light'
}
export function chooseTime(value: number | null) {
  if (value === null) clock.value = beijingMinute(new Date())
  else if (!Number.isInteger(value) || value < 0 || value > 1439) return
  previewMinute.value = value
}

export function startAppearance() {
  let timer: ReturnType<typeof setTimeout>
  function tick() {
    clearTimeout(timer)
    if (document.hidden) return
    const now = new Date()
    clock.value = beijingMinute(now)
    timer = setTimeout(tick, 60_015 - now.getTime() % 60_000)
  }
  const stop = watchEffect(() => { document.documentElement.dataset.theme = colorMode.value }, { flush: 'sync' })
  tick()
  document.addEventListener('visibilitychange', tick)
  window.addEventListener('pageshow', tick)
  return () => {
    stop()
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', tick)
    window.removeEventListener('pageshow', tick)
  }
}
