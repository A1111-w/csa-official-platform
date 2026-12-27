<script setup lang="ts">
import PaintedScene from '@/art/PaintedScene.vue'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { useAuthStore } from '@/store/useAuthStore'
import { covers, emptyPage, memberPages, publicationError, website, type Action, type MemberCard, type Mode, type PageContent, type Studio } from '@/services/member-pages'
import { inlineScripts, starterCss, starterHtml, starterJs } from './custom-page'
import PageCanvas from './PageCanvas.vue'
import { jumpToSection, useGalleryReturn } from './navigation'

const auth = useAuthStore()
const returnToGallery = useGalleryReturn()
const modes: [Mode,string][] = [['template','默认模板'],['custom','自写页面'],['blog','个人博客']]
const guest: MemberCard = { id:0, name:'你的名字', department:null, roleLevel:1, positionType:0, headline:null, theme:null, mode:null }
const studio = ref<Studio>()
const draft = ref(emptyPage())
const interests = ref('')
const busy = ref(true)
const message = ref('')
const error = ref('')
const conflict = ref(false)
const baseline = ref(JSON.stringify(emptyPage()))
const readError = ref(false)
const editor = ref<HTMLElement>()
const errorField = ref('')
const feedback = ref<HTMLElement>()
function validationProps(field:string) {
  return field === errorField.value ? { 'aria-invalid':true, 'aria-describedby':'studio-validation' } : {}
}
async function validationFailed(field:string, text:string) {
  errorField.value = field
  error.value = text
  await nextTick()
  const target = editor.value?.querySelector<HTMLElement>('[aria-invalid="true"]')
  target?.focus({ preventScroll:true })
  target?.scrollIntoView({ block:'center', behavior:'instant' })
}
function invalidPublicationField() {
  if (draft.value.mode === 'blog') return 'blog'
  if (draft.value.mode === 'custom') return 'html'
  for (const [i, work] of draft.value.projects.entries()) {
    if (!work.title.trim() && (work.description.trim() || work.url.trim())) return 'title-' + i
    if (work.url.trim() && !website(work.url)) return 'url-' + i
  }
  return 'skills'
}
const compact = ref(false)
const immersive = ref<HTMLDialogElement>()
const previewOpen = ref(false)
const scriptsOff = ref(false)
const run = ref(0)
const jsInput = ref<HTMLTextAreaElement>()
const inline = computed(()=>draft.value.mode==='custom' && /<script[\s>]/i.test(draft.value.html)
  ? inlineScripts(draft.value.html) : '')
function importCode() {
  if (!inline.value || inline.value.length > 16000) return
  if (draft.value.js.trim() && !window.confirm('将用 HTML 中的内联脚本替换 JavaScript 栏现有代码，确定继续吗？')) return
  draft.value.js=inline.value
  if (!scriptsOff.value) restart()
  jsInput.value?.focus()
}
const issue = ref('')
const hasCode = computed(()=>draft.value.mode==='custom' && !!draft.value.js.trim())
function restart() {
  scriptsOff.value=false
  issue.value=''
  live.value=input.value
  run.value++
}
function toggleScripts() {
  if(scriptsOff.value) restart()
  else { scriptsOff.value=true; issue.value='' }
}
function openPreview() {
  live.value = input.value
  previewOpen.value = true
  immersive.value?.showModal()
}
const input = computed<PageContent>(() => ({
  ...draft.value,
  skills: [...new Set(interests.value.split(/[,，、\n]/).map(v=>v.trim()).filter(Boolean))],
}))
const dirty = computed(() => !!baseline.value && JSON.stringify(input.value) !== baseline.value)
const isMember = computed(() => (auth.user?.roleLevel ?? 0) >= 1 && (auth.user?.roleLevel ?? 0) <= 4)
const owner = computed<MemberCard>(() => {
  if (!studio.value) return guest
  const member = studio.value.member
  const name = member.roleLevel >= 2 ? auth.profile?.realName?.trim() : ''
  return { ...member, name: name || '协会成员 ' + member.id }
})
const live = ref(input.value)
watch(input, (page, _, onCleanup) => {
  message.value = ''
  if (!conflict.value && studio.value && !readError.value) { error.value = ''; errorField.value = '' }
  if (!hasCode.value) { issue.value=''; scriptsOff.value=false }
  if (page.mode !== 'custom') { live.value = page; return }
  const timer = setTimeout(() => { live.value = page }, hasCode.value ? 420 : 180)
  onCleanup(() => clearTimeout(timer))
}, { deep:true })

function accept(page: Studio, keepInput = false) {
  studio.value = page
  const saved = { ...emptyPage(), ...page.draft, js:page.draft?.js ?? '' }
  baseline.value = JSON.stringify(saved)
  if (!keepInput) {
    draft.value = structuredClone(saved)
    interests.value = saved.skills.join('，')
  }
}

async function load(keepInput = false) {
  if (conflict.value && dirty.value && !window.confirm('重新读取会替换尚未保存的修改，确定继续吗？')) return
  busy.value = true
  conflict.value = false
  readError.value = false
  errorField.value = ''
  error.value = ''
  try {
    await auth.refreshSession()
    if (isMember.value) {
      const current = await memberPages.mine()
      const keep = keepInput && dirty.value && (!current.draft || window.confirm('账号中已有草稿。继续编辑刚填写的内容吗？取消会改为打开账号草稿。'))
      accept(current, keep)
    } else {
      studio.value = undefined
      baseline.value = JSON.stringify(emptyPage())
    }
  } catch {
    readError.value = true
    error.value = '暂时无法读取主页，你可以继续编辑，恢复后再保存。'
  } finally {
    busy.value = false
  }
}

function starter() {
  if ((draft.value.html || draft.value.css || draft.value.js) && !window.confirm('载入起始代码会替换当前 HTML、CSS 和 JavaScript，确定继续吗？')) return
  draft.value.html = starterHtml
  draft.value.css = starterCss
  draft.value.js = starterJs
  restart()
}
function moveUp(i:number) {
  const projects = draft.value.projects
  const [selected] = projects.splice(i,1)
  if (selected) projects.splice(i-1,0,selected)
}
async function save(action: Action) {
  if (!studio.value || busy.value || conflict.value || readError.value) return
  errorField.value = ''
  error.value = message.value = ''
  if (action !== 'WITHDRAW' && (input.value.skills.length > 12 || input.value.skills.some(s => s.length > 32))) {
    if (draft.value.mode !== 'template') {
      draft.value.mode = 'template'
      await nextTick()
    }
    return validationFailed('skills', '最多填写 12 个兴趣，每个不超过 32 字。')
  }
  if (action === 'PUBLISH') {
    const invalid = publicationError(input.value)
    if (invalid) return validationFailed(invalidPublicationField(), invalid)
    if (hasCode.value && !scriptsOff.value && issue.value) {
      const message = '预览时脚本报错，仍要发布吗？也可以取消后先保存草稿。'
      if (!window.confirm(message)) return
    }
  }
  if (action === 'WITHDRAW' && !window.confirm('撤下后访客只能看到基本主页，已保存的草稿会保留。确定撤下吗？')) return
  busy.value = true
  try {
    const updated = await memberPages.save(studio.value.version, action, action==='WITHDRAW' ? undefined : input.value)
    accept(updated, action==='WITHDRAW')
    await nextTick()
    message.value = { DRAFT:'草稿已保存，公开页面没有变化。', PUBLISH:'已发布，访客现在可以查看你的主页。', WITHDRAW:'已撤下发布内容，保留基本主页。' }[action]
  } catch (e) {
    const failure = e as { status?:number, message?:string, code?:number }
    conflict.value = failure.status===409 || failure.code===409
    error.value = failure.message || '保存失败，所填内容已保留，请稍后重试。'
  } finally {
    busy.value = false
    await nextTick()
    feedback.value?.scrollIntoView({ block:'nearest', behavior:'instant' })
  }
}

let revealTimer = 0
const pressedActions = new Set<number>()
function cancelReveal() { window.clearTimeout(revealTimer) }
function holdEditorAction(event: PointerEvent) {
  cancelReveal()
  if (event.target instanceof Element && event.target.closest('button, a')) {
    pressedActions.add(event.pointerId)
  }
}
function releaseEditorAction(event: PointerEvent) {
  pressedActions.delete(event.pointerId)
}
function clearEditorActions() {
  pressedActions.clear()
  cancelReveal()
}
function showEditorField() {
  cancelReveal()
  // A soft keyboard may keep resizing the viewport after a press starts.
  // Let the native click focus the next control before adjusting the form.
  if (pressedActions.size) return
  revealTimer = window.setTimeout(() => {
    const field = document.activeElement
    if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) ||
        !editor.value?.contains(field)) {
      editor.value?.style.removeProperty('--writer-room')
      return
    }
    const viewport = window.visualViewport
    if (viewport && Math.abs(viewport.scale - 1) > .01) return
    const y = viewport?.offsetTop || 0
    const height = viewport?.height ?? window.innerHeight
    const top = Math.max(y, document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0) + 10
    const bottom = y + height - 12
    editor.value.style.setProperty('--writer-room', Math.max(80, bottom - top - 36) + 'px')
    if (field instanceof HTMLTextAreaElement && field.selectionStart === field.value.length) {
      field.scrollTop = field.scrollHeight
    }
    const bounds = field.getBoundingClientRect()
    if (bounds.top >= top && bounds.bottom <= bottom) return
    const gap = Math.max(0, (bottom - top - bounds.height) * .32)
    window.scrollBy({ top:bounds.top - top - Math.min(54,gap), behavior:'instant' })
  }, 90)
}
function preventLoss(event: BeforeUnloadEvent) {
  if (!dirty.value) return
  event.preventDefault()
  event.returnValue = true
}
onMounted(() => {
  window.addEventListener('beforeunload',preventLoss)
  window.addEventListener('pointerup', releaseEditorAction, true)
  window.addEventListener('pointercancel', releaseEditorAction, true)
  window.addEventListener('blur', clearEditorActions)
  window.addEventListener('resize',showEditorField)
  window.visualViewport?.addEventListener('resize',showEditorField)
  void load()
})
onBeforeRouteLeave(() => !dirty.value || window.confirm('还有未保存的内容，确定离开编辑器吗？'))
onBeforeUnmount(() => {
  clearEditorActions()
  window.removeEventListener('pointerup', releaseEditorAction, true)
  window.removeEventListener('pointercancel', releaseEditorAction, true)
  window.removeEventListener('blur', clearEditorActions)
  window.removeEventListener('beforeunload',preventLoss)
  window.removeEventListener('resize',showEditorField)
  window.visualViewport?.removeEventListener('resize',showEditorField)
})
</script>

<template>
  <div class="studio">
    <header id="page-editor" class="top">
      <div>
        <RouterLink to="/members" @click.capture="returnToGallery">← 成员主页</RouterLink>
        <h1 tabindex="-1">搭建我的主页</h1>
      </div>
      <div class="shortcuts" :class="{ signed:studio }">
        <RouterLink v-if="studio" :to="'/members/'+owner.id" target="_blank" rel="noopener" class="button secondary">查看公开页 ↗</RouterLink>
        <a href="#page-preview" class="button secondary jump" @click="jumpToSection">查看预览 ↓</a>
      </div>
    </header>
    <div class="layout">
      <div ref="editor" class="editor" @focusin="showEditorField" @pointerdown.capture="holdEditorAction"
        @wheel.passive="cancelReveal" @touchmove.passive="cancelReveal">
        <div v-if="readError" role="alert" class="read-error">
          {{ error }}
          <button type="button" class="secondary" @click="load(true)">重新读取</button>
        </div>
        <p v-else-if="busy && !studio" role="status">正在读取主页…</p>
        <section v-else-if="!studio" class="guest">
          <template v-if="!auth.user">
            <p>可以先在这里搭建和预览。登录成员账号后，可保存草稿并发布。</p>
            <div class="row">
              <RouterLink to="/login?redirect=/members/studio" target="_blank" rel="noopener">登录成员账号 ↗</RouterLink>
              <button class="secondary" type="button" @click="load(true)">已登录，继续</button>
            </div>
          </template>
          <p v-else-if="!isMember">当前账号可在这里预览。请使用协会成员账号保存和发布个人主页。</p>
        </section>
        <fieldset :disabled="busy" class="fields">
          <legend class="sr-only">编辑个人主页</legend>
          <div class="modes" role="group" aria-label="主页形式">
            <button v-for="[id,label] in modes" :key="id" type="button" :aria-pressed="draft.mode===id" @click="draft.mode=id">{{ label }}</button>
          </div>
          <small v-if="draft.mode==='custom'">名称、介绍和封面用于名录。整页的布局和交互由你决定。</small>
          <label>公开名称<input v-model="draft.name" maxlength="48" :placeholder="owner.name" autocomplete="off" /></label>
          <label>一句话介绍<input v-model="draft.headline" maxlength="96" placeholder="最近在做什么，对什么感兴趣" /></label>
          <details class="choose" :open="draft.mode==='template'">
            <summary>{{ draft.mode==='custom' ? '名录封面' : '封面' }} <span>{{ covers[draft.theme][0] }}</span></summary>
            <div class="covers" role="group" aria-label="挑选封面">
              <button v-for="([label],id) in covers" :key="id" type="button" :aria-label="label" :title="label"
                :aria-pressed="draft.theme===id" @click="draft.theme=id">
                <PaintedScene :name="covers[id][1]" />
                <span v-if="draft.theme===id" aria-hidden="true">✓</span>
              </button>
            </div>
          </details>
          <template v-if="draft.mode==='template'">
            <label>关于我<textarea v-model="draft.about" rows="4" maxlength="1200" placeholder="介绍一下自己，聊聊你做过的事和想认识的伙伴。" /></label>
            <label>兴趣与技术<input v-model="interests" v-bind="validationProps('skills')" maxlength="400" placeholder="如 摄影，前端，C++" /><small>用逗号分隔，最多 12 个。</small></label>
            <p v-if="errorField==='skills'" id="studio-validation" role="alert">{{ error }}</p>
            <div class="row"><h2>作品与笔记</h2><button class="secondary" type="button" :disabled="draft.projects.length>=6" @click="draft.projects.push({ title:'',description:'',url:'' })">＋ 添加作品</button></div>
            <section v-for="(item,i) in draft.projects" :key="i" class="item">
              <div class="row"><h3>作品 {{ i+1 }}</h3><div>
                <button v-if="i>0" type="button" class="text-button" @click="moveUp(i)">上移</button>
                <button type="button" class="text-button" @click="draft.projects.splice(i,1)">移除</button>
              </div></div>
              <label>作品名称<input v-model="item.title" v-bind="validationProps('title-'+i)" maxlength="64" /></label>
              <p v-if="errorField==='title-'+i" id="studio-validation" role="alert">{{ error }}</p>
              <label>简介<textarea v-model="item.description" rows="2" maxlength="320" /></label>
              <label>作品链接（选填）<input v-model="item.url" v-bind="validationProps('url-'+i)" type="url" maxlength="1024" placeholder="https://" /></label>
              <p v-if="errorField==='url-'+i" id="studio-validation" role="alert">{{ error }}</p>
            </section>
          </template>
          <template v-else-if="draft.mode==='custom'">
            <div class="row"><h2>自定义整页</h2><button type="button" class="secondary" @click="starter">载入起始代码</button></div>
            <small>支持 HTML 片段或完整文档。请把交互写在 JavaScript 栏，HTML 里的脚本和内联事件会被过滤。</small>
            <label>HTML<textarea v-model="draft.html" v-bind="validationProps('html')" class="code" rows="10" spellcheck="false" maxlength="20000" placeholder="&lt;h1&gt;你好！&lt;/h1&gt;" /></label>
            <p v-if="errorField==='html'" id="studio-validation" role="alert">{{ error }}</p>
            <div v-if="inline" class="extract">
              <small v-if="inline===draft.js">已提取到 JavaScript 栏。修改脚本请编辑该栏。</small>
              <small v-else-if="inline.length>16000">内联脚本超过 16000 个字符，请精简后再提取。</small>
              <template v-else>
                <small>发现内联脚本。提取后在沙箱预览，HTML 原文保留。</small>
                <button type="button" class="secondary" @click="importCode">提取内联脚本</button>
              </template>
            </div>
            <label>CSS<textarea v-model="draft.css" class="code" rows="8" spellcheck="false" maxlength="12000" placeholder="h1 { color: teal; }" /></label>
            <div class="scripting">
              <div class="row">
                <label for="site-script">JavaScript</label>
                <small>{{ draft.js.length }} / 16000</small>
              </div>
              <textarea ref="jsInput" id="site-script" v-model="draft.js" class="code" rows="10" spellcheck="false" maxlength="16000"
                autocapitalize="off" autocomplete="off" aria-describedby="script-hint" aria-keyshortcuts="Control+Enter Meta+Enter"
                @keydown.ctrl.enter.prevent="restart" @keydown.meta.enter.prevent="restart"
                placeholder="document.querySelector('button').addEventListener('click', () => {&#10;  document.body.classList.toggle('night')&#10;})" />
              <small id="script-hint">可选。按 Ctrl 或 ⌘ 加回车重新运行。脚本在页面内容之后运行，可用按钮、画布和动画。沙箱不提供主站登录信息，不支持联网、表单提交或跳转。发布后源码可见。</small>
              <a href="#page-preview" class="jump-script" @click="jumpToSection">查看交互预览 ↓</a>
            </div>
          </template>
          <template v-else>
            <label>博客或个人网站地址<input v-model="draft.blogUrl" v-bind="validationProps('blog')" type="url" maxlength="1024" placeholder="https://your.site/" /></label>
            <p v-if="errorField==='blog'" id="studio-validation" role="alert">{{ error }}</p>
            <small>保留协会主页地址。访客点击「访问我的博客」后，会在新标签页打开你的站点。</small>
          </template>
        </fieldset>
        <section v-if="studio && !readError" class="publish">
          <small>只公开当前选中的形式和上方公开信息。切换后，其他形式的内容保留在草稿中。请勿填写私人信息。</small>
          <div class="row">
            <button class="secondary" type="button" :disabled="busy || conflict" @click="save('DRAFT')">保存草稿</button>
            <button type="button" :disabled="busy || conflict" @click="save('PUBLISH')">{{ studio.published ? '更新发布' : '发布主页' }}</button>
          </div>
          <button v-if="studio.published" class="text-button" type="button" :disabled="busy || conflict" @click="save('WITHDRAW')">撤下已发布内容</button>
          <p v-if="message" ref="feedback" role="status">{{ message }}</p>
        </section>
        <div v-if="error && !readError && !errorField" ref="feedback" role="alert">{{ error }}
          <button v-if="conflict" class="secondary" type="button" @click="load()">重新读取</button>
        </div>
      </div>
      <section id="page-preview" class="preview">
        <div class="row">
          <h2 tabindex="-1">实时预览</h2>
          <div class="row preview-actions">
            <button v-if="draft.mode==='custom'" type="button" :disabled="!draft.html.trim()" @click="openPreview">整页预览 ↗</button>
            <button type="button" class="secondary size" :aria-pressed="compact" @click="compact=!compact">{{ compact ? '恢复宽屏' : '手机宽度' }}</button>
          </div>
        </div>
        <div v-if="hasCode" class="run-bar">
          <span :class="{ muted:scriptsOff || issue }">{{ scriptsOff ? '仅预览静态内容' : issue ? '脚本出错' : '沙箱预览' }}</span>
          <button type="button" @click="toggleScripts">{{ scriptsOff ? '运行脚本' : '停用脚本' }}</button>
          <button v-if="!scriptsOff" type="button" @click="restart">重新运行</button>
        </div>
        <p v-if="hasCode && issue" role="alert" class="script-error">{{ issue }}</p>
        <p v-if="scriptsOff" class="script-note">仅在预览中停用。发布时会包含 JavaScript 栏的代码。</p>
        <div :class="{ narrow:compact }">
          <PageCanvas v-if="!previewOpen" :key="run" :member="owner" :content="live" preview
            :scripts-off="scriptsOff" @issue="issue=$event" />
        </div>
        <a href="#page-editor" class="jump-back" @click="jumpToSection">↑ 返回编辑</a>
      </section>
    </div>
    <dialog ref="immersive" class="immersive" @close="previewOpen=false" aria-label="整页预览">
      <button class="exit-preview" type="button" autofocus @click="immersive?.close()">退出预览 ×</button>
      <p v-if="previewOpen && issue" class="script-error" role="alert">{{ issue }}</p>
      <PageCanvas v-if="live.mode==='custom' && live.html.trim() && previewOpen" :member="owner" :content="live"
        :scripts-off="scriptsOff" @issue="issue=$event" />
    </dialog>
  </div>
</template>

<style scoped>
.studio { max-width:104rem; margin:auto; padding:clamp(1.4rem,3vw,3rem) clamp(1rem,4vw,4rem) 6rem; }
.top,.row { display:flex; gap:.75rem; align-items:center; justify-content:space-between; flex-wrap:wrap; }
.top { margin-bottom:1.5rem; }
.shortcuts { display:flex; align-items:center; gap:.7rem; }
.top h1 { font-size:clamp(1.8rem,3vw,2.7rem); margin:.4rem 0 0; }
.top .jump,.jump-back { display:none; }
#page-editor { scroll-margin-top:6rem; }
.layout { display:grid; grid-template-columns:clamp(22rem,31vw,29rem) minmax(0,1fr); gap:clamp(1.5rem,3vw,4rem); align-items:start; }
.editor { padding:clamp(.9rem,2vw,1.65rem); border-radius:1.1rem; background:var(--surface); border:1px solid var(--border); }
.fields,.item,.publish,.guest { display:grid; gap:1rem; min-width:0; border:0; margin:0; padding:0; }
.fields { grid-template-columns:minmax(0,1fr); }
.guest { margin-bottom:1rem; color:var(--muted); font-size:.92rem; }
.guest p,.publish p,.row h2,.row h3 { margin:0; }
.row h2 { font-size:1.1rem; }
.row h3 { font-size:1rem; }
.fields label,.choose summary { display:grid; gap:.4rem; font-weight:600; font-size:.92rem; }
.fields :is(input,textarea) { width:100%; min-width:0; padding:.65rem .8rem; font-weight:400; color:var(--text); background:var(--bg); font-size:.96rem; border:1px solid var(--border); border-radius:.55rem; }
.fields :is(input,textarea)::placeholder { color:var(--muted); opacity:1; }
.fields textarea { resize:vertical; max-height:var(--writer-room,75dvh); }
.fields :is(input,textarea)[aria-invalid=true] { border-color:var(--danger); outline-color:var(--danger); }
.fields [role=alert] { margin:-.5rem 0 0; font-size:.88rem; line-height:1.6; }
.read-error { display:flex; flex-wrap:wrap; gap:.8rem; align-items:center; justify-content:space-between; margin-bottom:1.15rem; }
.editor :is([role=status],[role=alert]) { scroll-margin-block:calc(var(--site-header-height) + 1rem) 1.5rem; }
.fields .code { font: .85rem/1.6 Consolas,monospace; tab-size:2; }
.editor small { font-size:.83rem; font-weight:400; color:var(--muted); line-height:1.7; }
.modes,.covers { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:.35rem; }
.modes { background:var(--bg); border:1px solid var(--border); border-radius:.8rem; padding:.26rem; }
.modes button,.text-button { padding:.55rem .2rem; color:var(--muted); background:none; font-size:.87rem; }
.modes button[aria-pressed=true] { color:var(--surface); background:var(--accent); }
.text-button { padding-inline:.6rem; color:var(--accent); }
.choose summary { cursor:pointer; display:list-item; }
.choose summary span { font-size:.85rem; color:var(--muted); margin-left:.5rem; }
.covers { grid-template-columns:repeat(4,minmax(0,1fr)); margin-top:.7rem; gap:.55rem; }
.covers button { position:relative; width:100%; min-width:0; aspect-ratio:1.85; border:none; padding:0; overflow:hidden; background:var(--soft); }
.covers canvas { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:65% center; }
.covers button[aria-pressed=true] { outline:2px solid var(--accent); outline-offset:2px; }
.covers span { position:absolute; color:#fff; background:#06302dc2; border-radius:50%; width:1.38rem; height:1.38rem; }
.item,.publish { padding-top:1rem; border-top:1px solid var(--border); }
.publish { margin-top:1.25rem; }
.publish .row button { flex:1; }
.publish p { color:var(--accent); font-size:.93rem; }
.editor [role=alert] { color:var(--danger); }
.editor > [role=alert]:not(.read-error) { margin-top:.8rem; }
.preview { scroll-margin-top:calc(var(--site-header-height) + 1rem); position:sticky; top:calc(var(--site-header-height) + 1rem); max-height:calc(100svh - var(--site-header-height) - 2rem); overflow:auto; scrollbar-width:thin; }
.preview > .row { margin-bottom:1rem; }
.preview-actions button { font-size:.87rem; padding:.62rem .85rem; }
.immersive { inset:0; max-width:none; max-height:none; margin:0; padding:0; width:100%; height:100vh; height:100dvh; overflow:hidden; border:0; border-radius:0; }
.immersive::backdrop { background:#081323; }
.exit-preview { position:absolute; z-index:1; right:1rem; bottom:max(1rem,env(safe-area-inset-bottom)); padding:.62rem 1rem; color:white; background:#0c1e31e8; box-shadow:0 3px 15px #0003; border:1px solid #fff6; border-radius:2rem; }
:global(html:has(dialog.immersive[open])) { overflow:hidden; }
.narrow { max-width:390px; margin:auto; }
.scripting { display:grid; gap:.55rem; }
.extract { display:grid; justify-items:start; gap:.65rem; padding:.78rem; border:1px solid var(--border); border-radius:.6rem; background:var(--soft); }
.extract button { font-size:.84rem; padding:.58rem .8rem; }
#site-script { scroll-margin-top:calc(var(--site-header-height) + 3rem); }
.run-bar { display:flex; align-items:center; gap:.9rem; font-size:.86rem; padding:.35rem .9rem; margin-bottom:.7rem; background:var(--surface); border:1px solid var(--border); border-radius:.75rem; }
.run-bar span { display:flex; align-items:center; gap:.5rem; margin-right:auto; font-weight:600; color:var(--accent); }
.run-bar .muted { color:var(--muted); }
.run-bar span::before { content:""; width:.5rem; height:.5rem; border-radius:50%; background:currentColor; }
.run-bar button { font-size:inherit; color:var(--accent); background:none; border:0; padding:.48rem 0; }
.run-bar button:hover { text-decoration:underline; }
.script-error,.script-note { padding:.62rem .85rem; color:var(--danger); line-height:1.6; font-size:.87rem; background:var(--surface); border-left:3px solid currentColor; overflow-wrap:anywhere; }
.script-note { color:var(--muted); }
.immersive .script-error { position:absolute; z-index:1; top:1rem; left:1rem; right:1rem; margin:0; }
.jump-script { display:none; }
@media(max-width:920px){ .jump-script { display:block; font-size:.9rem; } }
@media(max-width:400px){ .run-bar { font-size:.78rem; gap:.65rem; padding-inline:.6rem; } }
@media(max-width:920px){
 .layout { grid-template-columns:minmax(0,1fr); }
 .top .jump,.jump-back,.jump-script,.top a,.guest a { display:inline-flex; align-items:center; min-height:44px; }
 .studio :is(button,.covers button) { min-height:44px; }
 .fields :is(input,textarea),.fields .code { font-size:1rem; }
 .choose summary { line-height:44px; }
 .covers { margin-top:.2rem; }
 .top { gap:.75rem; }
 .jump-back { margin-top:1.4rem; }
 .preview { position:static; max-height:none; overflow:visible; }
}
@media(max-width:480px){
 .preview .size { display:none; }
 .modes button { font-size:.8rem; }
 .top h1 { margin-top:0; }
 .top { gap:.38rem; }
 .shortcuts.signed { flex-basis:100%; margin-top:.45rem; }
 .shortcuts.signed a { flex:1; justify-content:center; padding-inline:.7rem; }
 .editor .row { gap:.5rem; }
 .studio { padding-top:.9rem; }
}
</style>
