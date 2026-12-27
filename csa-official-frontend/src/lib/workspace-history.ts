import { ref } from 'vue'

const sessions = ref<{ user: string; paths: string[] }>({ user: '', paths: [] })
function storageKey(user: string) { return 'csa:workspace:recent:' + encodeURIComponent(user) }

export function recentWorkspacePaths(user: string) {
  if (sessions.value.user === user) return sessions.value.paths
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(storageKey(user)) || '[]')
    return Array.isArray(stored) ? stored.filter((p): p is string => typeof p === 'string').slice(0, 4) : []
  } catch { return [] }
}

export function rememberWorkspacePath(user: string, path: string) {
  if (!user || path === '/dashboard') return
  const paths = [path, ...recentWorkspacePaths(user).filter(p => p !== path)].slice(0, 4)
  sessions.value = { user, paths }
  try { sessionStorage.setItem(storageKey(user), JSON.stringify(paths)) } catch { /* Keep this session in memory. */ }
}
