<script setup lang="ts">
import DeskMark from '../desk/DeskMark.vue'
import Icon from '../editors/StudioIcon.vue'
import StudioHelp from '../editors/StudioHelp.vue'
import '../editors/studio.css'
import { formatBlock, type Mark } from '../editors/markdown'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useAuthStore } from '@/store/useAuthStore'
import { resumeService, RESUME_STATUS, type ResumeData, type ResumeGitSyncData } from '@/services/resume'
import { formatDateTime } from '@/lib/format'
import { ApiError } from '@/types/api'
import DeskJourney from '../members/journey/DeskJourney.vue'
import ResumeReading from '@/views/ResumeReading.vue'
import { notify } from '@/lib/notify'

// The stationary page header lets the drafting scene show through even
// when motion is reduced. Give it a solid background as soon as it pins.
const atTop = ref(true)
function trackHeader() { atTop.value = window.scrollY <= 0 }
onMounted(() => {
  trackHeader()
  window.addEventListener('scroll', trackHeader, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('scroll', trackHeader))

const auth = useAuthStore(), canAccess = computed(() => (auth.user?.roleLevel ?? -1) >= 2)
const resume = ref<ResumeData | null>(null), gitSync = ref<ResumeGitSyncData | null>(null)
const gitUrl = ref(''), content = ref(''), loading = ref(false), saving = ref(false), syncing = ref(false), error = ref('')
const conflict = ref<{ latest?: ResumeData | null; syncTarget?: boolean } | null>(null)
const checkingVersion = ref(false)
// 没有简历才视作新草稿；已有记录缺少状态时不能默认允许写入。
const status = computed(() => resume.value == null ? RESUME_STATUS.DRAFT : resume.value.status)
const dirty = computed(() => content.value !== (resume.value?.content || '') || gitUrl.value !== (resume.value?.gitRepoUrl || ''))
const pending = computed(() => status.value === RESUME_STATUS.PENDING)
function canEditStatus(value: number) {
  return value === RESUME_STATUS.DRAFT || value === RESUME_STATUS.APPROVED || value === RESUME_STATUS.REJECTED
}
const editable = computed(() => canEditStatus(status.value))
const statusLabel = computed(() => ['草稿', '审核中', '已通过', '已驳回'][status.value] || '未知')
const syncLabel = computed(() => ({ NOT_SYNCED: '尚未同步', SYNCING: '同步中', SUCCEEDED: '同步成功', FAILED: '同步失败' }[gitSync.value?.status || 'NOT_SYNCED']))
const syncErrors: Record<string, string> = { GIT_REPOSITORY_TOO_LARGE: '仓库超过服务器允许的大小。', GIT_SYNC_QUEUE_FULL: '同步任务较多，请稍后重试。', UPSTREAM_ERROR: '远程仓库暂时无法访问。' }
const syncError = computed(() => syncErrors[gitSync.value?.errorCode || ''] || `同步失败（${gitSync.value?.errorCode || '未知原因'}），请稍后重试。`)
function validGitUrl(value: string) { try { const url = new URL(value); return value.length <= 255 && url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash } catch { return false } }
const previewing = ref<false | 'paper' | 'journey'>(false)
const projectOutline = '## 项目经历\n- 项目名称：\n- 解决的问题：\n- 我的职责：\n- 实现与结果：\n- 作品或仓库：'
const editor = ref<HTMLTextAreaElement | null>(null)
const editorLocked = computed(() => !editable.value || saving.value || syncing.value)
const cannotWrite = computed(() => !!conflict.value || editorLocked.value)
const outlines = [
  { icon:'person', label:'个人简介', action:'追加个人简介提纲', tip:'技术方向、技能与兴趣', text:'## 个人简介\n- 技术方向：\n- 擅长技能：', field:'技术方向：' },
  { icon:'code', label:'项目经历', action:'追加项目提纲', tip:'项目背景、个人职责与成果', text:projectOutline, field:'项目名称：' },
  { icon:'trophy', label:'比赛与协作', action:'追加比赛与协作提纲', tip:'参赛经历、分工与收获', text:'## 比赛与协作\n- 比赛名称：\n- 团队分工：\n- 成果与收获：', field:'比赛名称：' },
] as const
const formats = [
  { mark:'heading', title:'小标题' }, { mark:'list', title:'无序列表' },
  { mark:'number', title:'有序列表' }, { mark:'code', title:'代码块' },
] as const
function appendOutline(item: typeof outlines[number]) {
  const before = content.value + (content.value ? '\n\n' : '')
  const value = before + item.text
  const point = before.length + item.text.indexOf(item.field) + item.field.length
  updateSelection(value, point, point, true)
}
function applyFormat(mark: Mark) {
  const el = editor.value
  if (!el || previewing.value || editorLocked.value) return
  const formatted = formatBlock(content.value, el.selectionStart, el.selectionEnd, mark)
  updateSelection(formatted.value, formatted.start, formatted.end)
}
function updateSelection(value: string, start: number, end: number, append = false) {
  if (editorLocked.value) return
  if (value.length > 50000) { notify.error('正文不能超过 50000 个字符'); return }
  previewing.value = false
  content.value = value
  void nextTick(() => {
    const el = editor.value
    if (!el) return
    el.focus()
    el.setSelectionRange(start, end)
    if (append) el.scrollTop = el.scrollHeight
  })
}
function saveShortcut(event: KeyboardEvent) {
  if (event.isComposing || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== 's') return
  event.preventDefault()
  if (!event.repeat && !cannotWrite.value) void save()
}
const gitField = ref<HTMLInputElement | null>(null)
const validationAttempted = ref(false)
const invalidRepo = computed(() => validationAttempted.value && !!gitUrl.value.trim() && !validGitUrl(gitUrl.value.trim()))
const emptyDraft = computed(() => validationAttempted.value && !content.value.trim() && !gitUrl.value.trim())
function validate() {
  validationAttempted.value = true
  if (!invalidRepo.value && !emptyDraft.value) return true
  previewing.value = false
  void nextTick(() => (invalidRepo.value ? gitField.value : editor.value)?.focus())
  return false
}
function formatBytes(bytes: number | null | undefined) { return bytes == null ? '—' : bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1048576).toFixed(1)} MB` }
function syncFromDraft(draft: ResumeData | null): ResumeGitSyncData {
  return {
    configured: Boolean(draft?.gitRepoUrl?.trim()), status: draft?.gitSyncStatus ?? 'NOT_SYNCED',
    startedAt: draft?.gitSyncStartedAt ?? null, completedAt: draft?.gitSyncCompletedAt ?? null,
    errorCode: draft?.gitSyncErrorCode ?? null, branch: draft?.gitSyncBranch ?? null,
    commit: draft?.gitSyncCommit ?? null, sizeBytes: draft?.gitSyncSizeBytes ?? null,
  }
}
async function load(showLoading = true) {
  if (!canAccess.value) return
  loading.value = showLoading; error.value = ''
  try {
    const data = await resumeService.getMyResume()
    resume.value = data; gitSync.value = syncFromDraft(data); gitUrl.value = data?.gitRepoUrl || ''; content.value = data?.content || ''
    conflict.value = null
  } catch (e) { error.value = e instanceof Error ? e.message : '简历加载失败' }
  finally { loading.value = false }
}
watch(canAccess, allowed => { if (allowed) void load() }, { immediate: true })
let timer: ReturnType<typeof setInterval> | undefined
let stopped = false
const refreshing = ref(false)
let refreshId = 0
async function refreshSync(silent = false) {
  if (stopped || refreshing.value || conflict.value || saving.value || syncing.value || !canAccess.value) return
  const request = ++refreshId
  const previous = gitSync.value
  const saved = resume.value
  const stillCurrent = () => !stopped && request === refreshId && previous === gitSync.value && saved === resume.value
    && !conflict.value && !saving.value && !syncing.value
  refreshing.value = true
  try {
    const latest = await resumeService.getMyResume()
    if (!stillCurrent()) return
    if (latest?.version !== saved?.version || (latest?.gitRepoUrl || '') !== (saved?.gitRepoUrl || '')) {
      conflict.value = { latest }
      return
    }
    resume.value = latest
    gitSync.value = syncFromDraft(latest)
  } catch (e) {
    if (stillCurrent() && !silent) notify.error(e instanceof Error ? e.message : '同步状态刷新失败')
  } finally { if (request === refreshId) refreshing.value = false }
}
watch(() => gitSync.value?.status, value => {
  clearInterval(timer)
  if (value === 'SYNCING') timer = setInterval(() => { void refreshSync(true) }, 2000)
})
onBeforeUnmount(() => { stopped = true; clearInterval(timer) })

async function persistDraft() {
  const draft = { content: content.value.trim(), gitRepoUrl: gitUrl.value.trim() }
  const repositoryChanged = draft.gitRepoUrl !== (resume.value?.gitRepoUrl || '')
  const { version } = await resumeService.save({ ...draft, expectedVersion: resume.value?.version ?? -1 })
  resume.value = { id: resume.value?.id, ...draft, version, status: RESUME_STATUS.DRAFT }
  content.value = draft.content
  gitUrl.value = draft.gitRepoUrl
  if (repositoryChanged) {
    gitSync.value = syncFromDraft(resume.value)
  }
}
function showFailure(e: unknown, failure: string, syncTarget = false) {
  if (e instanceof ApiError && e.errorCode === 'RESUME_VERSION_CONFLICT') {
    conflict.value = { syncTarget }
    if (syncTarget) void viewServerDraft()
    return
  }
  notify.error(e instanceof Error ? failure + '：' + e.message : failure)
}
async function viewServerDraft() {
  const comparison = conflict.value
  if (!comparison || checkingVersion.value) return
  checkingVersion.value = true
  try { comparison.latest = await resumeService.getMyResume() }
  catch (e) { notify.error(e instanceof Error ? e.message : '读取服务器版本失败，请重试') }
  finally { checkingVersion.value = false }
}
function chooseDraft(useServer: boolean) {
  const latest = conflict.value?.latest
  if (latest === undefined) return
  ++refreshId
  refreshing.value = false
  resume.value = latest
  gitSync.value = syncFromDraft(latest)
  if (useServer) {
    content.value = latest?.content || ''
    gitUrl.value = latest?.gitRepoUrl || ''
  }
  conflict.value = null
}
// A successful save trims the draft. Keep the selection on the same characters when editing resumes.
function rememberPosition(field: HTMLTextAreaElement | HTMLInputElement | null) {
  if (!field) return
  const { value, selectionStart, selectionEnd, selectionDirection, scrollTop, scrollLeft } = field
  const focused = field === document.activeElement
  return () => {
    if (!field.isConnected || field.disabled || (field.value !== value && field.value !== value.trim())) return
    if (focused && document.activeElement === document.body) field.focus({ preventScroll: true })
    const shift = value === field.value ? 0 : value.length - value.trimStart().length
    if (selectionStart != null && selectionEnd != null) {
      field.setSelectionRange(Math.max(0,selectionStart-shift), Math.max(0,selectionEnd-shift), selectionDirection ?? 'none')
    }
    field.scrollTop = scrollTop
    field.scrollLeft = scrollLeft
  }
}
async function save(submit = false) {
  if (conflict.value || saving.value || syncing.value || !editable.value || !canAccess.value || !validate()) return
  const restore = submit ? [] : [rememberPosition(editor.value), rememberPosition(gitField.value)]
  saving.value = true
  let failure = '草稿保存失败'
  try {
    if (!submit || !resume.value || status.value !== RESUME_STATUS.DRAFT || dirty.value) await persistDraft()
    if (submit && resume.value) {
      failure = '草稿已保存，提交审核失败'
      await resumeService.submit(resume.value.version)
    }
    notify.success(submit ? '已提交审核，请等待审核结果' : '简历草稿已保存')
    await load(submit)
  } catch (e) { showFailure(e, failure) }
  finally {
    saving.value = false
    await nextTick()
    if (!conflict.value && !stopped) restore.forEach(reset => reset?.())
  }
}
const canSync = computed(() => canAccess.value && !conflict.value && !saving.value && !syncing.value && !refreshing.value
  && (editable.value || pending.value) && gitSync.value?.configured && gitSync.value.status !== 'SYNCING' && validGitUrl(gitUrl.value.trim()))
async function syncRepository() {
  if (!canSync.value) return
  const target = gitUrl.value.trim()
  syncing.value = true
  let failure = '仓库同步启动失败'
  let followingExisting = false
  try {
    if (!pending.value && target !== (resume.value?.gitRepoUrl || '')) {
      failure = '草稿保存失败'
      await persistDraft()
      failure = '草稿已保存，仓库同步启动失败'
    }
    gitSync.value = await resumeService.syncGitRepository(target).catch((e: unknown) => {
      // 带目标的启动请求通过地址核对后，CONFLICT 表示同一仓库已有任务。
      if (!(e instanceof ApiError) || e.status !== 409 || e.errorCode !== 'CONFLICT') throw e
      followingExisting = true
      return { ...syncFromDraft(null), configured: true, status: 'SYNCING' } satisfies ResumeGitSyncData
    })
    if (!followingExisting) notify.success('仓库同步任务已启动')
  } catch (e) { showFailure(e, failure, true) }
  finally { syncing.value = false }
  if (followingExisting) await refreshSync(true)
}
</script>

<template>
  <section class="page studio-page cv-page">
    <header class="studio-heading" :data-at-top="atTop">
      <div class="studio-identity">
        <div class="studio-title">
          <h1>我的简历</h1><DeskMark lead="My" accent="Résumé"/>
          <span v-if="canAccess && !loading && !error" class="studio-state" :data-status="status">{{ statusLabel }}</span>
        </div>
        <p class="resume-intro">
          <span><Icon name="lock"/>仅供协会内部审核</span>
          <RouterLink to="/members/studio">编辑公开个人主页<Icon name="external"/></RouterLink>
        </p>
      </div>
      <div v-if="canAccess && !loading && !error" class="studio-actions editor-actions">
        <StudioHelp/>
        <button type="submit" class="studio-btn" form="resume-draft" :disabled="cannotWrite">
          <Icon name="save"/>保存草稿
        </button>
        <button type="button" class="studio-btn primary" :disabled="cannotWrite" @click="save(true)">
          <Icon name="send"/>{{ saving ? '处理中…' : '提交审核' }}
        </button>
      </div>
    </header>
    <div v-if="!canAccess" class="studio-card">简历工作区面向核心成员及以上角色开放。</div>
    <p v-else-if="loading" class="studio-card" role="status">正在加载简历…</p>
    <div v-else-if="error" class="studio-card error" role="alert">{{ error }} <button class="studio-btn" @click="load()">重试</button></div>
    <template v-else>
      <p v-if="pending" class="studio-notice" role="status">审核期间暂时锁定编辑，请等待审核结果。</p>
      <p v-if="status === RESUME_STATUS.REJECTED" class="studio-notice error" role="alert">审核未通过：{{ resume?.rejectReason || '暂无原因，请联系审核人。' }}</p>
      <p v-if="status === RESUME_STATUS.APPROVED" class="studio-notice success">简历已通过审核。再次提交后将重新进入审核队列。</p>
      <p v-if="!editable && !pending" class="studio-notice error">简历状态未知，暂不能修改。请刷新后确认状态。</p>
      <form id="resume-draft" class="resume-studio" @submit.prevent="save(false)" @keydown="saveShortcut">
        <section v-if="conflict" class="studio-card version-conflict" aria-label="核对简历版本">
          <p role="alert">{{ conflict.syncTarget ? '仓库同步尚未启动。请核对最新草稿和仓库地址，选择版本后再点「同步仓库」。' : '服务器上的简历已经更新。本页的编辑内容已保留，请核对版本后再继续。' }}</p>
          <button v-if="conflict.latest === undefined" type="button" class="studio-btn" :disabled="checkingVersion" @click="viewServerDraft">{{ checkingVersion ? '读取中…' : '查看服务器版本' }}</button>
          <template v-else>
            <h3>服务器版本</h3>
            <div class="server-draft">
              <ResumeReading v-if="conflict.latest?.content" :content="conflict.latest.content" />
              <p v-else class="muted">服务器上暂无简历正文。</p>
              <p v-if="conflict.latest?.gitRepoUrl || conflict.syncTarget">项目仓库：{{ conflict.latest?.gitRepoUrl || '未设置' }}</p>
            </div>
            <div class="studio-actions">
              <button type="button" class="studio-btn primary" @click="chooseDraft(true)">使用服务器版本</button>
              <button v-if="!conflict.latest || canEditStatus(conflict.latest.status)" type="button" class="studio-btn" @click="chooseDraft(false)">保留本页编辑稿</button>
            </div>
          </template>
        </section>
        <section class="studio-card resume-editor">
          <div class="studio-card-head">
            <h2><Icon name="document"/>简历正文</h2>
            <div class="studio-segments" role="group" aria-label="简历视图">
              <button type="button" :aria-pressed="!previewing" @click="previewing = false"><Icon name="edit"/>编辑</button>
              <button type="button" :aria-pressed="previewing === 'paper'" @click="previewing = 'paper'"><Icon name="eye"/>排版预览</button>
              <button type="button" :aria-pressed="previewing === 'journey'" @click="previewing = 'journey'">2D 简历</button>
            </div>
          </div>
          <div v-show="!previewing" class="cv-compose">
            <div class="cv-format" role="group" aria-label="Markdown 格式">
              <button v-for="item in formats" :key="item.mark" type="button" :aria-label="item.title" :title="item.title"
                :disabled="editorLocked" @mousedown.prevent @click="applyFormat(item.mark)">
                <span v-if="item.mark === 'heading'" aria-hidden="true">H</span>
                <Icon v-else :name="item.mark"/>
              </button>
              <span class="cv-format-label">Markdown</span>
            </div>
            <label class="sr-only" for="resume-content">详细介绍（Markdown）</label>
            <textarea id="resume-content" ref="editor" v-model="content" :aria-invalid="emptyDraft"
              :aria-describedby="emptyDraft ? 'resume-empty' : 'resume-count'" maxlength="50000" rows="12"
              :disabled="editorLocked" placeholder="## 个人简介&#10;介绍你的技术方向和擅长的技能&#10;&#10;## 项目经历&#10;描述你负责的工作、解决的问题和取得的成果&#10;&#10;## 比赛与协作&#10;记录你在团队中的角色和贡献" />
          </div>
          <DeskJourney v-if="previewing === 'journey'" :owner="auth.profile?.id" :name="auth.profile?.realName || auth.user?.username || '我的简历'"
            :content="content" :repository="gitUrl" :status="statusLabel"/>
          <article v-if="previewing === 'paper'" class="resume-paper" aria-label="简历排版预览">
            <p class="paper-owner">{{ auth.profile?.realName || auth.user?.username }}</p>
            <ResumeReading v-if="content.trim()" :content="content"/>
            <p v-else class="cv-no-content">简历正文为空，可切回编辑填写项目经历。</p>
            <a v-if="validGitUrl(gitUrl.trim())" :href="gitUrl.trim()" target="_blank" rel="noopener noreferrer">{{ gitUrl.trim() }}</a>
          </article>
          <p v-if="emptyDraft" id="resume-empty" class="error" role="alert">请至少填写简历内容或仓库链接。</p>
          <div class="cv-foot">
            <div class="draft-status" aria-live="polite" :class="{ dirty: dirty || !!conflict }">
              <Icon :name="dirty || conflict || !resume ? 'clock' : 'check'"/>
              {{ conflict ? '需要核对版本' : dirty ? '有未保存的修改' : resume?.updateTime ? '上次保存于 ' + formatDateTime(resume.updateTime) : resume ? '草稿已保存' : '尚未保存' }}
            </div>
            <span id="resume-count">{{ content.length }} / 50000 字符</span>
          </div>
        </section>
        <div class="cv-side">
          <section class="studio-card repo-sync">
            <div class="studio-card-head">
              <h2><Icon name="git"/>仓库同步</h2>
              <span class="badge studio-state" :data-sync="gitSync?.status" role="status">{{ syncLabel }}</span>
            </div>
            <div class="studio-field">
              <div class="studio-label-line">
                <label for="repo-address">项目仓库链接</label>
                <a v-if="validGitUrl(gitUrl.trim())" :href="gitUrl.trim()" target="_blank" rel="noopener noreferrer" aria-label="打开项目仓库">打开仓库<Icon name="external"/></a>
                <span v-else>选填</span>
              </div>
              <div class="studio-input">
                <Icon name="link"/>
                <input id="repo-address" ref="gitField" v-model="gitUrl" :aria-invalid="invalidRepo"
                  :aria-describedby="invalidRepo ? 'resume-git-error' : 'repo-tip'" maxlength="255"
                  placeholder="https://github.com/yourname/project" :disabled="editorLocked" spellcheck="false" />
              </div>
              <p v-if="invalidRepo" id="resume-git-error" class="error" role="alert">请使用 HTTPS 仓库地址，去掉用户名、密码、查询参数和片段。</p>
              <p v-if="gitUrl.trim() !== (resume?.gitRepoUrl || '')" class="saved-repo">已保存仓库：{{ resume?.gitRepoUrl || '暂无' }}</p>
            </div>
            <div id="repo-tip" :class="{ 'sr-only': gitSync?.status === 'SUCCEEDED' }">
              <p v-if="gitSync && !gitSync.configured">{{ editable ? '请先填写并保存项目仓库链接，再启动同步。' : '这份简历尚未保存项目仓库链接。' }}</p>
              <p v-else>同步后，审核人可核对仓库分支、提交版本和大小。</p>
            </div>
            <div class="studio-actions repo-actions">
              <button type="button" class="studio-btn accent" :disabled="!canSync" @click="syncRepository">
                <Icon name="git"/>{{ syncing ? '启动中…' : '同步仓库' }}
              </button>
              <button type="button" class="studio-btn" :disabled="!!conflict || refreshing || saving || syncing" @click="refreshSync()">
                <Icon name="refresh" :class="{ rotating:refreshing }"/>刷新同步状态
              </button>
            </div>
            <dl v-if="gitSync?.status === 'SUCCEEDED'" class="cv-revision">
              <div><dt>分支</dt><dd>{{ gitSync.branch || '—' }}</dd></div>
              <div><dt>提交</dt><dd>
                <details v-if="gitSync.commit && gitSync.commit.length > 18" :key="gitSync.commit">
                  <summary :title="gitSync.commit">{{ gitSync.commit.slice(0, 12) }}…</summary>
                  <code class="commit">{{ gitSync.commit }}</code>
                </details>
                <span v-else class="commit">{{ gitSync.commit || '—' }}</span>
              </dd></div>
              <div><dt>仓库大小</dt><dd>{{ formatBytes(gitSync.sizeBytes) }}</dd></div>
            </dl>
            <p v-if="gitSync?.status === 'FAILED'" class="error">{{ syncError }}</p>
            <p v-if="gitSync?.completedAt" class="repo-completed">最近完成：{{ formatDateTime(gitSync.completedAt) }}</p>
          </section>
          <section v-if="editable" class="studio-card cv-snippets">
            <div class="studio-card-head"><h2><Icon name="notes"/>快捷插入</h2><span>追加到正文末尾</span></div>
            <button v-for="item in outlines" :key="item.label" type="button" class="cv-insert" :aria-label="item.action"
              :disabled="editorLocked || (content + (content ? '\n\n' : '') + item.text).length > 50000" @click="appendOutline(item)">
              <span class="cv-kind" :data-kind="item.icon"><Icon :name="item.icon"/></span>
              <span><strong>{{ item.label }}</strong><small>{{ item.tip }}</small></span>
              <Icon name="plus"/>
            </button>
          </section>
        </div>
      </form>
    </template>
  </section>
</template>
