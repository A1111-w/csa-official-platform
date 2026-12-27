const scenes = {
  '/dashboard': 'overview',
  '/dashboard/profile': 'profile',
  '/dashboard/resources': 'resources',
  '/dashboard/ai': 'ai',
  '/dashboard/resume': 'resume',
} as const

export type MemberScene = typeof scenes[keyof typeof scenes]
export function memberSceneFor(path: string): MemberScene | undefined {
  return Object.hasOwn(scenes, path) ? scenes[path as keyof typeof scenes] : undefined
}
