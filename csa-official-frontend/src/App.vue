<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { homeSkyPaused } from '@/lib/pointer-preferences'
import HomeAskAi from '@/views/public/HomeAskAi.vue'
import PointerEffectOptions from '@/views/public/PointerEffectOptions.vue'
import PointerFeedback from '@/views/public/PointerFeedback.vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/store/useAuthStore'
import { authService } from '@/services/auth'
import { dashboardMenu, groupWorkspaceMenu, showInWorkspace } from '@/config/menu'
import { rememberWorkspacePath } from '@/lib/workspace-history'
import WorkspaceOrbit from '@/views/WorkspaceOrbit.vue'
import WorkspaceDock from '@/views/WorkspaceDock.vue'
import { pendingWorkspacePath } from '@/router/workspace-progress'
import WorkspaceBar from '@/views/WorkspaceBar.vue'
import WorkspaceIcon from '@/views/WorkspaceIcon.vue'
import WorkspaceScenery from '@/views/WorkspaceScenery.vue'
import { memberSceneFor } from '@/lib/member-scenes'
import { dismissNotice, notifications, notify } from '@/lib/notify'
import { colorMode, toggleAppearance } from '@/lib/appearance'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const menuOpen = ref(false)
const menuToggle = ref<HTMLButtonElement | null>(null)
const publicHeader = ref<HTMLElement | null>(null)
const busy = ref(false)
const themeAction = computed(() => colorMode.value === 'dark' ? '切换到浅色模式' : '切换到深色模式')
const workspace = computed(() => route.path.startsWith('/dashboard'))
const compactScreen = window.matchMedia('(max-width: 900px), (max-width: 1000px) and (max-height: 520px)')
const compact = ref(compactScreen.matches)
function updateLayout() { compact.value = compactScreen.matches }
onMounted(() => compactScreen.addEventListener('change', updateLayout))
onUnmounted(() => compactScreen.removeEventListener('change', updateLayout))
const memberScene = computed(() => memberSceneFor(route.path))
const pointerEffectsAvailable = computed(() => route.meta.pointerEffects === true)
const pointerSettings = ref<HTMLDetailsElement | null>(null)
const menu = computed(() => dashboardMenu.filter(item => showInWorkspace(item, auth.user?.roleLevel ?? -1)))
watch([() => route.path, () => auth.user?.username, menu], ([path, user, allowed]) => {
  if (user && allowed.some(item => item.href === path)) rememberWorkspacePath(user, path)
}, { immediate: true })
watch(() => route.path, () => {
  menuOpen.value = false
  if (pointerSettings.value) pointerSettings.value.open = false
})
function closePointerSettings(event: KeyboardEvent) {
  const settings = pointerSettings.value
  if (!settings?.open) return
  event.stopPropagation()
  settings.open = false
  settings.querySelector('summary')?.focus()
}
function dismissOutsideSettings(event: FocusEvent | PointerEvent) {
  const settings = pointerSettings.value
  if (!settings?.open) return
  // Tapping a label can blur the summary before the browser activates its checkbox.
  const next = event instanceof FocusEvent ? event.relatedTarget : event.target
  if (next instanceof Node && !settings.contains(next)) settings.open = false
}
watch(pointerSettings, (settings, _, onCleanup) => {
  if (!settings) return
  document.addEventListener('pointerdown', dismissOutsideSettings, true)
  onCleanup(() => document.removeEventListener('pointerdown', dismissOutsideSettings, true))
})
watch(() => auth.user && publicHeader.value, (header, _, onCleanup) => {
  const viewport = window.visualViewport
  if (!header || !viewport) return
  let height = viewport.height
  function keepSearchVisible() {
    if (!viewport || !header) return
    const shrinking = viewport.height < height
    height = viewport.height
    const field = document.activeElement
    if (!shrinking || viewport.scale !== 1 || !(field instanceof HTMLInputElement) ||
      !field.matches('.public-shell input[type="search"]:enabled:not([readonly])')) return
    const bounds = field.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return
    const top = Math.max(viewport.offsetTop, header.getBoundingClientRect().bottom)
    const bottom = viewport.offsetTop + height
    if (bounds.top < top) window.scrollBy(0, bounds.top - top - 12)
    else if (bounds.bottom > bottom) window.scrollBy(0, bounds.bottom - bottom + 12)
  }
  viewport.addEventListener('resize', keepSearchVisible)
  onCleanup(() => viewport.removeEventListener('resize', keepSearchVisible))
})
function dismissMenu() {
  if (menuOpen.value) {
    menuOpen.value = false
    menuToggle.value?.focus()
  }
}
onMounted(() => {
  if (!auth.initialized) void auth.refreshSession().catch(() => {})
})
async function logout() {
  busy.value = true
  try {
    await authService.logout()
    auth.logout()
    await router.push('/login')
    notify.success('已退出登录')
  } catch (error) {
    notify.error(error instanceof Error ? error.message : '退出失败，请重试')
  } finally { busy.value = false }
}
</script>

<template>
  <a class="skip-link" href="#main">跳到主要内容</a>
  <WorkspaceBar v-if="workspace" :compact="compact" :busy="busy" @logout="logout" />
  <header v-else ref="publicHeader" class="site-header atlas-header" :class="{ 'member-header': auth.user }" data-pointer-effects-ignore @keydown.esc="dismissMenu">
    <RouterLink class="brand" to="/" aria-label="CSA 计算机协会首页">
      <span class="orbital-mark" aria-hidden="true"></span>
      <span class="brand-name">CSA<span class="brand-sub">计算机协会</span></span>
    </RouterLink>
    <button v-if="!auth.user" ref="menuToggle" class="secondary mobile-nav-toggle" :aria-expanded="menuOpen" aria-controls="site-nav" @click="menuOpen = !menuOpen">导航</button>
    <nav id="site-nav" :class="{ open: menuOpen && !auth.user }" aria-label="主导航" @click="menuOpen = false">
      <RouterLink to="/">首页</RouterLink><RouterLink to="/about">关于</RouterLink>
      <RouterLink to="/competitions">竞赛</RouterLink><RouterLink to="/resources">资源</RouterLink>
      <RouterLink to="/contributors">贡献者</RouterLink>
      <RouterLink
        to="/members"
        :aria-current="route.path === '/members' ? 'page' : route.path.startsWith('/members/') ? 'location' : undefined"
        :class="{ 'router-link-exact-active': route.path.startsWith('/members/') }"
      >成员主页</RouterLink>
    </nav>
    <div class="header-actions">
      <details v-if="pointerEffectsAvailable" ref="pointerSettings" class="pointer-settings" @keydown.esc="closePointerSettings" @focusout="dismissOutsideSettings">
        <summary aria-label="动效设置" title="动效设置"><span aria-hidden="true">✦</span></summary>
        <div class="pointer-settings-panel"><PointerEffectOptions /></div>
      </details>
      <button type="button" class="secondary icon-button theme-toggle" :aria-label="themeAction" :title="themeAction" @click="toggleAppearance">
        <span class="theme-glyph" aria-hidden="true"></span>
      </button>
      <template v-if="auth.user"><RouterLink class="button secondary" to="/dashboard">工作台</RouterLink><button class="secondary" :disabled="busy" @click="logout">退出</button></template>
      <RouterLink v-else class="button" to="/login">登录 / 加入</RouterLink>
    </div>
  </header>
  <div :class="workspace ? 'workspace-shell' : 'public-shell'" :data-compact="(workspace && compact) || undefined" :data-member-scene="memberScene" :data-workspace-page="workspace ? (route.path.split('/')[2] || 'overview') : undefined">
    <aside v-if="workspace" class="sidebar" aria-label="工作台导航">
      <nav aria-label="工作台栏目">
        <RouterLink to="/dashboard" :class="{ selected: route.path === '/dashboard' }"><WorkspaceIcon name="overview" />概览</RouterLink>
        <div v-for="group in groupWorkspaceMenu(menu)" :key="group.id" class="rail-group">
          <span class="rail-label">{{ group.title }}</span>
          <RouterLink v-for="item in group.items" :key="item.href" :to="item.href" :class="{ selected: route.path === item.href }">
            <WorkspaceIcon :name="item.icon" />{{ item.title }}
          </RouterLink>
        </div>
      </nav>
      <svg class="rail-orbit" viewBox="0 0 228 120" aria-hidden="true" fill="none" stroke="currentColor">
        <circle cx="68" cy="155" r="104" /><circle cx="68" cy="155" r="118" stroke-dasharray="1 5" />
        <ellipse cx="87" cy="122" rx="156" ry="31" transform="rotate(-26 87 122)" />
        <circle cx="178" cy="51" r="3" fill="currentColor" /><path d="M52 18v12m-6-6h12m64 7v6m-3-3h6" />
      </svg>
    </aside>
    <main id="main" tabindex="-1" :aria-busy="pendingWorkspacePath ? true : undefined">
      <WorkspaceScenery v-if="memberScene" :scene="memberScene" />
      <WorkspaceOrbit v-else-if="workspace" />
      <RouterView v-slot="{ Component }">
        <component :is="Component" v-if="Component" :key="route.path" />
        <div v-else class="route-loading" role="status"><span class="loading-orbit" aria-hidden="true"></span><span>正在定位星图…</span></div>
      </RouterView>
      <div v-if="compact && route.path === '/dashboard/profile'" class="mobile-session">
        <button type="button" class="secondary desk-logout" :disabled="busy" @click="logout">{{ busy ? '正在退出…' : '退出登录' }}</button>
      </div>
    </main>
    <WorkspaceDock v-if="workspace && compact" />
  </div>
  <HomeAskAi />
  <PointerFeedback v-if="pointerEffectsAvailable" :key="route.path" :paused="route.path === '/' && homeSkyPaused" />
  <footer v-if="!workspace" class="site-footer atlas-footer"><span><strong>CSA</strong> · 计算机协会</span><div><RouterLink to="/about">关于协会</RouterLink><RouterLink to="/privacy">隐私政策</RouterLink></div></footer>
  <div class="notices" data-pointer-effects-ignore aria-live="polite" aria-atomic="false"><div v-for="notice in notifications" :key="notice.id" :class="['notice', notice.kind]" :role="notice.kind === 'error' ? 'alert' : 'status'"><span>{{ notice.message }}</span><button class="secondary" aria-label="关闭通知" @click="dismissNotice(notice.id)">×</button></div></div>
</template>

<style scoped>
.orbital-mark {
  position: relative;
  display: inline-block;
  width: 2.5rem;
  height: 2.15rem;
  color: var(--accent);
  flex: none;
  background: radial-gradient(circle at 80% 22%, currentColor 0 2px, transparent 2.6px);
}
.orbital-mark::before, .orbital-mark::after {
  position: absolute;
  content: '';
  border-radius: 50%;
}
.orbital-mark::before {
  inset: 19% 19%;
  border: 2px solid currentColor;
  border-right-color: transparent;
  rotate: -23deg;
}
.orbital-mark::after {
  inset: 35% 0;
  border: 1.4px solid currentColor;
  border-top-color: transparent;
  rotate: -29deg;
}
.brand-name { font-family: 'Segoe UI', system-ui, sans-serif; font-weight: 720; letter-spacing: -.055em; }
.theme-glyph {
  width: .95rem;
  height: .95rem;
  border: 1.4px solid currentColor;
  border-radius: 50%;
  background: linear-gradient(90deg, currentColor 50%, transparent 50%);
  rotate: -30deg;
}
.theme-toggle { display: inline-grid; place-items: center; }
:root[data-theme=dark] .theme-glyph { rotate: 150deg; }
.atlas-header, .atlas-footer {
  --nav-edge: max(var(--atlas-gutter), calc((100% - var(--atlas-width)) / 2));
  padding-inline: var(--nav-edge);
  background: var(--nav-bg);
  color: var(--text);
  border-color: color-mix(in srgb, var(--border) 64%, transparent);
}
.atlas-header { height: var(--site-header-height); }
.atlas-header:has(.brand.router-link-exact-active) { border-bottom-color: transparent; }
.atlas-header .brand { gap: .6rem; color: var(--text); }
.atlas-header .orbital-mark { color: var(--metal); }
.atlas-header .brand-name {
  display: flex;
  align-items: center;
  gap: .85rem;
  font-size: 1.45rem;
}
.atlas-header .brand-sub {
  border-left: 1px solid var(--border);
  margin: 0;
  padding: .06rem 0 .06rem .85rem;
  color: var(--muted);
  font-size: .75rem;
  font-weight: 500;
  letter-spacing: .12em;
  white-space: nowrap;
}
.atlas-header nav { gap: clamp(1rem, 2.45vw, 2.55rem); }
.atlas-header nav a {
  position: relative;
  padding: .85rem 0;
  color: var(--muted);
  font-size: .87rem;
  font-weight: 500;
}
.atlas-header nav a:is(:hover, :focus-visible, .router-link-exact-active) { color: var(--text); text-decoration: none; }
.atlas-header nav a.router-link-exact-active::after {
  position: absolute;
  bottom: .25rem;
  left: calc(50% - .6rem);
  width: 1.2rem;
  height: 2px;
  border-radius: 2px;
  background: var(--metal);
  content: '';
}
.atlas-header .header-actions { position: relative; gap: .7rem; }
.pointer-settings {
  margin: 0;
  padding: 0;
  border: 0;
}
.pointer-settings > summary {
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  margin: 0;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 50%;
  list-style: none;
  color: var(--muted);
  font-size: .99rem;
}
.pointer-settings > summary::-webkit-details-marker { display: none; }
.pointer-settings[open] > summary, .pointer-settings > summary:hover {
  color: var(--metal);
  border-color: var(--border);
  background: var(--soft);
}
.pointer-settings > summary:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.pointer-settings-panel {
  position: absolute;
  top: calc(100% + .52rem);
  right: 0;
  width: min(14rem, calc(100vw - 2rem));
  padding: .85rem 1rem;
  border: 1px solid var(--border);
  border-radius: .75rem;
  background: var(--surface);
  box-shadow: var(--shadow);
  color: var(--text);
}
.atlas-header .header-actions .button, .atlas-header .header-actions button, .atlas-header .mobile-nav-toggle {
  min-height: 38px;
  padding: .45rem 1rem;
  border: 1px solid var(--border);
  border-radius: 99px;
  background: transparent;
  color: var(--text);
  font-size: .8rem;
  font-weight: 550;
}
.atlas-header .header-actions .icon-button {
  width: 38px;
  border-color: transparent;
  padding: .4rem;
  color: var(--muted);
}
.atlas-header .header-actions :is(button, a):hover, .atlas-header .mobile-nav-toggle:hover {
  border-color: var(--metal);
  background: var(--soft);
  filter: none;
}
.atlas-footer { padding-block: 2rem; color: var(--muted); }
.atlas-footer a { color: var(--metal); }
.route-loading {
  display: grid;
  place-items: center;
  align-content: center;
  gap: .85rem;
  min-height: min(42rem, calc(100svh - var(--site-header-height) - 7rem));
  padding: 4rem 1rem;
  color: var(--muted);
  font-size: .9rem;
}
.loading-orbit {
  width: 2.4rem;
  height: 2.4rem;
  border: 1px solid color-mix(in srgb, var(--accent) 28%, var(--border));
  border-right-color: var(--accent);
  border-radius: 50%;
  animation: route-orbit .9s linear infinite;
}
@keyframes route-orbit { to { rotate: 360deg; } }
@media (prefers-reduced-motion: reduce) { .loading-orbit { animation: none; } }
@media (max-width: 760px) {
  .atlas-header { height: auto; min-height: 60px; padding-block: .55rem; gap: .35rem; }
  .atlas-header .brand { gap: .28rem; }
  .atlas-header .brand-name { font-size: 1.22rem; }
  .atlas-header .orbital-mark { width: 2rem; height: 1.8rem; }
  .atlas-header .brand-sub { display: none; }
  .atlas-header .header-actions { gap: .12rem; }
  .atlas-header .header-actions .button, .atlas-header .header-actions button, .atlas-header .mobile-nav-toggle {
    min-height: 36px;
    padding: .35rem .63rem;
    font-size: .75rem;
  }
  .atlas-header .header-actions .icon-button { width: 2rem; padding: .25rem; }
  .pointer-settings > summary { width: 2rem; height: 36px; }
  .atlas-header nav.open { flex-wrap:wrap; justify-content: space-between; gap: .25rem; padding: .3rem 0 .45rem; border-top: 1px solid #bec6d326; }
  .atlas-header nav a { padding: .66rem .25rem; }
}
@media (max-width: 366px) {
  .site-header.atlas-header { padding-inline: .65rem; gap: .2rem; }
  .atlas-header .header-actions .button, .atlas-header .header-actions button, .atlas-header .mobile-nav-toggle { padding-inline: .46rem; }
  .atlas-header .brand { min-width: 2.15rem; min-height: 2.25rem; }
}
/* Keep all six site destinations reachable after leaving the workspace. */
@media (min-width: 761px) and (max-width: 940px) {
  .atlas-header { padding-inline: 2.5vw; gap: .8rem; }
  .atlas-header .brand-sub { display: none; }
  .atlas-header nav, .atlas-header .header-actions { white-space: nowrap; }
}
@media (max-width: 940px) {
  .atlas-header.member-header {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    gap: 0 1.2vw;
    padding: 0 2.3vw;
    white-space: nowrap;
  }
  .member-header #site-nav {
    display: flex;
    order: initial;
    flex-wrap: nowrap;
    gap: 0;
    justify-self: center;
    width: min(100%, 25rem);
    padding: 0;
  }
  .member-header #site-nav a {
    flex: 1 0 auto;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    padding: 0;
    font-size: .86rem;
    text-decoration: none;
    touch-action: manipulation;
  }
  .member-header #site-nav a:focus-visible { outline-offset: -3px; border-radius: .4rem; }
  .member-header #site-nav a:active { color: var(--metal); }
  .member-header #site-nav a.router-link-exact-active::after { bottom: .22rem; }
  .member-header .header-actions { gap: .12rem; z-index: 1; }
  .member-header .header-actions :is(.button, button) {
    min-height: 40px;
    min-width: 44px;
    padding-inline: .7rem;
    font-size: .8rem;
  }
  .member-header .header-actions .icon-button, .member-header .pointer-settings > summary {
    width: 44px;
    height: 44px;
    padding: 0;
  }
  .member-header .header-actions > .button { background: var(--soft); border-color: transparent; }
  .member-header .header-actions > button:last-child { color: var(--muted); border-color: transparent; }
}
@media (max-width: 659px) {
  :global(#app:has(> .member-header)) { --site-header-height: 94px; }
  .atlas-header.member-header {
    grid-template-columns: 1fr auto;
    grid-template-rows: 49px 44px;
    padding-inline: max(.5rem, env(safe-area-inset-left)) max(.5rem, env(safe-area-inset-right));
    gap: 0;
  }
  .member-header .brand { justify-self: start; margin-inline-start: .35rem; min-height: 44px; }
  .member-header #site-nav {
    grid-row: 2;
    grid-column: 1 / -1;
    width: 100%;
    border-top: 1px solid color-mix(in srgb, var(--border) 62%, transparent);
  }
  .member-header #site-nav a { min-width: 0; font-size: clamp(.78rem, 3.55vw, .9rem); }
  .member-header .pointer-settings-panel {
    top: calc(100% + 3.35rem);
    max-height: calc(100dvh - 7rem);
    overflow-y: auto;
  }
}
@media (max-width: 319px) {
  .member-header .brand { margin-inline-start: 0; }
  .atlas-header .brand-name { display: none; }
}
@media (max-width: 659px) and (max-height: 480px) {
  .atlas-header.member-header { position: relative; }
}
@media (prefers-reduced-motion: no-preference) {
  .member-header #site-nav a.router-link-exact-active::after { animation: reveal-site-link .2s ease-out; }
  @keyframes reveal-site-link { from { opacity: .4; transform: scaleX(.35); } }
}
</style>
