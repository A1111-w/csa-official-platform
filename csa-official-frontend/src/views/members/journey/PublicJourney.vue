<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import type { MemberCard, PageContent } from '@/services/member-pages'
import { memberPath, type EditorialStory } from '../collection'
import { journeySeat } from '../keepsakes/context'
import { useGalleryReturn, useMemberOrigin } from '../navigation'
import { publicBook } from './public-book'
import JourneyScene from './JourneyScene.vue'

const props = defineProps<{
  member: MemberCard
  story?: EditorialStory
  content?: Partial<PageContent> | null
  next?: MemberCard | null
  frozen?: boolean
}>()
const emit = defineEmits<{ play: [] }>()
const model = computed(() => publicBook({ member: props.member, content: props.content || null }, props.story))
const route = useRoute()
const glow = ref(route.query.sky === 'glow' && route.query.view === 'journey')
const origin = useMemberOrigin()
const query = computed(()=>({view:'journey', sky:glow.value?'glow':undefined}))
const root = ref<HTMLElement>()
const dialog = computed(() => root.value?.closest("dialog"))
const scene = ref<InstanceType<typeof JourneyScene>>()
const returnToGallery = useGalleryReturn()
function visit() {
  if (dialog.value && !dialog.value.open) dialog.value.showModal()
  root.value?.scrollIntoView({ behavior: 'instant', block: 'start' })
  scene.value?.visit()
}
function back() {
  if (dialog.value) { dialog.value.close(); return }
  const link = document.querySelector<HTMLElement>('[aria-controls="journey"]')
  link?.focus({ preventScroll:true })
  window.scrollTo({ top:0, behavior:'instant' })
}
let start = 0
function openRoute() {
  cancelAnimationFrame(start)
  if (route.query.view === 'journey') start = requestAnimationFrame(visit)
}
// Keep the existing sound session, with its controls clear of the landscape
// and the reading panel as soon as the controls enter the viewport.
const seat = ref<HTMLDivElement>()
let observer: IntersectionObserver | undefined
onMounted(() => {
  openRoute()
  if (!props.story || !root.value || typeof IntersectionObserver !== 'function') return
  observer = new IntersectionObserver(entries => {
    if (entries.at(-1)!.isIntersecting) journeySeat.value = seat.value
    else if (journeySeat.value === seat.value) journeySeat.value = undefined
  }, { rootMargin:'-72px 0px 0px 0px' })
  observer.observe(root.value)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(start)
  observer?.disconnect()
  if (journeySeat.value === seat.value) journeySeat.value = undefined
})
watch(() => route.query.view, openRoute)
defineExpose({ visit })
</script>

<template>
  <component :is="content?.mode === 'custom' ? 'dialog' : 'div'"
    class="j-public" :aria-label="content?.mode === 'custom' ? '2D 简历' : undefined" data-pointer-effects-ignore>
    <div ref="root" id="journey" :class="{ 'j-inline': !story }">
      <JourneyScene ref="scene" :book="model" :start-sky="glow" @sky="glow=$event" :frozen="frozen" @action="story ? emit('play') : back()">
        <template #tools><button class="j-back" type="button" @click="back" :aria-label="content?.mode==='custom' ? '关闭' : '回到主页'"><template v-if="content?.mode==='custom'">关闭</template><template v-else><span>回到</span>主页 ↑</template></button></template>
        <template #after="{ station }">
          <RouterLink v-if="station === 3 && !story && content?.mode && content.mode !== 'template'" class="j-gallery" :to="{path:'/members',query}" @click.capture="returnToGallery">查看成员主页 →</RouterLink>
        </template>
      </JourneyScene>
      <nav v-if="story" class="j-nav" aria-label="浏览场景简历">
        <RouterLink :to="{path:'/members',query}" @click.capture="returnToGallery">← 返回成员目录</RouterLink>
        <div ref="seat" class="studio-audio-seat"/>
        <RouterLink v-if="next" :to="{path:memberPath(next.id),query,state:origin}">下一份简历 · {{ next.name }} →</RouterLink>
      </nav>
    </div>
  </component>
</template>
<style scoped>
.j-public { display:block; margin:0; padding:0; min-width:0; }
dialog.j-public { margin:auto; width:min(94vw,80rem); max-width:none; max-height:92dvh; color:inherit; border:1px solid #ffffff49; border-radius:1rem; background:#112233; overscroll-behavior:contain; }
dialog.j-public:not([open]) { display:none; }
dialog.j-public::backdrop { background:#020c1bd4; }
#journey { min-width:0; }
.j-public :deep(.journey:not(.j-expanded)) { padding-inline:max(4%, (100% - 91rem) / 2); }
.j-inline { scroll-margin-top:5rem; margin-top:1rem; border-radius:1rem; overflow:hidden; }
dialog .j-inline { margin:0; scroll-margin-top:0; }
.j-public .j-back,.j-public .j-nav a,.j-public .j-gallery {
  display:inline-flex; min-height:44px; justify-content:center; align-items:center;
  background:none; color:inherit; border:none; padding:.25rem; margin:0; font:600 .9rem/1.4 system-ui,sans-serif;
  cursor:pointer; text-decoration:none; box-shadow:none;
}
.j-public .j-back { color:var(--j-faint); }
.j-public .j-back:hover,.j-public .j-nav a:hover,.j-gallery:hover { text-decoration:underline; text-underline-offset:.3em; }
.j-public .j-nav {
  display:flex; align-items:center; flex-wrap:wrap; justify-content:space-between; gap:.3rem;
  padding:.6rem max(4%, (100% - 91rem) / 2); border-bottom:1px solid currentColor;
  color:inherit; background:transparent;
}
.j-public .j-nav .studio-audio-seat { display:contents; }
.j-public .j-nav .studio-audio-seat:empty { display:none; }
@media(max-width:500px) {
  .j-public .j-nav :deep(.listening-dock) { order:1; margin-inline:auto; max-width:100%; }
  .j-public .j-nav .studio-audio-seat:has(.listening-dock) { display:flex; justify-content:center; width:100%; order:1; padding:0; }
}
.j-public .j-gallery { color:var(--j-accent); }
@container scenebook (width < 23rem) { .j-public .j-back span { display:none; } }
@container scenebook (width < 40rem) {
  .j-public .j-back { font-size:.82rem; padding:0; }
}
</style>
