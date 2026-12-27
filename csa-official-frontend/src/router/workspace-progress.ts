import { computed, shallowRef } from 'vue'
import type { Router, RouteLocationNormalized } from 'vue-router'

const pending = shallowRef<RouteLocationNormalized>()
export const pendingWorkspacePath = computed(() => pending.value?.path)

export function trackWorkspaceNavigation(router: Router) {
  // Session validation and lazy imports run before the router commits a view.
  router.beforeEach((to, from) => {
    pending.value = from.meta.requiresAuth || to.meta.requiresAuth ? to : undefined
  })
  function finish(to: RouteLocationNormalized) {
    if (pending.value === to) pending.value = undefined
  }
  router.afterEach(finish)
  router.onError((_error, to) => finish(to))
}
