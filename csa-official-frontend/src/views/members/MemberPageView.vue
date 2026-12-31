<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { memberPages, type MemberPage } from '@/services/member-pages'
import { collection, memberPath, storyFor } from './collection'
import PortraitEffects from './scenes/PortraitEffects.vue'
import PublicJourney from './journey/PublicJourney.vue'
import PageCanvas from './PageCanvas.vue'
import { useGalleryReturn } from './navigation'

const ForgeProfile = defineAsyncComponent(() => import('./ForgeProfile.vue'))
const PortraitProfile = defineAsyncComponent(() => import('./PortraitProfile.vue'))
const path = useRoute().path.replace(/\/+$/, '')
const router = useRouter()
const address = new URL(router.resolve(path).href, window.location.origin).href
const entry = ref<MemberPage>()
const status = ref<'loading'|'missing'|'error'|'ready'>('loading')
const existing = collection.find(p => memberPath(p.member.id) === path)
const story = existing && storyFor(existing.member.id)
const founder = story?.slug === 'wang-yuwei'
const custom = computed(() => entry.value?.content?.mode === 'custom')
const scriptsOff = ref(false)
const issue = ref('')
const shareSheet = ref<HTMLDialogElement>()
const linkField = ref<HTMLInputElement>()
const journey = ref<InstanceType<typeof PublicJourney>>()
const copied = ref(false)
function openJourney(e: MouseEvent) {
  const menu = (e.currentTarget as HTMLElement).closest('details')
  if (menu) { menu.open = false; menu.querySelector('summary')?.focus() }
  journey.value?.visit()
}
const showLink = ref(false)
const next = computed(() => {
  const i = collection.findIndex(p => p.member.id === entry.value?.member.id)
  return i < 0 ? null : collection[(i+1)%collection.length].member
})
let disposed = false
onBeforeUnmount(() => { disposed = true })

const returnToGallery = useGalleryReturn()
async function read() {
  status.value = 'loading'
  try {
    const id = path.split('/').at(-1) ?? ''
    if (!existing && (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id)))) {
      status.value = 'missing'
      return
    }
    entry.value = existing || await memberPages.read(Number(id))
    if (disposed) return
    document.title = entry.value.member.name + '的个人主页 · CSA 计算机协会'
    status.value = 'ready'
  } catch (e) {
    const error = e as { status?:number, code?: number }
    status.value = error.status === 404 || error.code === 404 ? 'missing' : 'error'
  }
}
async function copyLink() {
  try {
    await navigator.clipboard.writeText(address)
    copied.value = true
  } catch {
    if (story || custom.value) {
      shareSheet.value?.showModal()
      await nextTick()
      linkField.value?.select()
    } else {
      showLink.value = true
    }
  }
}
void read()
</script>

<template>
  <div class="member-home" :class="{ standalone:!!story || custom, handwritten:custom }">
    <ForgeProfile v-if="founder && entry" :profile="entry" :next="next" :copied="copied" @share="copyLink" @return="returnToGallery" />
    <template v-else-if="custom && entry">
      <PageCanvas :member="entry.member" :content="entry.content" :scripts-off="scriptsOff" @issue="issue=$event" />
      <PublicJourney ref="journey" :member="entry.member" :content="entry.content"/>
      <details class="page-dock" data-pointer-effects-ignore @keydown.esc="($event.currentTarget as HTMLDetailsElement).open=false">
        <summary aria-label="主页操作" title="主页操作">•••</summary>
        <div class="action-list">
          <RouterLink to="/members" @click.capture="returnToGallery">← 成员主页</RouterLink>
          <button type="button" aria-controls="journey" @click="openJourney">2D 简历</button>
          <template v-if="entry.content?.js?.trim()">
            <small v-if="issue && !scriptsOff" role="status">脚本出错，已显示静态页。</small>
            <button type="button" @click="scriptsOff=!scriptsOff">{{ scriptsOff ? '运行脚本' : '停用脚本' }}</button>
          </template>
          <button type="button" @click="copyLink">{{ copied ? '已复制' : '分享主页' }}</button>
          <RouterLink to="/members/studio">搭建我的主页 ↗</RouterLink>
        </div>
      </details>
    </template>
    <PortraitProfile v-else-if="entry && story && story.slug !== 'wang-yuwei'"
      :member="entry.member" :story="story" :next="next" :copied="copied" @share="copyLink" @return="returnToGallery" />
    <template v-else>
      <div class="rail">
        <RouterLink to="/members" @click.capture="returnToGallery">← 成员主页</RouterLink>
        <button v-if="entry" class="secondary j-numeric" type="button" aria-controls="journey" @click="openJourney">2D 简历 ↓</button>
        <button class="secondary" type="button" @click="copyLink">{{ copied ? '链接已复制' : '分享主页' }}</button>
      </div>
      <label v-if="showLink" class="share">复制此链接分享<input readonly :value="address" @focus="($event.target as HTMLInputElement).select()" @click="($event.target as HTMLInputElement).select()" /></label>
      <p v-if="status==='loading'" role="status">正在打开个人主页…</p>
      <div v-else-if="status==='missing'" class="fallback"><h1>暂时找不到这个主页</h1><RouterLink to="/members" @click.capture="returnToGallery">浏览其他成员 →</RouterLink></div>
      <div v-else-if="status==='error'" class="fallback" role="alert"><h1>主页暂时无法打开</h1><button type="button" @click="read">重新加载</button></div>
      <PageCanvas v-else-if="entry" :member="entry.member" :content="entry.content" />
      <PublicJourney v-if="entry" ref="journey" :member="entry.member" :content="entry.content"/>
      <div v-if="entry" class="rail end">
        <RouterLink to="/members/studio">搭建我的主页 ↗</RouterLink>
        <RouterLink v-if="next" :to="memberPath(next.id)">下一位 · {{ next.name }} →</RouterLink>
      </div>
    </template>
    <PortraitEffects v-if="story" />
    <dialog ref="shareSheet" class="share-sheet" aria-label="分享主页" data-pointer-effects-ignore>
      <label>复制此链接分享
        <input ref="linkField" :value="address" readonly @click="linkField?.select()" @focus="linkField?.select()" />
      </label>
      <button type="button" class="secondary" @click="shareSheet?.close()">关闭</button>
    </dialog>
  </div>
</template>

<style scoped>
.member-home { margin:auto; max-width:calc(78rem + 2 * var(--atlas-gutter)); padding:0 var(--atlas-gutter) 2rem; }
.rail { display:flex; gap:1rem; justify-content:space-between; align-items:center; flex-wrap:wrap; padding:clamp(1rem,2.4vw,2rem) 0; font-size:.95rem; font-weight:600; }
.rail a { display:inline-flex; align-items:center; min-height:44px; }
.rail button { min-height:44px; border-radius:2rem; padding:.55rem 1.12rem; }
.rail .j-numeric { margin-left:auto; }
.rail.end { margin-top:clamp(2rem,4vw,4rem); border-top:1px solid var(--border); }
.share { display:flex; align-items:center; gap:1rem; flex-wrap:wrap; margin-bottom:1rem; color:var(--muted); }
.share input { font-size:1rem; min-width:0; flex:1 1 20rem; }
.fallback a { display:inline-flex; align-items:center; min-height:44px; }
.fallback { text-align:center; padding:12vh 0; }
/* Editorial stories and handwritten sites own the viewport. Numeric templates keep site navigation. */
:global(#app:has(.member-home.standalone) > .site-header),
:global(#app:has(.member-home.standalone) > .site-footer) { display:none; }
:global(.public-shell #main:has(> .member-home.standalone)) { max-width:none; margin:0; padding:0; width:100%; background:#071719; }
.member-home.standalone { max-width:none; width:100%; padding:0; margin:0; }
.member-home.handwritten { height:100vh; height:100dvh; }
.page-dock { display:block; position:fixed; margin:0; padding:0; border:0; background:none; box-shadow:none; z-index:12; bottom:max(1rem,env(safe-area-inset-bottom)); right:1rem; }
.page-dock summary { margin:0; display:grid; place-items:center; list-style:none; width:44px; height:44px; background:#0c1e31ce; color:white; border:1px solid #fff8; border-radius:50%; letter-spacing:.13em; text-indent:.13em; box-shadow:0 2px 12px #0003; cursor:pointer; }
.page-dock summary::-webkit-details-marker { display:none; }
.action-list,.share-sheet { border:1px solid var(--border); border-radius:1rem; background:var(--surface); color:var(--text); box-shadow:0 10px 56px #030a1b40; }
.action-list { position:absolute; display:grid; width:11rem; bottom:3.25rem; right:0; padding:.55rem; }
.action-list small { display:block; color:var(--muted); padding:.55rem; font-size:.82rem; }
.action-list a,.action-list button { display:flex; align-items:center; min-height:44px; text-align:left; background:none; color:var(--text); padding:.65rem; font-size:.94rem; border:0; border-radius:.6rem; }
.action-list :is(a,button):hover { background:var(--soft); }
.share-sheet { width:min(26rem,90vw); padding:1.4rem; }
.share-sheet label { display:grid; gap:1rem; }
.share-sheet input { width:100%; min-width:0; font-size:1rem; }
.share-sheet button { margin-top:1rem; float:right; }
.share-sheet::backdrop { background:#061122aa; }
</style>
