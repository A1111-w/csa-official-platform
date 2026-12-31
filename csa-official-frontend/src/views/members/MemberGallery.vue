<script setup lang="ts">
import PaintedScene from '@/art/PaintedScene.vue'
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { coverScene, memberPages, office, type MemberCard } from '@/services/member-pages'
import { directoryCards, memberPath, storyFor } from './collection'
import StampBook from './keepsakes/StampBook.vue'
import {records} from './keepsakes'
import {catalogue} from './keepsakes/catalogue'
import PortraitMark from './PortraitMark.vue'
import './portrait-themes.css'
import { useRoute } from 'vue-router'
import JourneyPoster from './journey/JourneyPoster.vue'
import { landscape } from './journey/public-book'
import { landscapes } from './journey/model'
import { emblems } from './journey/emblems'
import '../public/home/hero-type.css'


const rows = ref<MemberCard[]>([])
// Keep only the search and position in this history entry, never copies of member data.
type GalleryPosition = { journey?: boolean, glow?: boolean, query:string, pages:number, top:number, width:number, focusIndex:number }
const previous = window.history.state?.memberList as GalleryPosition | undefined
const route=useRoute()
const journey = ref(previous?.journey ?? route.query.view === 'journey')
const glow = ref(previous?.glow ?? route.query.sky === 'glow')
const suffix = computed(()=>journey.value ? '?view=journey'+(glow.value?'&sky=glow':'') : '')
const search = ref(typeof previous?.query === 'string' ? previous.query : '')
const field = ref<HTMLInputElement>()
const postcards = ref<HTMLElement>()
let restore = previous
function clearFilter() {
  search.value = ''
  field.value?.focus()
}
onBeforeRouteLeave((_to, from) => {
  const { state } = window.history
  if (state?.current !== from.fullPath) return
  const focusIndex = postcards.value
    ? Array.from(postcards.value.children).findIndex(card => card.matches(':focus-visible')) : -1
  const memberList: GalleryPosition = {
    journey:journey.value, glow:glow.value, query:search.value, pages:page.value, top:window.scrollY, width:window.innerWidth, focusIndex,
  }
  window.history.replaceState({ ...state, memberList }, '')
})
const page = ref(0)
const more = ref(false)
const pending = ref(false)
const failed = ref(false)
const cards = computed(() => directoryCards(rows.value, search.value).map(member => {
  const story = storyFor(member.id)
  return { member, story, realm:story?.slug || landscape(member.theme, member.id), picture:story?.slug || coverScene(member.theme) }
}))
let sequence = 0
async function load() {
  const key = ++sequence
  pending.value = true
  failed.value = false
  try {
    const saved = restore
    // The router restores scroll before an asynchronous list has its final height.
    // Re-fetch the previously opened pages, unless the user starts a new search.
    do {
      const result = await memberPages.list(page.value + 1, search.value.trim())
      if (key !== sequence) return
      const seen = new Set(rows.value.map(r => r.id))
      rows.value.push(...result.records.filter(m => !seen.has(m.id)))
      page.value++
      more.value = result.records.length > 0 && page.value * 12 < result.total
    } while (saved && restore && more.value && page.value < saved.pages)
    if (saved) {
      await nextTick()
      if (restore !== saved || key !== sequence) return
      const sameWidth = saved.width === window.innerWidth
      if (saved.focusIndex >= 0) {
        const card = postcards.value?.children.item(saved.focusIndex)
        if (card instanceof HTMLElement) card.focus({ preventScroll:sameWidth })
      }
      if (sameWidth) window.scrollTo({ top:saved.top, behavior:'instant' })
      restore = undefined
    }
  } catch {
    if (key === sequence) failed.value = true
  } finally {
    if (key === sequence) pending.value = false
  }
}
watch(search, (q, before, onCleanup) => {
  if (before !== undefined) restore = undefined
  sequence++
  rows.value = []
  page.value = 0
  more.value = failed.value = false
  pending.value = true
  const timer = setTimeout(load, q && !restore ? 240 : 0)
  onCleanup(() => clearTimeout(timer))
}, { immediate:true })
onBeforeUnmount(() => { sequence++ })
function stopRestoring() { restore = undefined }
</script>

<template>
  <section class="gallery" @wheel.passive="stopRestoring" @touchstart.passive="stopRestoring" @keydown="stopRestoring">
    <header class="intro">
      <div>
        <h1>成员主页</h1>
        <p>想找人组队，还是找个球搭子？用空格把方向和爱好连起来搜，试试「C++ 羽毛球」。</p>
      </div>
      <div class="links">
        <RouterLink class="button build" to="/members/studio">搭建我的主页 <span aria-hidden="true">↗</span></RouterLink>
        <RouterLink to="/contributors">查看贡献榜 <span aria-hidden="true">→</span></RouterLink>
      </div>
    </header>
    <StampBook/>
    <div class="tools">
      <div class="view-chooser" role="group" aria-label="成员浏览方式">
        <button type="button" :aria-pressed="!journey" @click="journey = false">个人主页</button>
        <button type="button" :aria-pressed="journey" @click="journey = true">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.8"><path d="M3 6 9 3l6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/></svg>
          2D 简历
        </button>
      </div>
      <button v-if="journey" type="button" class="atlas-sky" :aria-pressed="glow" @click="glow=!glow"
        :title="glow ? '恢复所有场景的原景' : '预览旅伴带来的第二种天色'">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path v-if="glow" d="M20.7 14.2a9.4 9.4 0 0 1-11-11 9.3 9.3 0 1 0 11 11Z M17 3v6m-3-3h6"/>
          <g v-else><circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></g>
        </svg>
        <span>{{ glow ? '恢复原景' : '旅伴天色' }}</span>
      </button>
      <div class="find">
        <label>
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10" cy="10" r="6.9"/><path d="m15 15 6 6"/></svg>
          <input ref="field" enterkeyhint="search" v-model="search" type="search" maxlength="96" aria-label="搜索成员主页" placeholder="搜姓名、语言、方向、比赛或爱好" />
        </label>
        <button v-if="search" type="button" class="clear-filter" tabindex="0" aria-label="清空搜索" @click="clearFilter">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2"><path d="m6 6 12 12M18 6 6 18"/></svg>
        </button>
      </div>
      <span class="total" aria-live="polite" aria-atomic="true">
        {{ pending ? '正在查找…' : (more || failed ? '已显示 ' : '共 ') + cards.length + ' 位成员' }}
      </span>
    </div>
    <div v-if="cards.length" ref="postcards" class="postcards" :class="{ atlas:journey }">
      <RouterLink v-for="{member, story, picture, realm} in cards" :key="member.id" :to="memberPath(member.id) + suffix"
        :aria-label="'查看' + member.name + (journey ? '的 2D 简历' : '的个人主页')" class="postcard" tabindex="0" :data-portrait="story?.slug"
        :aria-describedby="story ? 'intro-' + story.slug : undefined">
        <div class="horizon">
          <span class="record" v-if="!journey && story">
            <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
              <path d="M2 7v4m3.5-7v10M9 2v14m3.5-11v8M16 7v4"/>
            </svg>{{ records[story.slug].title }}
          </span>
          <JourneyPoster v-if="journey" :key="realm" :realm="realm" :alternate="glow" wide><PaintedScene small :name="picture"/></JourneyPoster>
          <PaintedScene v-else small :name="picture" :class="{founder:member.id===-1}"/>
        </div>
        <div class="identity">
          <div>
            <h2>{{ member.name }}</h2>
            <p class="duty">{{ [member.department, office(member)].filter(Boolean).join(' · ') }}</p>
          </div>
          <div v-if="journey" class="atlas-mark">
            <i lang="en">{{ emblems[realm].title }}</i>
            <span>{{ landscapes[realm] }}</span>
          </div>
          <span aria-hidden="true" class="arrow">↗</span>
        </div>
        <p class="interests" v-if="story">
          <span>{{ records[story.slug].field }}</span><span>{{ records[story.slug].language }}</span><span>{{ records[story.slug].pastime }}</span>
        </p>
        <p v-if="member.headline" :id="story ? 'intro-' + story.slug : undefined" class="motto">{{ member.headline }}</p>
        <div v-if="journey" class="invitation">进入场景简历 <span aria-hidden="true">→</span></div>
        <div v-else-if="story" class="invitation">
          <PortraitMark :slug="story.slug" />{{ story.play }}
          <span class="other-play">{{ catalogue[story.slug].title }}</span><span aria-hidden="true">↗</span>
        </div>
        <span v-if="member.mode==='blog'" class="kind">个人博客</span>
      </RouterLink>
    </div>
    <p v-if="failed" class="feedback" role="alert">部分成员主页暂时无法加载。 <button type="button" class="secondary" @click="load">重试</button></p>
    <p v-else-if="more" class="feedback"><button type="button" class="secondary" :disabled="pending" @click="load">{{ pending ? '正在读取…' : '查看更多成员 ↓' }}</button></p>
    <p v-else-if="!pending && !cards.length" class="feedback">没有找到匹配的成员，试试姓名、部门或其他兴趣。</p>
  </section>
</template>

<style scoped>
.gallery { max-width:calc(82rem + 2 * var(--atlas-gutter)); margin:auto; padding:clamp(2.3rem,5.5vw,5.4rem) var(--atlas-gutter) 5rem; }
.intro,.tools,.identity,.find { display:flex; align-items:center; gap:1rem; }
.intro,.tools,.identity { justify-content:space-between; }
.intro,.tools { flex-wrap:wrap; }
.intro h1 { margin:0; font-size:clamp(2.15rem,4.6vw,4.2rem); line-height:1.2; letter-spacing:-.035em; }
.intro p { color:var(--muted); margin:.7rem 0 0; font-size:1.02rem; }
.build { flex-shrink:0; border-radius:99px; min-height:3rem; padding-inline:1.38rem; gap:1rem; }
.tools { margin:1.15rem 0 1.65rem; padding-top:.5rem; }
.links { display:flex; flex-wrap:wrap; align-items:center; gap:.3rem 1.35rem; }
.links a:not(.build) { display:inline-flex; gap:.3rem; font-weight:600; font-size:.92rem; align-items:center; min-height:44px; }
.total { color:var(--muted); font-size:.88rem; font-variant-numeric:tabular-nums; }
.find { gap:.7rem; width:min(100%,27rem); padding:0 1rem; background:var(--surface); border:1px solid var(--border); color:var(--muted); border-radius:2rem; }
.find label { display:flex; align-items:center; gap:inherit; min-width:0; flex:1; }
.find input::-webkit-search-cancel-button { appearance:none; }
.clear-filter { display:grid; place-items:center; flex:none; width:44px; height:44px; margin-right:-.55rem; padding:0; border:0; border-radius:50%; color:var(--muted); background:transparent; }
.clear-filter:is(:hover,:focus-visible) { background:var(--soft); color:var(--text); }
.clear-filter:focus-visible { outline:2px solid var(--accent); outline-offset:-3px; }
.find input[type=search]:focus { outline:none; box-shadow:none; }
.find:has(input:focus) { outline:2px solid var(--accent); outline-offset:2px; }
.find input::placeholder { color:var(--muted); opacity:1; }
.find input { margin:0; padding:.75rem 0; font-size:1rem; flex:1; min-width:0; border:0; background:none; color:var(--text); box-shadow:none; outline:none; }
.postcards { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:clamp(1rem,2vw,1.65rem); }
.postcard { display:flex; flex-direction:column; position:relative; overflow:hidden; background:var(--surface); border-radius:1.1rem; border:1px solid var(--border); color:var(--text); padding-bottom:1.18rem; overflow-wrap:anywhere; transition:border-color .25s,transform .25s,box-shadow .25s; }
.postcard:is(:hover,:focus-visible) { text-decoration:none; border-color:var(--pen,var(--accent)); transform:translateY(-3px); box-shadow:var(--shadow); }
.record {
  display:inline-flex; position:absolute; z-index:1; bottom:.76rem; left:.86rem; align-items:center; gap:.42rem;
  color:white; background:#081323c9; border:1px solid #fff4; border-radius:1.3rem; backdrop-filter:blur(8px);
  font:550 .77rem/1.34 system-ui,sans-serif; padding:.33rem .69rem;
}
.record svg { color:color-mix(in srgb,var(--spot,#ffdf99),white 55%); }
.interests {
  display:flex; align-items:center; flex-wrap:wrap; gap:.45rem .72rem; margin:.88rem 1.42rem 0;
  font:600 .84rem/1.4 system-ui,sans-serif; color:var(--pen,var(--accent));
}
.interests span + span { border-left:1px solid var(--border); padding-left:.72rem; }
.horizon { position:relative; overflow:hidden; aspect-ratio:2.25/1; background:var(--paper,var(--soft)); }
.horizon .founder { object-position:65% 9%; }
.horizon canvas { width:100%; height:100%; object-fit:cover; display:block; transition:transform .65s; }
.postcard:is(:hover,:focus-visible) canvas { transform:scale(1.055); }
.identity { padding:1.2rem 1.42rem 0; align-items:flex-start; }
.identity h2 { font-size:1.35rem; margin:0; line-height:1.35; }
.duty { font-size:.84rem; margin:.28rem 0 0; color:var(--muted); }
.motto { line-height:1.77; margin:.74rem 1.42rem 1rem; font-size:.97rem; color:var(--text); text-wrap:pretty; }
.invitation { margin:auto 1.42rem 0; padding-top:.85rem; border-top:1px solid var(--border); display:flex; align-items:center; flex-wrap:wrap; gap:.35rem .5rem; font-size:.86rem; font-weight:600; color:var(--pen); }
.other-play::before { content:"·"; color:var(--muted); padding-right:.5rem; }
.invitation > span:last-child { margin-left:auto; }
.arrow { flex:none; display:grid; place-items:center; width:2.4rem; height:2.4rem; border-radius:50%; background:var(--tint,var(--soft)); color:var(--pen,var(--accent)); font-size:1.25rem; }
.postcard[data-portrait]:is(:hover,:focus-visible) .arrow { background:var(--spot); color:var(--paper); }
.kind { position:absolute; top:.8rem; right:.9rem; color:white; background:#091725b8; border:1px solid #ffffff50; padding:.16rem .58rem; border-radius:2rem; font-size:.78rem; }
.feedback { text-align:center; margin:2rem 0; color:var(--muted); }
@media(max-width:970px){ .postcards { grid-template-columns:repeat(2,minmax(0,1fr)); } }
@media(max-width:630px){
  .gallery { padding-top:1.55rem; }
  .postcards { grid-template-columns:minmax(0,1fr); }
  .tools { gap:.65rem; margin:1.1rem 0 .65rem; border:0; padding:0; }
  .find { width:100%; }
  .find input::placeholder { font-size:.87rem; }
  .links { width:100%; justify-content:space-between; gap:.2rem; }
  .intro p { font-size:.95rem; }
  .total { font-size:.82rem; }
  .build { padding-inline:1.08rem; gap:.6rem; }
  .identity { padding:.98rem 1.1rem 0; }
  .interests { margin-inline:1.1rem; }
  .motto { margin:.62rem 1.1rem 0; }
  .postcard[data-portrait] .motto { margin-bottom:.7rem; }
  .invitation { margin-inline:1.1rem; padding-top:.7rem; }
  .postcard { padding-bottom:1.1rem; }
}
@media(max-width:340px){
  .build { padding-inline:.85rem; font-size:.86rem; }
  .links a:not(.build) { font-size:.84rem; }
  .find { padding-inline:.76rem; gap:.51rem; }
  .find input::placeholder { font-size:.8rem; }
}
@media(hover:none){
  .postcard:hover:not(:active), .postcard:hover:not(:active) canvas { transform:none; box-shadow:none; }
  .postcard:active { transform:scale(.987); transition-duration:.1s; }
}
@media(prefers-reduced-motion:reduce){ .postcard:is(:hover,:focus-visible,:active), .postcard:is(:hover,:focus-visible,:active) canvas, .postcard,.postcard .horizon canvas { transform:none; transition:none; } }
.view-chooser { display:flex; flex:none; padding:3px; background:var(--soft); border:1px solid var(--border); border-radius:2rem; }
.view-chooser button { display:inline-flex; align-items:center; gap:.43rem; padding:.45rem 1rem; border:none; border-radius:2rem; min-height:44px; background:transparent; color:var(--muted); font:600 .94rem/1.2 system-ui,sans-serif; }
.view-chooser button[aria-pressed=true] { color:var(--text); background:var(--surface); box-shadow:0 2px 7px #03142a18; }
.view-chooser button:hover { color:var(--accent); }
.gallery .find { margin-right:auto; }
.gallery .total { white-space:nowrap; }
@media(max-width:780px) {
  .gallery .tools { flex-wrap:wrap; gap:.75rem .4rem; }
  .gallery .find { order:1; width:100%; }
  .view-chooser button { padding-inline:.66rem; font-size:.88rem; }
}
</style>
<style scoped src="./journey/atlas.css"></style>
