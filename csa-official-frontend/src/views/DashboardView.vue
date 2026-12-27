<script setup lang="ts">
import DeskHeading from './desk/DeskHeading.vue'
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/store/useAuthStore'
import { dashboardMenu, groupWorkspaceMenu } from '@/config/menu'
import { availableEntries, findEntries } from '@/lib/workspace-search'
import { recentWorkspacePaths } from '@/lib/workspace-history'
import WorkspacePulse from './WorkspacePulse.vue'
import WorkspaceIcon from '@/views/WorkspaceIcon.vue'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const directoryOnly = computed(() => route.path === '/dashboard/apps')
const actions = computed(() => availableEntries(dashboardMenu, auth.user?.roleLevel ?? -1))
const recent = computed(() => recentWorkspacePaths(auth.user?.username || '').flatMap(path => actions.value.find(item => item.href === path) || []))
const saved = window.history.state
const query = ref<string>(directoryOnly.value && saved?.deskOwner === auth.user?.username &&
  typeof saved?.deskQuery === 'string' ? saved.deskQuery : '')
const searchInput = ref<HTMLInputElement | null>(null)
// Keep search local to this history entry so Back restores the filtered list.
watch(query, value => {
  if (directoryOnly.value) {
    const { state } = window.history
    window.history.replaceState({ ...state, deskOwner: auth.user?.username, deskQuery: value }, '')
  }
})
onMounted(() => {
  if (directoryOnly.value && route.query.focus === 'search' && !query.value) {
    searchInput.value?.focus({ preventScroll: true })
  }
})
const matches = computed(() => findEntries(actions.value, query.value))
function clearSearch() {
  query.value = ''
  void nextTick(() => searchInput.value?.focus())
}
const groups = computed(() => groupWorkspaceMenu(matches.value))
function openMatch(event: KeyboardEvent) {
  if (!event.isComposing && event.keyCode !== 229 && query.value.trim() && matches.value.length === 1) {
    void router.push(matches.value[0]!.href)
  }
}
</script>

<template>
  <div class="page stack overview-page" :class="{ 'apps-page': directoryOnly, folio: directoryOnly, 'has-query': query.trim() }">
    <DeskHeading v-if="directoryOnly" class="apps-heading" title="全部功能" lead="Workspace" accent="Directory">
      <template #intro><p class="muted apps-count">{{ actions.length }} 项可用</p></template>
      <RouterLink class="button secondary" to="/dashboard">工作台概览 <WorkspaceIcon name="next" /></RouterLink>
    </DeskHeading>
    <WorkspacePulse v-else />
    <div class="directory-bar" role="search" aria-label="工作台入口">
      <h2 v-if="!directoryOnly">功能目录</h2>
      <div class="directory-search">
        <label for="directory-search">
          <WorkspaceIcon name="search" />
          <span class="sr-only">查找工作台功能</span>
        </label>
        <input id="directory-search" ref="searchInput" v-model="query" type="search" maxlength="60" enterkeyhint="search" placeholder="搜索功能、任务或关键词" @keydown.enter="openMatch" />
        <button v-if="query && matches.length" type="button" class="search-reset" aria-label="清空功能搜索" @click="clearSearch">×</button>
      </div>
    </div>
    <section v-if="recent.length && !query.trim()" class="recent-zone" aria-label="最近打开">
      <h2>最近打开</h2>
      <div class="recent-links"><RouterLink v-for="item in recent" :key="item.href" :to="item.href"><WorkspaceIcon :name="item.icon" />{{ item.title }}</RouterLink></div>
    </section>
    <div v-if="query.trim()" class="directory-result">
      <span role="status">{{ matches.length ? '找到 ' + matches.length + ' 个可用入口' : '没有匹配的入口。' }}</span>
      <button v-if="!matches.length" type="button" class="button-link" @click="clearSearch">清空搜索</button>
    </div>
    <div v-if="groups.length" class="directory-grid">
      <section v-for="group in groups" :key="group.id" class="overview-group" :data-section="group.id">
        <div class="directory-cover"><h2>{{ group.title }}</h2><span>{{ group.items.length }} 项</span></div>
        <ul class="directory-list">
          <li v-for="item in group.items" :key="item.href">
            <RouterLink :to="item.href" class="quick-link" :title="item.description">
              <span class="directory-icon"><WorkspaceIcon :name="item.icon" /></span>
              <span class="link-copy"><strong>{{ item.title }}</strong><small>{{ item.description }}</small></span>
              <WorkspaceIcon name="next" />
            </RouterLink>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
