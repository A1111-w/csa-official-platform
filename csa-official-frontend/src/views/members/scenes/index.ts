import { defineAsyncComponent, type AsyncComponentLoader, type Component } from 'vue'
import type { EditorialSlug } from '../collection'
import ScenePending from './ScenePending.vue'

const preloads = () => Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="modulepreload"]'))

function scene(loader: AsyncComponentLoader) {
  return defineAsyncComponent({
    async loader() {
      const previous = new Set(preloads())
      try {
        return await loader()
      } catch (cause) {
        // WebKit can reuse a failed module preload even after location.reload().
        // Remember only new, same-origin scripts requested by this scene.
        const assets = preloads().filter(link => !previous.has(link)).map(link => new URL(link.href))
          .filter(url => url.origin === location.origin && url.pathname.endsWith('.js')).map(url => url.href)
        throw Object.assign(new Error('互动加载失败', { cause }), { assets })
      }
    },
    loadingComponent: ScenePending,
    errorComponent: ScenePending,
    delay: 150,
  })
}

// This is a closed, typed list. No author-supplied string is used to import code.
export const scenes = {
  'lin-zhiyuan': scene(() => import('./LanternTrail.vue')),
  'chen-yingxue': scene(() => import('./StickerPhone.vue')),
  'zhou-baichuan': scene(() => import('./SnowPack.vue')),
  'xu-peining': scene(() => import('./SignalDial.vue')),
  'he-yishan': scene(() => import('./PaperWish.vue')),
  'luo-yuhang': scene(() => import('./StarLens.vue')),
  'gu-mingche': scene(() => import('./RainGarden.vue')),
  'shen-jiahe': scene(() => import('./KeyMelody.vue')),
  'tang-yuqing': scene(() => import('./SandClock.vue')),
  'jiang-shuning': scene(() => import('./PaperCafe.vue')),
  'cheng-siyuan': scene(() => import('./BeadMatch.vue')),
} satisfies Record<Exclude<EditorialSlug, 'wang-yuwei'>, Component>

export type SceneProps = { active: boolean, visible: boolean }
