<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { pendingWorkspacePath } from '@/router/workspace-progress'
import { useAuthStore } from '@/store/useAuthStore'
import { getRoleLabel } from '@/lib/access'
import { colorMode, toggleAppearance } from '@/lib/appearance'
import { dashboardMenu, workspaceSections } from '@/config/menu'
import { availableEntries, findEntries } from '@/lib/workspace-search'
import WorkspaceIcon from './WorkspaceIcon.vue'

const props = defineProps<{ busy: boolean; compact: boolean }>()
defineEmits<{ logout: [] }>()
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const role = computed(() => auth.user?.roleLevel ?? -1)
const displayName = computed(() => auth.profile?.realName || auth.user?.username || '')
const themeAction = computed(() => colorMode.value === 'dark' ? '切换到浅色模式' : '切换到深色模式')
const entry = computed(() => dashboardMenu.find(item => item.href === route.path))
const section = computed(() => workspaceSections.find(item => item.id === entry.value?.section))
const shortcutKey = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'
const finder = ref<HTMLDialogElement>()
const field = ref<HTMLInputElement>()
const query = ref('')
const results = computed(() => findEntries(availableEntries(dashboardMenu, role.value), query.value))
function goBack() {
  const previous = router.options.history.state.back
  if (typeof previous === 'string' && /^\/dashboard(?:[/?#]|$)/.test(previous)) router.back()
  else void router.replace('/dashboard')
}
function showFinder() {
  if (document.querySelector('dialog[open], [aria-modal="true"]')) return
  if (props.compact) {
    if (route.path === '/dashboard/apps') document.querySelector<HTMLInputElement>('.directory-search input')?.focus()
    else void router.push({ path: '/dashboard/apps', query: { focus: 'search' } })
    return
  }
  query.value = ''
  finder.value?.showModal()
  field.value?.focus()
}
function shortcut(event: KeyboardEvent) {
  if (!event.isComposing && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    showFinder()
  }
}
function goFirst(event: KeyboardEvent) {
  if (event.isComposing || event.keyCode === 229 || !results.value.length) return
  finder.value?.close()
  void router.push(results.value[0]!.href)
}
function closeOnEscape(event: KeyboardEvent) {
  if (event.isComposing || event.keyCode === 229) return
  // Search inputs otherwise consume the first Escape to clear their value.
  event.preventDefault()
  finder.value?.close()
}
watch(() => props.compact, () => finder.value?.close())
watch(() => route.fullPath, () => finder.value?.close())
onMounted(() => window.addEventListener('keydown', shortcut))
onUnmounted(() => window.removeEventListener('keydown', shortcut))
</script>
<template>
  <header class="site-header desk-bar" :class="{ 'desk-compact': compact, 'desk-moving': !!pendingWorkspacePath }">
    <button v-if="compact && route.path !== '/dashboard'" type="button" class="desk-return" aria-label="返回上一页" @click="goBack">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m11 5-7 7 7 7M4 12h16"/></svg>
    </button>
    <RouterLink class="desk-brand" to="/" aria-label="CSA 计算机协会首页">
      <svg viewBox="0 0 48 40" width="40" height="36" fill="none" aria-hidden="true" stroke="currentColor">
        <path d="M33 11a13 13 0 1 0 2 17" stroke-width="2.2" stroke-linecap="round" />
        <ellipse cx="24" cy="21" rx="23" ry="5.7" transform="rotate(-30 24 21)" stroke-width="1.3" stroke-dasharray="85 6 18" />
        <circle cx="37" cy="8" r="2.7" fill="currentColor" />
      </svg>
      CSA <span>协会工作台</span>
    </RouterLink>
    <div class="desk-crumb">
      <RouterLink to="/dashboard">工作台</RouterLink><WorkspaceIcon name="next" />
      <template v-if="section"><span>{{ section.title }}</span><WorkspaceIcon name="next" /></template>
      <strong>{{ entry?.title ?? '全部功能' }}</strong>
    </div>
    <div class="desk-tools">
      <button class="desk-find" type="button" aria-label="搜索功能" @click="showFinder"><WorkspaceIcon name="search" /><span>搜索功能</span><kbd>{{ shortcutKey }}</kbd></button>
      <RouterLink to="/" class="desk-back">协会首页 <span aria-hidden="true">↗</span></RouterLink>
      <button class="theme-toggle" type="button" :aria-label="themeAction" :title="themeAction" @click="toggleAppearance">
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
          <path v-if="colorMode==='light'" d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z" />
          <path v-else d="M17 12a5 5 0 1 0-10 0 5 5 0 0 0 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5m11-11L19 5"/>
        </svg>
      </button>
      <RouterLink class="desk-person" to="/dashboard/profile" :aria-label="'我的资料 · ' + displayName">
        <b aria-hidden="true">{{ Array.from(displayName)[0]?.toUpperCase() }}</b>
        <span>{{ displayName }}<small>{{ role === 99 ? '超级管理员' : getRoleLabel(role) }}</small></span>
      </RouterLink>
      <button v-if="!compact" type="button" class="desk-logout" :disabled="busy" aria-label="退出" title="退出登录" @click="$emit('logout')">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5"/></svg>
      </button>
    </div>
    <dialog v-if="!compact" ref="finder" class="desk-finder" aria-label="快速前往" @click.self="finder?.close()">
      <div>
        <div class="finder-field">
          <WorkspaceIcon name="search" />
          <input ref="field" v-model="query" type="search" aria-label="搜索所有功能" placeholder="输入功能名称或任务，例如「下载」" @keydown.enter="goFirst" @keydown.esc="closeOnEscape" />
          <button type="button" aria-label="关闭搜索" @click="finder?.close()">Esc</button>
        </div>
        <div class="finder-results">
          <RouterLink v-for="item in results" :key="item.href" :to="item.href" @click="finder?.close()">
            <WorkspaceIcon :name="item.icon" /><strong>{{ item.title }}</strong><span>{{ item.description }}</span>
          </RouterLink>
          <p v-if="!results.length">没有匹配的功能，请换个关键词。</p>
        </div>
      </div>
    </dialog>
  </header>
</template>
