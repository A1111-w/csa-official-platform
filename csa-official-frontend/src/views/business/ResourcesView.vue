<script setup lang="ts">
import DeskHeading from '../desk/DeskHeading.vue'
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/store/useAuthStore'
import { resourceService, type ResourceItem } from '@/services/resource'
import { fileService } from '@/services/file'
import { formatDateTime, resolveAssetUrl } from '@/lib/format'
import { downloadBlob } from '@/views/admin/helpers'
import { notify } from '@/lib/notify'
import PublicSkyHeading from '@/views/public/PublicSkyHeading.vue'
import ArchiveScene from '@/views/public/scenes/ArchiveScene.vue'
import { studyVideoLevels } from '@/views/public/public-demo'
import WorkspaceIcon from '@/views/WorkspaceIcon.vue'
import ResourceGuide from './ResourceGuide.vue'
import WorkspaceComposer from '@/views/WorkspaceComposer.vue'

const archive=ref<InstanceType<typeof ArchiveScene>>()
const studyVideoCount = studyVideoLevels.reduce((count, level) => count + level.videos.length, 0)
const auth = useAuthStore()
const route = useRoute()
const dashboard = computed(() => route.path.startsWith('/dashboard'))
const canView = computed(() => (auth.user?.roleLevel ?? -1) >= 1)
const canManage = computed(() => dashboard.value && (auth.user?.roleLevel ?? -1) >= 3)
const canManageItem = (item: ResourceItem) => canManage.value && ((auth.user?.roleLevel ?? -1) >= 4 || auth.profile?.id === item.uploaderId)
const guides = [
  {
    category: '课程资料', title: '搭一张社团活动介绍页',
    steps: ['新建 index.html，写出活动标题、一段介绍和一组要带的物品。', '用 CSS 设置正文宽度，在手机宽度下检查标题与列表是否完整显示。'],
    outcome: '一张可在本机浏览器打开的活动页。',
    source: 'MDN · Web 入门', href: 'https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Getting_started/Your_first_website',
  },
  {
    category: '比赛题解', title: '用三组输入复盘奇偶判断',
    steps: ['阅读 Product 题面，用任一种熟悉的语言读入两个整数并输出乘积的奇偶性。', '分别测试两个奇数、一奇一偶、两个偶数，给每组输入写下预期输出和判断依据。'],
    outcome: '一份可运行的解答，以及三条能重复验证的测试样例。',
    source: 'AtCoder · ABC086A Product', href: 'https://atcoder.jp/contests/abs/tasks/abc086_a',
  },
  {
    category: '项目模板', title: '做一个可筛选的活动清单',
    steps: ['从 Vue 快速上手进入在线演练场，准备三条带活动名与状态的数据。', '把活动渲染为列表，增加「只看进行中」的切换，确认切换后能恢复全部活动。'],
    outcome: '一个能演示筛选行为的小组件，可继续作为项目起点。',
    source: 'Vue 官方文档 · 快速上手', href: 'https://cn.vuejs.org/guide/quick-start',
  },
  {
    category: '工具软件', title: '追踪一份 README 的修改',
    steps: ['在新的练习目录里初始化 Git，写一段 README 后运行 git status 查看状态。', '暂存 README，再补写一句，分别比较 git diff 和 git diff --staged 的输出。'],
    outcome: '能指出工作区的新改动，以及已经放入暂存区的内容。',
    source: 'Pro Git · 记录每次更新到仓库', href: 'https://git-scm.com/book/zh/v2/Git-基础-记录每次更新到仓库',
  },
]
const initialCategory = computed(() => typeof route.query?.category === 'string' && guides.some(guide => guide.category === route.query.category) ? route.query.category : '')
const guideIndex = ref(0)
const selectedGuide = computed(() => guides[guideIndex.value]!)
const returnToGuide = computed(() => '/resources?category=' + encodeURIComponent(selectedGuide.value.category))
const pageSize = 8
const items = ref<ResourceItem[]>([])
const queryText = ref('')
const shelfSearch = ref<HTMLInputElement | null>(null)
function clearShelfSearch() {
  queryText.value = ''
  shelfSearch.value?.focus()
}
const visibleResources = computed(() => {
  const term = dashboard.value ? queryText.value.trim().toLocaleLowerCase() : ''
  return term ? items.value.filter(item => [item.title, item.summary, item.category].some(text => text?.toLocaleLowerCase().includes(term))) : items.value
})
const page = ref(1), pages = ref(1), total = ref(0), category = ref('')
const categoryOptions = ref<string[]>([])
const loading = ref(false), saving = ref(false), uploading = ref(false), error = ref('')
const mutating = ref<number | null>(null)
const editorBusy = computed(() => saving.value || uploading.value || mutating.value !== null)
const empty = () => ({ id: undefined as number | undefined, title: '', summary: '', fileUrl: '', category: '' })
const composer = ref<InstanceType<typeof WorkspaceComposer> | null>(null)
const draft = ref(empty())
const categories = computed(() => [...new Set([...guides.map(guide => guide.category), ...categoryOptions.value, category.value, draft.value.category, ...items.value.map(i => i.category)].filter(Boolean))])
// 请求序号防止旧分类的慢响应覆盖用户刚选中的分类。
let request = 0
async function loadResources(nextPage = page.value) {
  if (!canView.value) return
  const id = ++request
  loading.value = true; error.value = ''
  try {
    let response = await resourceService.list({ page: nextPage, size: pageSize, category: category.value || undefined })
    if (nextPage > Math.max(response.pages || 1, 1)) {
      nextPage = Math.max(response.pages || 1, 1)
      response = await resourceService.list({ page: nextPage, size: pageSize, category: category.value || undefined })
    }
    if (id !== request) return
    page.value = nextPage; items.value = response.records; pages.value = Math.max(response.pages || 1, 1); total.value = response.total || 0
  } catch (e) {
    if (id !== request) return
    // Only show results for the requested category, even if the network fails.
    page.value = nextPage
    items.value = []
    pages.value = 1
    total.value = 0
    error.value = e instanceof Error ? e.message : '资源加载失败'
  }
  finally { if (id === request) loading.value = false }
}
async function loadCategories() {
  try { categoryOptions.value = await resourceService.listCategories() }
  catch (e) { notify.error(e instanceof Error ? e.message : '分类加载失败') }
}
watch([canView, initialCategory], ([allowed, requested]) => {
  category.value = requested
  if (requested) guideIndex.value = guides.findIndex(guide => guide.category === requested)
  if (allowed) { void loadResources(1); void loadCategories() }
  else { ++request; items.value = []; loading.value = false }
}, { immediate: true })
watch([loading, () => route.query?.resource], ([busy, selected]) => {
  if (!busy && selected && dashboard.value) document.querySelector<HTMLElement>('.resource-item[data-focused]')?.focus()
}, { flush: 'post' })
function editResource(item: ResourceItem) {
  if (editorBusy.value || !canManageItem(item)) return
  draft.value = { id: item.id, title: item.title, summary: item.summary || '', fileUrl: item.fileUrl, category: item.category || '' }
  void composer.value?.openEditor()
}

async function upload(event: Event) {
  const input = event.target as HTMLInputElement; const file = input.files?.[0]; input.value = ''
  if (!file || editorBusy.value || !canManage.value) return
  uploading.value = true
  try { draft.value.fileUrl = await fileService.upload(file); notify.success('文件已上传，请保存资源') }
  catch (e) { notify.error(e instanceof Error ? e.message : '上传失败') }
  finally { uploading.value = false }
}
async function save() {
  if (editorBusy.value || !canManage.value) return
  if (!draft.value.title.trim() || !draft.value.fileUrl.trim()) { notify.error('请填写标题和下载地址'); return }
  if (draft.value.title.length > 128 || draft.value.summary.length > 500) { notify.error('标题最多 128 字，简介最多 500 字'); return }
  saving.value = true
  try {
    await resourceService.save({ ...draft.value, title: draft.value.title.trim(), fileUrl: draft.value.fileUrl.trim() })
    // A newly published item may not match the current filter or search.
    if (category.value && category.value !== draft.value.category) category.value = ''
    queryText.value = ''
    draft.value = empty()
    composer.value?.closeEditor()
    notify.success('资源已保存')
    await Promise.all([loadResources(1), loadCategories()])
  } catch (e) { notify.error(e instanceof Error ? e.message : '保存失败') }
  finally { saving.value = false }
}
async function remove(item: ResourceItem) {
  if (saving.value || uploading.value || mutating.value !== null || !canManageItem(item) || !window.confirm(`确认删除资源“${item.title}”吗？`)) return
  mutating.value = item.id
  try { await resourceService.remove(item.id); if (draft.value.id === item.id) draft.value = empty(); notify.success('资源已删除'); await Promise.all([loadResources(), loadCategories()]) }
  catch (e) { notify.error(e instanceof Error ? e.message : '删除失败') }
  finally { mutating.value = null }
}
const downloading = ref(new Set<number>())
function storedFile(item: ResourceItem) {
  const path = item.fileUrl?.trim().replace(/^\/csa\/(files\/)/, '/$1') || ''
  return /^\/?files\//.test(path) ? resolveAssetUrl(path) : ''
}
function fileName(header: string, item: ResourceItem) {
  const encoded = header.match(/filename\*=utf-8''([^;]+)/i)?.[1]
  if (encoded) {
    try { return decodeURIComponent(encoded) } catch { /* Fall through to the display name. */ }
  }
  const extension = item.fileUrl.match(/\.[a-z0-9]{1,8}$/i)?.[0] || ''
  return item.title.toLowerCase().endsWith(extension.toLowerCase()) ? item.title : item.title + extension
}
async function download(item: ResourceItem) {
  if (downloading.value.has(item.id)) return
  const file = storedFile(item)
  const url = file || resolveAssetUrl(item.fileUrl)
  if (!url) { notify.error('没有有效的下载地址'); return }
  downloading.value.add(item.id)
  try {
    if (file && new URL(file, window.location.href).origin === window.location.origin) {
      const response = await fetch(file, { credentials: 'same-origin' })
      const disposition = response.headers.get('content-disposition') || ''
      if (!response.ok || (!disposition && /json|text\/html/i.test(response.headers.get('content-type') || ''))) {
        throw new Error(response.status === 401 ? '登录已过期，请重新登录后下载。' : '文件暂不可用，请刷新或联系发布者。')
      }
      const body = await response.blob()
      if (!body.size) throw new Error('文件内容为空，请联系发布者。')
      downloadBlob(body, fileName(disposition, item))
    } else {
      window.open(url, '_blank', 'noopener,noreferrer')
    }
    try {
      await resourceService.trackDownload(item.id)
      item.downloadCount = (item.downloadCount || 0) + 1
    } catch { notify.info('资源已打开，下载计数暂未更新') }
  } catch (e) {
    notify.error(e instanceof Error && !(e instanceof TypeError) ? e.message : '下载未完成，请检查网络后重试。')
  } finally {
    downloading.value.delete(item.id)
  }
}
</script>

<template>
  <section :class="dashboard ? 'page stack folio' : 'atlas-route'">
    <DeskHeading v-if="dashboard" title="资源库" lead="Resource" accent="Library" intro="查找课程资料、比赛题解和项目模板。" />
    <PublicSkyHeading v-else motif="layers" title="资源库" description="查找课程资料、比赛题解、项目模板和工具。" @replay="archive?.replay()">
      <template #scene="{active}"><ArchiveScene ref="archive" :active="active" /></template>
    </PublicSkyHeading>
    <div :class="dashboard ? 'workspace-flow' : 'page atlas-body stack'">
    <ResourceGuide v-if="!dashboard || !canView" v-model="guideIndex" :guides="guides" :open="!canView" />
    <section v-if="!dashboard" class="study-videos" aria-labelledby="study-videos-title">
      <header class="section-rule">
        <h2 id="study-videos-title">公开学习视频</h2>
        <span>B 站 · {{ studyVideoCount }} 个视频</span>
      </header>
      <section v-for="level in studyVideoLevels" :key="level.name" class="study-level" :aria-label="level.name + '课程'">
        <h3>{{ level.name }}</h3>
        <p>{{ level.description }}</p>
        <div class="study-video-grid">
          <a v-for="video in level.videos" :key="video.id" class="study-video"
            :href="'https://www.bilibili.com/video/' + video.id + '/'" target="_blank" rel="noopener noreferrer">
            <span class="study-video-meta"><span class="badge">{{ video.track }}</span><span>{{ video.creator }}</span></span>
            <h4>{{ video.title }}</h4>
            <p>{{ video.description }}</p>
            <span class="study-video-link">去 B 站观看 <span aria-hidden="true">↗</span></span>
          </a>
        </div>
      </section>
    </section>
    <section v-if="!canView" class="resource-access"><div><h2>资源库需要会员身份</h2>
        <p>{{ auth.user ? '当前账号尚未达到会员等级，请联系协会负责人。' : '登录会员账号后可以查看所选分类的实际目录与下载地址。' }}</p>
      </div><RouterLink v-if="!auth.user" class="button" :to="{ path: '/login', query: { redirect: returnToGuide } }">登录后查看{{ selectedGuide.category }} <span aria-hidden="true">↗</span></RouterLink>
    </section>
    <template v-else>
      <div class="toolbar resource-filter">
        <div v-if="dashboard" class="shelf-search">
          <label class="sr-only" for="shelf-search">搜索本页资源</label>
          <input id="shelf-search" ref="shelfSearch" v-model="queryText" type="search" placeholder="搜索本页资源" title="按标题、简介或分类搜索本页资源" />
          <button v-if="queryText && (visibleResources.length || !items.length || !queryText.trim())" class="search-reset" type="button" aria-label="清空资源搜索" @click="clearShelfSearch">×</button>
        </div>
        <label class="resource-category">
          <span>分类</span>
          <select v-model="category" :title="category || '全部分类'" :disabled="loading" @change="loadResources(1)">
            <option value="">全部分类</option>
            <option v-for="value in categories" :key="value" :value="value">{{ value }}</option>
          </select>
        </label>
        <span v-if="loading || error" class="count muted">{{ loading ? '正在读取…' : '未能读取' }}</span>
        <span v-else-if="dashboard && queryText.trim()" class="count muted" role="status">本页匹配 {{ visibleResources.length }} 份资源</span>
        <span v-else class="count muted">共 {{ total }} 份资源</span>
        <button class="secondary" :disabled="loading" @click="loadResources()">刷新</button>
      </div>
      <WorkspaceComposer v-if="canManage" ref="composer" :title="draft.id ? '编辑资源' : '发布资源'">
      <form class="stack" @submit.prevent="save">
        <div class="form-grid"><label class="field">资源标题<input v-model="draft.title" :disabled="editorBusy" required maxlength="128" aria-describedby="resource-limit" /></label><label class="field">分类<input v-model="draft.category" :disabled="editorBusy" maxlength="64" list="resource-categories" /><datalist id="resource-categories"><option v-for="value in categories" :key="value" :value="value" /></datalist></label></div>
        <label class="field">资源简介<textarea v-model="draft.summary" :disabled="editorBusy" maxlength="500" rows="3" aria-describedby="resource-limit" /></label>
        <p id="resource-limit" class="muted field-limit">标题 {{ draft.title.length }}/128 字 · 简介 {{ draft.summary.length }}/500 字</p>
        <label class="field">下载地址<input v-model="draft.fileUrl" :disabled="editorBusy" maxlength="500" required placeholder="上传文件或填写下载地址" /></label>
        <label class="field">上传文件<input type="file" :disabled="editorBusy" @change="upload" /></label>
        <p v-if="uploading" role="status">正在上传文件…</p>
        <details class="resource-proof"><summary>预览资源卡片</summary><article>
          <span class="badge">{{ draft.category || '未分类' }}</span><h3>{{ draft.title || '资源标题待填写' }}</h3><p>{{ draft.summary || '资源简介待填写' }}</p>
        </article></details>
        <div class="actions"><button :disabled="editorBusy">{{ saving ? '保存中…' : draft.id ? '保存修改' : '发布资源' }}</button><button type="button" class="secondary" :disabled="editorBusy" @click="draft = empty()">{{ draft.id ? '取消编辑' : '清空表单' }}</button></div>
      </form>
    </WorkspaceComposer>

      <p v-if="error" class="error" role="alert">{{ error }} <button class="secondary" @click="loadResources()">重试</button></p>
      <p v-else-if="loading" role="status">正在加载资源…</p>
      <div v-else-if="!items.length && !error" class="panel empty">当前分类暂无资源。</div>
      <div v-else-if="dashboard && !error && !visibleResources.length" class="empty"><p>本页没有匹配的资源。</p><button class="secondary" @click="clearShelfSearch">清除搜索</button></div>
      <div v-else class="resource-grid">
        <article v-for="item in visibleResources" :key="item.id" class="resource-item" :data-focused="dashboard && String(item.id) === route.query?.resource || undefined" tabindex="-1">
          <span v-if="dashboard" class="file-mark" aria-hidden="true"><WorkspaceIcon name="resources" /></span>
          <div class="resource-copy">
            <span class="badge">{{ item.category || '未分类' }}</span>
            <h2>{{ item.title }}</h2><p v-if="item.summary || !dashboard">{{ item.summary || '暂无简介' }}</p>
          </div>
          <div class="resource-meta">
            <span>{{ formatDateTime(item.createTime) }} · 下载 {{ item.downloadCount || 0 }} 次</span>
            <div class="actions">
              <button :disabled="downloading.has(item.id)" @click="download(item)">{{ downloading.has(item.id) ? '正在打开…' : storedFile(item) ? '下载文件' : '打开资源' }}</button>
              <template v-if="canManageItem(item)">
                <button class="secondary" :disabled="editorBusy" @click="editResource(item)">编辑</button>
                <button class="danger" :disabled="editorBusy" @click="remove(item)">{{ mutating === item.id ? '删除中…' : '删除' }}</button>
              </template>
            </div>
          </div>
        </article>
      </div>
      <nav v-if="!error && pages > 1" class="toolbar collection-pagination" aria-label="资源分页"><button class="secondary" :disabled="page <= 1 || loading" @click="loadResources(page - 1)">上一页</button><span>第 {{ page }} / {{ pages }} 页</span><button class="secondary" :disabled="page >= pages || loading" @click="loadResources(page + 1)">下一页</button></nav>
      <ResourceGuide v-if="dashboard" v-model="guideIndex" :guides="guides" :open="!error && !loading && !items.length && !queryText.trim()" />
    </template>
    </div>
  </section>
</template>

<style scoped>
.field-limit { text-align: right; font-size: .8rem; margin-top: -.6rem; }
.workspace-flow { display: contents; }
.resource-access { grid-column: 1/-1; }
.study-videos { min-width: 0; }
.study-videos > header span { color: var(--muted); font-size: .84rem; }
.study-level { margin-top: clamp(1.5rem, 3vw, 2.5rem); }
.study-level > h3 { font-size: 1.25rem; }
.study-level > p { margin-top: .3rem; color: var(--muted); }
.study-video-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: .85rem;
  margin-top: 1rem;
}
.study-video {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: .5rem;
  padding: clamp(.95rem, 2.1vw, 1.45rem);
  border: 1px solid var(--border);
  border-radius: .65rem;
  background: linear-gradient(140deg, var(--surface), color-mix(in srgb, var(--surface) 85%, var(--soft)));
  color: var(--text);
}
.study-video:hover { border-color: var(--accent); text-decoration: none; }
.study-video-meta { display: flex; align-items: center; flex-wrap: wrap; gap: .5rem; color: var(--muted); font-size: .82rem; }
.study-video h4 { font-size: 1.08rem; }
.study-video p { font-size: .9rem; }
.study-video-link { margin-top: auto; padding-top: .3rem; color: var(--accent); font-size: .85rem; font-weight: 650; }
@media (max-width: 1040px) { .study-video-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 560px) { .study-video-grid { grid-template-columns: minmax(0, 1fr); } }
.resource-proof summary { color: var(--accent); cursor: pointer; }
.resource-proof article { margin-top: .6rem; padding: 1rem; background: var(--bg); border: 1px solid var(--border); overflow-wrap: anywhere; }
.resource-proof h3 { margin-top: .4rem; }
.resource-proof .badge, .resource-copy .badge { max-width: 100%; white-space: normal; overflow-wrap: anywhere; }

.resource-access { border-block: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1.4rem; padding: clamp(1.5rem, 3.5vw, 3.5rem) 0; }
.resource-access h2 { font-size: clamp(1.35rem, 2.2vw, 2rem); }
.resource-filter { border-bottom: 1px solid var(--border); padding-bottom: 1rem; margin: 0; gap: .85rem; }
.resource-filter label { display: flex; align-items: center; gap: .6rem; }
.resource-filter :is(input,select) { margin-block: 0; }
/* WebKit includes the selected option's intrinsic width in page scrolling. */
.resource-category { overflow: hidden; }
.resource-category select { text-overflow: ellipsis; }
.resource-category select:focus-visible { outline-offset: -3px; }
.resource-filter .count { margin-inline-start: auto; font-size: .9rem; }
.resource-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 24rem), 1fr)); gap: 1rem clamp(1.5rem, 3.5vw, 3rem); }
.resource-item { display: flex; min-width: 0; flex-direction: column; justify-content: space-between; gap: 1.6rem; padding: 1rem .1rem 1.5rem; border-bottom: 1px solid var(--border); overflow-wrap: anywhere; }
.resource-copy h2 { font-size: clamp(1.15rem, 1.6vw, 1.6rem); margin-top: .65rem; }
.resource-copy p { font-size: .95rem; margin-top: .36rem; }
.resource-meta > span { color: var(--muted); font-size: .83rem; }
.resource-meta .actions { margin-top: .75rem; }
@media (max-width: 480px) { .resource-filter .count { margin-inline-start: 0; } }
</style>
