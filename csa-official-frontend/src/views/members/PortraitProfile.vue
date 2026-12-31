<script setup lang="ts">
import PortraitPlayer from '../desk/music/PortraitPlayer.vue'
import Studio from './keepsakes/Studio.vue'
import JourneyJump from './journey/JourneyJump.vue'
import PublicJourney from './journey/PublicJourney.vue'
import StudioJump from './keepsakes/StudioJump.vue'
import { records } from './keepsakes'
import { audioBus } from './keepsakes/context'
import PaintedScene from '@/art/PaintedScene.vue'
import { defineAsyncComponent, h, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import TokenArt from './theatre/TokenArt.vue'
import AsideChat from './AsideChat.vue'
import Kit from './theatre/Kit.vue'
import { cast } from './theatre/cast'
import { scenes } from './scenes'
import './scenes/scene.css'
import { office, type MemberCard } from '@/services/member-pages'
import { memberPath, type EditorialStory } from './collection'
import PortraitMark from './PortraitMark.vue'
import BinarySearch from './exercises/BinarySearch.vue'
import LastSeat from './exercises/LastSeat.vue'
import SmallestExample from './exercises/SmallestExample.vue'
import ResponseDesk from './exercises/ResponseDesk.vue'
import QueueCards from './exercises/QueueCards.vue'
import ReadmeCheck from './exercises/ReadmeCheck.vue'
import CampusRoute from './exercises/CampusRoute.vue'
import FocusWalk from './exercises/FocusWalk.vue'
import PracticeTime from './exercises/PracticeTime.vue'
import WorkshopBrief from './exercises/WorkshopBrief.vue'
import PointerCount from './exercises/PointerCount.vue'
import './portrait-themes.css'
import './exercises/exercise.css'
import './theatre/stage.css'
import './theatre/performers.css'
import './editions/common.css'
import { editions } from './editions'

type Portrait = Exclude<EditorialStory, { slug: 'wang-yuwei' }>
const props = defineProps<{ member: MemberCard, story: Portrait, next: MemberCard | null, copied: boolean }>()
defineEmits<{ share:[], return:[event:MouseEvent] }>()
const lead = cast[props.story.slug]
const edition = editions[props.story.slug]
const pocket = ref<HTMLElement>()
// Keep the action usable if a spotty connection loses one drawing chunk.
const figure = defineAsyncComponent(async () => {
  try { return (await lead.figure()).default }
  catch { return () => h(TokenArt,{icon:lead.items[0][0],class:'companion stand-in'}) }
})
const activities = {
  'lin-zhiyuan': BinarySearch, 'chen-yingxue': LastSeat, 'zhou-baichuan': SmallestExample,
  'xu-peining': ResponseDesk, 'he-yishan': QueueCards, 'luo-yuhang': ReadmeCheck,
  'gu-mingche': CampusRoute, 'shen-jiahe': FocusWalk, 'tang-yuqing': PracticeTime,
  'jiang-shuning': WorkshopBrief, 'cheng-siyuan': PointerCount,
}
const exercise = ref<HTMLElement>()
const hero = ref<HTMLElement>()
const opener = ref<HTMLButtonElement>()
const panel = ref<HTMLElement>()
const active = ref(false)
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
const journey = ref<InstanceType<typeof PublicJourney>>()
const keepsake=ref<InstanceType<typeof Studio>>()
const paused = ref(reduced.matches)
const visible = ref(!document.hidden)
let inView = true
let observer: IntersectionObserver | undefined
// Only the painted figure looks at the pointer. Never move a focusable touch target.
const actor = ref<HTMLButtonElement>()
// A cue lives on the joint it animates. Repeated clicks replace the last gesture.
const gestures = {
  flash: { filter:['none','drop-shadow(0 0 16px #ffd451) brightness(1.36)','none'] },
  wave: { rotate:['0deg','-15deg','12deg','-10deg','0deg'] },
  swing: { rotate:['0deg','7deg','-8deg','4deg','0deg'] },
  flap: { rotate:['0deg','16deg','-4deg','12deg','0deg'] },
  hop: { translate:['0 0','0 -20px','0 2px','0 -6px','0 0'] },
  turn: { rotate:['0deg','30deg','0deg'] },
}
let gesture:Animation | undefined
function react() {
  const item = actor.value?.querySelector<SVGElement>('[data-cue]')
  if (!item?.animate || paused.value || !visible.value || active.value) return
  const frames = gestures[item.dataset.cue as keyof typeof gestures]
  gesture?.cancel()
  gesture = item.animate(frames, {duration:930,easing:'ease-in-out'})
}
watch([paused,visible,active],() => {
  if (paused.value || !visible.value || active.value) gesture?.cancel()
})
let frameId = 0
function look(event?:PointerEvent) {
  if (frameId) cancelAnimationFrame(frameId)
  if (paused.value || active.value || !visible.value || event?.pointerType === 'touch') return
  frameId = requestAnimationFrame(() => {
    frameId = 0
    const button = actor.value
    if (!button || active.value || paused.value || !visible.value) return
    const box = button.getBoundingClientRect()
    const offset = (v:number) => Math.max(-1, Math.min(1,v)) * 5 + 'px'
    const x = event ? (event.clientX-box.left-box.width*.46) / (box.width*.53) : 0
    const y = event ? (event.clientY-box.top-box.height*.38) / (box.height*.55) : 0
    button.style.setProperty('--look-x',offset(x))
    button.style.setProperty('--look-y',offset(y))
  })
}
function updateMotion() { paused.value = reduced.matches }
function visibility() { visible.value = inView && !document.hidden }
onMounted(() => {
  reduced.addEventListener('change', updateMotion)
  document.addEventListener('visibilitychange', visibility)
  if (hero.value && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(([item]) => {
      inView = item.isIntersecting
      visibility()
    })
    observer.observe(hero.value)
  }
})
onBeforeUnmount(() => {
  reduced.removeEventListener('change', updateMotion)
  document.removeEventListener('visibilitychange', visibility)
  observer?.disconnect()
  gesture?.cancel()
  cancelAnimationFrame(frameId)
})
let returnToActor = false
async function reveal(value: boolean, fromActor = false) {
  if (active.value === value) {
    if (value) {
      panel.value?.focus({ preventScroll:true })
      hero.value?.scrollIntoView({ block:'start', behavior:'instant' })
    }
    return
  }
  if (value) returnToActor = fromActor
  active.value = value
  await nextTick()
  const target = value ? panel.value : returnToActor ? actor.value : opener.value
  target?.focus({ preventScroll:true })
  const frame = hero.value
  if (!frame || !target) return
  // Phones put the drawing above the panel or beside it in landscape.
  // Anchor the frame so even a tall control panel leaves every key in view.
  if(value && window.innerWidth<=784) {
    frame.scrollIntoView({block:'start',behavior:'instant'})
    return
  }
  const rect = frame.getBoundingClientRect()
  if (rect.top < 0 || target.getBoundingClientRect().bottom > window.innerHeight - 8) {
    const tallScreen = frame.offsetHeight <= window.innerHeight
    const destination = tallScreen ? frame : target
    destination.scrollIntoView({ block:tallScreen ? 'start' : 'center', behavior:'instant' })
  }
}
function visitExercise() {
  const still = paused.value
  const panel = exercise.value
  if (!panel) return
  panel.focus({ preventScroll: true })
  const style = getComputedStyle(panel)
  const room = window.innerHeight - parseFloat(style.scrollMarginTop) - parseFloat(style.scrollMarginBottom)
  panel.scrollIntoView({ block: panel.offsetHeight > room ? 'start' : 'center', behavior: still ? 'instant' : 'smooth' })
}
async function showFeedback(event: MouseEvent) {
  const button = event.target instanceof Element ? event.target.closest('button') : null
  if (!button) return
  await nextTick()
  const id = button.getAttribute('aria-controls')
  const result = id ? document.getElementById(id) : exercise.value?.querySelector<HTMLElement>('[role="status"]')
  if (result?.offsetHeight && result.getBoundingClientRect().bottom > window.innerHeight - 8) {
    result.scrollIntoView({ block: 'end', behavior: 'instant' })
  }
}
</script>

<template>
  <article class="folio profile" :data-portrait="story.slug">
    <header ref="hero" class="portrait" :data-scene-playing="!paused || undefined" :class="{ playing:active, still:paused || !visible }"
      @keydown.esc="reveal(false)" @pointermove.passive="look" @pointerleave="look()">
      <PaintedScene class="backdrop" :name="story.slug" :detail="active"/>
      <nav class="rail" aria-label="个人主页操作" data-pointer-effects-ignore>
        <RouterLink to="/members" @click.capture="$emit('return', $event)">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>
          成员主页
        </RouterLink>
        <JourneyJump @click="journey?.visit()"/>
        <StudioJump :slug="story.slug" @click="keepsake?.visit()"/>
        <PortraitPlayer :story="{slug:story.slug,record:records[story.slug]}" :bus="audioBus"/>
        <button class="motion" type="button" :aria-label="paused?'开启动效':'暂停动效'" :title="paused?'开启动效':'暂停动效'" @click="paused=!paused">
          <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">
            <circle cx="12" cy="12" r="10"/>
            <path v-if="paused" d="m10 8 6 4-6 4Z" fill="currentColor"/><path v-else d="M10 9v6m4-6v6"/>
          </svg>
        </button>
        <button type="button" class="send" :aria-label="copied?'链接已复制':'分享主页'" @click="$emit('share')">
          <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M21 13v8H3V3h8m0 10L21 3m-6 0h6v6"/></svg>
          <span class="share-title">{{ copied ? '链接已复制' : '分享主页' }}</span>
        </button>
      </nav>
      <component :is="edition" cover>
        <template #office><p class="office"><span>{{ member.department }}</span>{{ office(member) }}</p></template>
        <template #name>
          <div class="nameplate"><h1>{{ member.name }}</h1><span class="seal" aria-hidden="true">{{ lead.seal }}</span></div>
        </template>
        <template #quote><p class="lead">{{ story.headline }}</p></template>
        <template #play>
          <button ref="opener" type="button" class="scene-opener" :aria-label="story.play" aria-controls="play-space" data-pointer-effects-ignore @click="reveal(true)">
            <span class="play-tag"><PortraitMark :slug="story.slug" />{{ story.play }}</span>
          </button>
        </template>
        <template #learn>
          <button class="try" type="button" aria-controls="exercise" @click="visitExercise">
            {{ story.invitation }}<span aria-hidden="true">↓</span>
          </button>
        </template>
        <template #kit><Kit :slug="story.slug" :pocket="pocket" @inspect="react" /></template>
        <template #actor>
          <button ref="actor" type="button" class="actor-hit" data-pointer-effects-ignore
            aria-controls="play-space" :aria-label="lead.companion+'，'+story.play" @click="reveal(true,true)">
            <component :is="figure" class="companion" aria-hidden="true" />
          </button>
        </template>
      </component>
      <div ref="pocket" class="pocket" />
      <div class="byline">
        <div id="play-space" ref="panel" class="play-space" data-pointer-effects-ignore
          :role="active ? 'region' : undefined" :aria-label="active ? story.play : undefined" :tabindex="active ? -1 : undefined">
          <div v-if="active" class="play-title">
            <div><span>{{ member.name }}</span><h2>{{ story.play }}</h2></div>
            <button class="fold" type="button" aria-label="收起互动" title="收起互动" @click="reveal(false)">
              <svg viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg>
            </button>
          </div>
          <component :is="scenes[story.slug]" :active="active" :visible="visible" />
        </div>
      </div>
    </header>
    <PublicJourney ref="journey" :story="story" :next="next" :frozen="paused" :member="member" @play="reveal(true)"/>
    <Studio ref="keepsake" :slug="story.slug" :paused="paused"/>
    <component :is="edition">
      <template #bio>
        <section id="about-me" tabindex="-1" class="bio" aria-labelledby="chapter">
          <h2 id="chapter">{{ story.chapter }}</h2>
          <div class="prose"><p v-for="line in story.about.split('\n')" :key="line">{{ line }}</p></div>
        </section>
      </template>
      <template #skills>
        <ul class="skills" aria-label="兴趣与技术">
          <li v-for="s in story.skills" :key="s">{{ s }}</li>
        </ul>
      </template>
      <template #chat><AsideChat :story="story" :name="member.name" /></template>
      <template #exercise>
        <section id="exercise" ref="exercise" class="exercise" tabindex="-1" :aria-label="story.invitation" data-pointer-effects-ignore @click="showFeedback">
          <component :is="activities[story.slug]" />
        </section>
      </template>
      <template #reading="{ title }">
        <section class="reading" aria-labelledby="reading-title">
          <h2 id="reading-title">{{ title }}</h2>
          <ol class="work">
            <li v-for="item in story.projects" :key="item.title">
              <RouterLink :to="item.url">
                <span><strong>{{ item.title }}</strong><small>{{ item.description }}</small></span>
                <span aria-hidden="true">→</span>
              </RouterLink>
            </li>
          </ol>
        </section>
      </template>
    </component>
    <footer class="end">
      <RouterLink to="/members/studio">搭建我的主页 ↗</RouterLink>
      <a :href="lead.license" download>题字字体许可</a>
      <RouterLink v-if="next" :to="memberPath(next.id)">下一位 · {{ next.name }} →</RouterLink>
    </footer>
  </article>
</template>
