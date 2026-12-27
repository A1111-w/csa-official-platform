<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { dashboardMenu } from '@/config/menu'
import { useAuthStore } from '@/store/useAuthStore'
import { pendingWorkspacePath } from '@/router/workspace-progress'
import WorkspaceIcon from './WorkspaceIcon.vue'

const auth = useAuthStore()
const route = useRoute()
const entries = computed(() => {
  const level = auth.user?.roleLevel ?? -1
  const tabs = [
    { href: '/dashboard', title: '概览', icon: 'home' as const },
    { href: '/dashboard/resources', title: '资源库', icon: 'resources' as const },
    { href: '/dashboard/apps', title: '全部功能', icon: 'apps' as const },
    level >= 3
      ? { href: '/dashboard/resume-reviews', title: '简历审核', icon: 'reviews' as const }
      : level >= 2
        ? { href: '/dashboard/resume', title: '简历', icon: 'resume' as const }
        : { href: '/dashboard/ai', title: 'AI 问答', icon: 'ai' as const },
    { href: '/dashboard/profile', title: '我的', icon: 'profile' as const },
  ]
  return tabs.filter(tab => tab.href === '/dashboard/apps' ||
    dashboardMenu.some(item => item.href === tab.href && level >= item.minLevel))
})
const selected = computed(() => {
  const path = route.path === '/dashboard/settings' ? '/dashboard/profile' : route.path
  const tab = entries.value.findIndex(item => item.href === path)
  return tab === -1 ? entries.value.findIndex(item => item.icon === 'apps') : tab
})
// A keyboard can shrink the layout (Android) or cover only the visual viewport (iOS).
// A rotation also changes the width and must establish a new baseline.
const dock = ref<HTMLElement>()
const keyboard = ref(false)
const viewport = window.visualViewport
let shell: HTMLElement | null = null
let baseline = { width: window.innerWidth, height: window.innerHeight }
let editor: HTMLElement | null = null
let userScrolled = false
let revealTimer = 0
let frame = 0

function activeEditor() {
  const field = document.activeElement
  if (!(field instanceof HTMLElement) || !shell?.contains(field)) return null
  if (field.isContentEditable) return field
  if (field instanceof HTMLTextAreaElement && !field.readOnly) return field
  if (field instanceof HTMLInputElement && !field.readOnly && /^(text|email|number|password|search|tel|url)$/.test(field.type)) return field
  return null
}
function revealField() {
  if (!editor || document.activeElement !== editor || userScrolled || !keyboard.value) return
  // A shorter textarea can leave its insertion point below the last visible line.
  if (editor instanceof HTMLTextAreaElement && editor.selectionStart === editor.value.length) {
    editor.scrollTop = editor.scrollHeight
  }
  const offset = viewport?.offsetTop ?? 0
  const header = document.querySelector('.desk-compact')?.getBoundingClientRect().bottom ?? 0
  const top = Math.max(offset, header) + 12
  const bottom = offset + (viewport?.height ?? window.innerHeight) - 12
  const bounds = editor.getBoundingClientRect()
  if (bounds.top >= top && bounds.bottom <= bottom) return
  const room = Math.max(0, bottom - top - bounds.height)
  const anchor = top + Math.min(48, room * .3)
  window.scrollBy({ top: bounds.top - anchor, behavior: 'instant' })
}
function checkViewport() {
  frame = 0
  if (!shell) return
  window.clearTimeout(revealTimer)
  const field = activeEditor()
  const width = window.innerWidth
  const height = window.innerHeight
  if (Math.abs(width - baseline.width) > 24) {
    // A rotation and a keyboard resize can arrive in a single animation frame.
    // Preserve the old short edge when it is the new landscape height.
    const rotated = field && baseline.width < baseline.height && width > height &&
      Math.abs(baseline.height - width) < 24
    baseline = { width, height: rotated ? Math.max(baseline.width, height) : height }
  } else if (!field && !keyboard.value) {
    baseline = { width, height }
  }
  // Do not follow the viewport during pinch zoom or recenter an editor as its owner reads.
  if (field && viewport && Math.abs(viewport.scale - 1) > .01) return
  const visible = Math.min(height, viewport?.height ?? height)
  const threshold = Math.max(84, Math.min(130, baseline.height * .22))
  const open = !!field && Math.max(height, baseline.height) - visible > threshold
  if (editor !== field || !keyboard.value) userScrolled = false
  editor = field
  keyboard.value = open
  if (!open) {
    shell.style.removeProperty('--desk-keyboard-inset')
    shell.style.removeProperty('--desk-editor-room')
    return
  }
  shell.style.setProperty('--desk-keyboard-inset', `${height - visible}px`)
  shell.style.setProperty('--desk-editor-room', `${visible}px`)
  if (!userScrolled) revealTimer = window.setTimeout(revealField, 90)
}
function scheduleCheck() {
  if (!frame) frame = requestAnimationFrame(checkViewport)
}
function preserveScroll() {
  if (editor) userScrolled = true
}
watch(() => route.path, scheduleCheck, { flush: 'post' })
onMounted(() => {
  shell = dock.value?.parentElement ?? null
  viewport?.addEventListener('resize', scheduleCheck)
  window.addEventListener('resize', scheduleCheck)
  document.addEventListener('focusin', scheduleCheck)
  document.addEventListener('focusout', scheduleCheck)
  document.addEventListener('touchmove', preserveScroll, { passive: true })
  document.addEventListener('wheel', preserveScroll, { passive: true })
  checkViewport()
})
onUnmounted(() => {
  window.clearTimeout(revealTimer)
  if (frame) cancelAnimationFrame(frame)
  shell?.style.removeProperty('--desk-keyboard-inset')
  shell?.style.removeProperty('--desk-editor-room')
  viewport?.removeEventListener('resize', scheduleCheck)
  window.removeEventListener('resize', scheduleCheck)
  document.removeEventListener('focusin', scheduleCheck)
  document.removeEventListener('focusout', scheduleCheck)
  document.removeEventListener('touchmove', preserveScroll)
  document.removeEventListener('wheel', preserveScroll)
})
function toTop(path: string, event: MouseEvent) {
  if (route.fullPath !== path || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}
</script>

<template>
  <nav ref="dock" v-show="!keyboard" class="desk-dock" aria-label="工作台快捷导航" :style="{ '--tab-count': entries.length, '--tab-index': selected }">
    <span class="dock-track" aria-hidden="true"></span>
    <RouterLink v-for="(entry, i) in entries" :key="entry.href" v-slot="{ href, navigate }" :to="entry.href" custom>
      <a :href="href" :class="{ current: selected === i, pending: pendingWorkspacePath === entry.href }"
         :aria-current="route.path === entry.href ? 'page' : selected === i ? 'location' : undefined"
         @click="toTop(entry.href, $event); navigate($event)">
        <WorkspaceIcon :name="entry.icon" />
        <span>{{ entry.title }}</span>
      </a>
    </RouterLink>
  </nav>
</template>
