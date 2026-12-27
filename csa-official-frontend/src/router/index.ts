import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { dashboardMenu } from '@/config/menu'
import { trackWorkspaceNavigation } from './workspace-progress'
import { sessionGuard } from './guard'
import HomeView from '@/views/public/HomeView.vue'

const dashboardViews = {
  '/dashboard': () => import('@/views/DashboardView.vue'),
  '/dashboard/profile': () => import('@/views/admin/ProfileView.vue'),
  '/dashboard/resources': () => import('@/views/business/ResourcesView.vue'),
  '/dashboard/ai': () => import('@/views/admin/AgentView.vue'),
  '/dashboard/resume': () => import('@/views/business/ResumeView.vue'),
  '/dashboard/resume-reviews': () => import('@/views/business/ResumeReviewsView.vue'),
  '/dashboard/collaborations': () => import('@/views/business/CompetitionsView.vue'),
  '/dashboard/competitions': () => import('@/views/business/CompetitionsView.vue'),
  '/dashboard/vote': () => import('@/views/business/VoteView.vue'),
  '/dashboard/departments': () => import('@/views/business/DepartmentsView.vue'),
  '/dashboard/audit': () => import('@/views/admin/AuditView.vue'),
  '/dashboard/contributions': () => import('@/views/admin/ContributionsView.vue'),
  '/dashboard/member-export': () => import('@/views/admin/MemberExportView.vue'),
  '/dashboard/carousels': () => import('@/views/admin/CarouselsView.vue'),
  '/dashboard/settings': () => import('@/views/admin/SettingsView.vue'),
}

export const routes: RouteRecordRaw[] = [
  { path: '/', component: HomeView, meta: { title: '首页', pointerEffects: true } },
  { path: '/about', component: () => import('@/views/public/AboutView.vue'), meta: { title: '关于协会', pointerEffects: true } },
  { path: '/members', component: () => import('@/views/members/MemberGallery.vue'), meta: { title: '成员主页', pointerEffects: true } },
  { path: '/members/studio', component: () => import('@/views/members/MemberStudio.vue'), meta: { title: '搭建我的主页' } },
  { path: '/members/:slug', component: () => import('@/views/members/MemberPageView.vue'), meta: { title: '个人主页', pointerEffects: true } },
  { path: '/contributors', component: () => import('@/views/public/ContributorsView.vue'), meta: { title: '贡献者', pointerEffects: true } },
  { path: '/privacy', component: () => import('@/views/public/PrivacyView.vue'), meta: { title: '隐私政策', pointerEffects: true } },
  { path: '/resources', component: () => import('@/views/business/ResourcesView.vue'), meta: { title: '资源库', pointerEffects: true } },
  { path: '/competitions', component: () => import('@/views/public/PublicCompetitionsView.vue'), meta: { title: '竞赛活动', pointerEffects: true } },
  ...['login', 'register', 'forgot-password', 'reset-password'].map(path => ({
    path: '/' + path, component: () => import('@/views/auth/AuthView.vue'),
    meta: { title: ({ login: '登录', register: '注册', 'forgot-password': '找回密码', 'reset-password': '重置密码' } as Record<string,string>)[path], pointerEffects: true },
  })),
  { path: '/dashboard/apps', component: dashboardViews['/dashboard'], meta: { title: '全部功能', requiresAuth: true, minLevel: 0 } },
  ...dashboardMenu.map(item => ({
    path: item.href, component: dashboardViews[item.href as keyof typeof dashboardViews],
    meta: { title: item.title, requiresAuth: true, minLevel: item.minLevel },
  })),
  { path: '/forbidden', component: () => import('@/views/StatusView.vue'), props: { kind: 'forbidden' }, meta: { title: '权限不足' } },
  { path: '/session-error', component: () => import('@/views/StatusView.vue'), props: { kind: 'session' }, meta: { title: '会话检查失败' } },
  { path: '/:pathMatch(.*)*', component: () => import('@/views/StatusView.vue'), props: { kind: 'missing' }, meta: { title: '页面未找到' } },
]
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, saved) {
    if (to.path === '/competitions' && from.path === to.path && from.query.event !== to.query.event) return false
    return saved ?? { top: 0 }
  },
})
// A direct URL ending in / still matches the same record in Vue Router.
// Normalize it first so the mobile tabs, logout and history agree on the page.
router.beforeEach(to => {
  const canonical = to.matched[0]?.path
  if (to.meta.requiresAuth && canonical && canonical !== to.path && canonical === to.path.replace(/\/+$/, '').toLowerCase()) {
    return { path: canonical, query: to.query, hash: to.hash, replace: true }
  }
})
trackWorkspaceNavigation(router)
router.beforeEach(sessionGuard)
router.afterEach(to => { document.title = String(to.meta.title || '官网') + ' · CSA 计算机协会' })
export default router
