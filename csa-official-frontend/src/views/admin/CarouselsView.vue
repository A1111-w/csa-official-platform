<script setup lang="ts">
import { preset } from '@/art/preset'
import PaintedScene from '@/art/PaintedScene.vue'
import DeskMark from '../desk/DeskMark.vue'
import Icon from '../editors/StudioIcon.vue'
import StudioHelp from '../editors/StudioHelp.vue'
import '../editors/studio.css'
import PreviewArt from '../editors/PreviewArt.vue'
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { carouselService, type CarouselAdminItem, type SaveCarouselPayload } from '@/services/carousel'
import { fileService } from '@/services/file'
import { useAuthStore } from '@/store/useAuthStore'
import { formatDateTime, resolveAssetUrl } from '@/lib/format'
import { resolveCarouselTarget } from '@/lib/carousel-target'
import { notify } from '@/lib/notify'
import { errorText } from './helpers'

const auth = useAuthStore()
const router = useRouter()
const canManage = computed(() => (auth.user?.roleLevel ?? 0) >= 4)
const items = ref<CarouselAdminItem[]>([])
const loading = ref(false), saving = ref(false), uploading = ref(false), error = ref('')
const mutating = ref<number | null>(null)
const emptyDraft = (): SaveCarouselPayload => ({ title: '', imgUrl: '', targetUrl: '', sortOrder: 0, status: 1 })
const draft = ref(emptyDraft())
const titleInput = ref<HTMLInputElement | null>(null)
const busy = computed(() => saving.value || uploading.value || mutating.value !== null)
const previewFrame = ref<'wide' | 'narrow'>('wide')
const enabledCount = computed(() => items.value.filter(item => item.status === 1).length)
function safeTarget(value?: string | null) {
  const target = resolveCarouselTarget(value, router.options.history.base)
  if (!target) return ''
  return target.external ? target.href : router.resolve(target.href).href
}
function imageSource(value?: string | null) {
  const raw = value?.trim()
  if (!raw || /^[?#]/.test(raw) || !resolveCarouselTarget(raw)) return ''
  // Images use the API's asset base, unlike in-app page destinations.
  return resolveAssetUrl(raw)
}
const preview = computed(() => imageSource(draft.value.imgUrl))
const previewFailed = ref(false)
const imageError = computed(() => {
  const raw = draft.value.imgUrl.trim()
  if (raw.length > 500) return '图片地址不能超过 500 个字符。'
  return raw && !preview.value ? '请填写以 / 开头的图片路径或完整的 HTTP(S) 图片地址。' : ''
})
const draftTarget = computed(() => safeTarget(draft.value.targetUrl))
const targetError = computed(() => {
  const raw = draft.value.targetUrl?.trim()
  if (!raw) return ''
  if (raw.length > 500) return '跳转地址不能超过 500 个字符。'
  return draftTarget.value ? '' : '请填写站内路径（如 /competitions）或完整的 HTTP(S) 跳转地址。'
})
async function load() {
  if (!canManage.value) return
  loading.value = true; error.value = ''
  try { items.value = await carouselService.list(); failedThumbs.value = [] }
  catch (e) { error.value = errorText(e); items.value = [] }
  finally { loading.value = false }
}
const dragActive = ref(false)
const imageSize = ref('')
const uploadedName = ref('')
const failedThumbs = ref<string[]>([])
const failedKey = (item: CarouselAdminItem) => item.id + ':' + item.imgUrl
watch(preview, () => { imageSize.value = ''; previewFailed.value = false })
function resetDraft() {
  draft.value = emptyDraft()
  uploadedName.value = ''
  previewFailed.value = false
}
function focusTitle() {
  void nextTick(() => {
    const el = titleInput.value
    if (!el) return
    // Selecting a slide from a long list should also bring the form back on screen.
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' })
    el.focus({ preventScroll: true })
  })
}
function edit(item: CarouselAdminItem) {
  if (busy.value) return
  draft.value = { id: item.id, title: item.title, imgUrl: item.imgUrl, targetUrl: item.targetUrl || '', sortOrder: item.sortOrder ?? 0, status: item.status === 1 ? 1 : 0 }
  uploadedName.value = ''
  previewFailed.value = false
  focusTitle()
}
function measure(event: Event) {
  const image = event.target as HTMLImageElement
  imageSize.value = image.naturalWidth + ' × ' + image.naturalHeight + ' px'
}
function chooseFile(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  input.value = ''
  void upload(files)
}
function dropFile(event: DragEvent) {
  dragActive.value = false
  void upload(Array.from(event.dataTransfer?.files ?? []))
}
async function upload(files: File[]) {
  const file = files[0]
  if (!file || !canManage.value || busy.value) return
  if (files.length !== 1) { notify.error('一次请选择一张图片'); return }
  if (!['image/jpeg', 'image/png', 'image/gif'].includes(file.type)) { notify.error('请选择 JPG、PNG 或 GIF 图片'); return }
  uploading.value = true
  try {
    const uploaded = await fileService.upload(file)
    if (typeof uploaded !== 'string' || uploaded.trim().length > 500 || !imageSource(uploaded)) {
      notify.error('未获得有效的图片地址，请重新上传。')
      return
    }
    draft.value.imgUrl = uploaded.trim()
    uploadedName.value = file.name
    previewFailed.value = false
    notify.success('图片已上传，请保存轮播图。')
  }
  catch (e) { notify.error(errorText(e)) }
  finally { uploading.value = false }
}
async function save() {
  if (!canManage.value || busy.value) return
  const payload = { ...draft.value, title: draft.value.title.trim(), imgUrl: draft.value.imgUrl.trim(), targetUrl: draft.value.targetUrl?.trim() || null, sortOrder: Number(draft.value.sortOrder) }
  if (!payload.title || !payload.imgUrl) { notify.error('请填写标题并上传图片或填写图片地址'); return }
  if (payload.title.length > 128) { notify.error('标题不能超过 128 个字符。'); return }
  if (imageError.value || targetError.value) { notify.error(imageError.value || targetError.value); return }
  if (!Number.isInteger(payload.sortOrder) || Math.abs(payload.sortOrder) > 100000) { notify.error('排序值必须是 -100000 到 100000 之间的整数'); return }
  saving.value = true
  try {
    await carouselService.save(payload)
    notify.success(payload.id ? '轮播图已更新' : '轮播图已创建'); resetDraft(); await load()
  } catch (e) { notify.error(errorText(e)) }
  finally { saving.value = false }
}
async function mutate(item: CarouselAdminItem, action: 'toggle' | 'delete') {
  if (!canManage.value || busy.value) return
  if (action === 'delete' && !window.confirm(`确认删除轮播图“${item.title}”吗？`)) return
  mutating.value = item.id
  try {
    if (action === 'delete') {
      await carouselService.remove(item.id)
      if (draft.value.id === item.id) resetDraft()
      notify.success('轮播图已删除')
    } else {
      const status = item.status === 1 ? 0 : 1
      await carouselService.save({ id: item.id, title: item.title, imgUrl: item.imgUrl, targetUrl: item.targetUrl, sortOrder: item.sortOrder, status })
      if (draft.value.id === item.id) draft.value.status = status
      notify.success(status === 1 ? '轮播图已启用' : '轮播图已停用')
    }
    await load()
  } catch (e) { notify.error(errorText(e)) }
  finally { mutating.value = null }
}
onMounted(load)
</script>

<template>
  <section class="page studio-page banners-page">
    <header class="studio-heading">
      <div class="studio-identity">
        <div class="studio-title"><h1>首页轮播管理</h1><DeskMark lead="Home" accent="Carousel"/></div>
        <p>管理首页展示顺序，预览电脑和手机上的裁切效果。</p>
      </div>
      <div v-if="canManage" class="studio-actions">
        <StudioHelp/>
        <a :href="router.resolve('/').href" class="studio-btn" target="_blank" rel="noopener noreferrer">查看首页<Icon name="external"/></a>
      </div>
    </header>
    <p v-if="!canManage" class="studio-card">该页面仅向会长及以上开放。</p>
    <template v-else>
      <div id="carousel-editor" class="banner-studio">
        <form class="studio-card banner-form" @submit.prevent="save">
          <div class="studio-card-head">
            <h2><Icon :name="draft.id ? 'edit' : 'image'"/>{{ draft.id ? '编辑轮播图' : '新增轮播图' }}</h2>
            <button type="button" role="switch" aria-label="启用轮播图" :aria-checked="draft.status === 1"
              class="banner-switch" :disabled="busy" @click="draft.status = draft.status === 1 ? 0 : 1">
              {{ draft.status === 1 ? '启用' : '停用' }}<span aria-hidden="true"></span>
            </button>
          </div>
          <fieldset :disabled="busy" class="banner-fields">
            <div class="banner-meta">
              <div class="studio-field">
                <div class="studio-label-line"><label for="banner-title">标题</label><small>{{ draft.title.length }} / 128</small></div>
                <input id="banner-title" ref="titleInput" v-model="draft.title" maxlength="128" required placeholder="输入轮播图标题"/>
              </div>
              <div class="studio-field">
                <div class="studio-label-line"><label for="banner-order">排序值</label><small id="order-help">越小越靠前</small></div>
                <input id="banner-order" v-model.number="draft.sortOrder" type="number" min="-100000" max="100000" step="1" aria-describedby="order-help" required/>
              </div>
            </div>
            <label class="banner-drop" :class="{ dragging: dragActive, uploading }"
              @dragover.prevent="dragActive = !busy" @dragleave.prevent="dragActive = false" @drop.prevent.stop="dropFile">
              <input type="file" aria-label="上传图片" accept="image/jpeg,image/png,image/gif" @change="chooseFile"/>
              <span class="drop-symbol"><Icon :name="uploading ? 'refresh' : uploadedName ? 'check' : 'upload'" :class="{ rotating:uploading }"/></span>
              <span class="drop-copy">
                <strong v-if="uploading" role="status">正在上传…</strong>
                <strong v-else-if="dragActive">松开即可上传图片</strong>
                <strong v-else-if="uploadedName" :title="uploadedName">{{ uploadedName }}</strong>
                <span v-else><strong>点击上传图片</strong><span class="drag-hint"> 或拖放到这里</span></span>
                <small>{{ uploadedName ? '点击更换图片' : '支持 JPG、PNG、GIF' }}</small>
              </span>
            </label>
            <div class="studio-field">
              <label for="image-url">图片地址</label>
              <div class="studio-input">
                <Icon name="image"/>
                <input id="image-url" v-model="draft.imgUrl" maxlength="500" required :aria-invalid="!!imageError" :aria-describedby="imageError ? 'image-url-error' : undefined"
                  placeholder="上传后的文件路径或 HTTPS 图片地址" spellcheck="false" @input="uploadedName = ''"/>
              </div>
              <p v-if="imageError" id="image-url-error" class="error">{{ imageError }}</p>
            </div>
            <div class="studio-field">
              <label for="banner-link">跳转地址<span class="studio-optional">（选填）</span></label>
              <div class="studio-input">
                <Icon name="link"/>
                <input id="banner-link" v-model="draft.targetUrl" maxlength="500" :aria-invalid="!!targetError" :aria-describedby="targetError ? 'target-url-error' : undefined"
                  placeholder="/competitions 或 https://…" spellcheck="false"/>
              </div>
              <p v-if="targetError" id="target-url-error" class="error">{{ targetError }}</p>
            </div>
            <div class="studio-actions banner-actions">
              <button class="studio-btn primary" type="submit"><Icon name="save"/>{{ saving ? '保存中…' : '保存轮播图' }}</button>
              <button type="button" class="studio-btn" @click="resetDraft">{{ draft.id ? '取消编辑' : '重置' }}</button>
            </div>
          </fieldset>
        </form>
        <section class="studio-card carousel-proof" aria-label="图片预览">
          <div class="studio-card-head">
            <h2><Icon name="eye"/>图片预览</h2>
            <div class="studio-segments" role="group" aria-label="预览裁切画幅">
              <button type="button" :aria-pressed="previewFrame === 'wide'" @click="previewFrame = 'wide'"><Icon name="screen"/>宽屏裁切</button>
              <button type="button" :aria-pressed="previewFrame === 'narrow'" @click="previewFrame = 'narrow'"><Icon name="phone"/>手机裁切</button>
            </div>
          </div>
          <div class="proof-stage" :data-layout="previewFrame">
            <div class="crop-frame" :data-frame="previewFrame">
              <PaintedScene v-if="preset(draft.imgUrl)" class="preview-image" :name="preset(draft.imgUrl)!"/>
                <img v-else-if="preview && !previewFailed" :key="preview" class="preview-image" :src="preview" :alt="draft.title || '轮播图片预览'" @load="measure" @error="previewFailed = true; imageSize = ''"/>
              <div v-else-if="previewFailed" class="proof-message">
                <Icon name="alert"/><p role="status">暂时无法加载预览，请检查图片地址。</p>
                <button type="button" class="studio-btn" @click="previewFailed = false">重新加载</button>
              </div>
              <div v-else class="proof-message">
                <PreviewArt/>
                <p>上传图片或填写图片地址后预览</p>
              </div>
            </div>
          </div>
          <div class="proof-info">
            <div class="proof-note">
              <Icon :name="previewFrame === 'wide' ? 'screen' : 'phone'"/>
              <span>{{ previewFrame === 'wide' ? '宽屏 2.2 : 1' : '手机 1.7 : 1' }}</span>
              <span>居中裁切</span>
              <span v-if="imageSize">原图 {{ imageSize }}</span>
            </div>
            <div v-if="draft.title.trim() || draftTarget" class="proof-caption">
              <h3 v-if="draft.title.trim()">{{ draft.title }}</h3>
              <a v-if="draftTarget" :href="draftTarget" target="_blank" rel="noopener noreferrer">打开目标页面<Icon name="external"/></a>
            </div>
          </div>
        </section>
      </div>
      <section class="studio-card media-shelf banner-shelf" aria-label="轮播列表">
        <div class="studio-card-head">
          <div class="shelf-name">
            <h2><Icon name="shelf"/>轮播列表</h2>
            <span v-if="!loading && !error">共 {{ items.length }} 张 <i/> 已启用 {{ enabledCount }} 张</span>
          </div>
          <div class="studio-actions">
            <button type="button" class="studio-btn" :disabled="loading || busy" aria-label="刷新列表" title="刷新列表" @click="load">
              <Icon name="refresh" :class="{ rotating:loading }"/><span>刷新列表</span>
            </button>
            <button v-if="items.length" type="button" class="studio-btn accent" :disabled="busy" @click="focusTitle">
              <Icon :name="draft.id ? 'edit' : 'plus'"/>{{ draft.id ? '继续编辑' : '新增轮播图' }}
            </button>
          </div>
        </div>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <p v-else-if="loading" role="status">正在加载轮播列表…</p>
        <div v-else-if="items.length" class="banner-list">
          <article v-for="item in items" :key="item.id" :class="{ chosen: draft.id === item.id }">
            <button type="button" class="media-pick" :disabled="busy" :aria-label="'编辑 ' + item.title" @click="edit(item)">
              <PaintedScene v-if="preset(item.imgUrl)" :name="preset(item.imgUrl)!"/>
                <img v-else-if="imageSource(item.imgUrl) && !failedThumbs.includes(failedKey(item))" :src="imageSource(item.imgUrl)" alt="" loading="lazy" @error="failedThumbs.push(failedKey(item))"/>
              <span v-else class="banner-unavailable"><Icon name="image"/></span>
              <strong>{{ item.title }}</strong><Icon name="edit"/>
            </button>
            <div class="media-caption">
              <span class="studio-state" :class="{ enabled:item.status === 1 }">{{ item.status === 1 ? '启用' : '停用' }}</span>
              <span>排序 {{ item.sortOrder }}</span>
              <time v-if="item.updateTime || item.createTime">{{ formatDateTime(item.updateTime || item.createTime) }}</time>
              <a v-if="safeTarget(item.targetUrl)" :href="safeTarget(item.targetUrl)" target="_blank" rel="noopener noreferrer">跳转目标<Icon name="external"/></a>
            </div>
            <div class="studio-actions">
              <button type="button" class="studio-btn" :disabled="busy" :aria-label="(item.status === 1 ? '停用 ' : '启用 ') + item.title + '（编号 ' + item.id + '）'" @click="mutate(item, 'toggle')">{{ item.status === 1 ? '停用' : '启用' }}</button>
              <button type="button" class="studio-btn media-delete" :disabled="busy" :aria-label="'删除 ' + item.title + '（编号 ' + item.id + '）'" @click="mutate(item, 'delete')"><Icon name="trash"/>删除</button>
            </div>
          </article>
        </div>
        <p v-else class="shelf-empty"><Icon name="image"/>尚未添加轮播图。保存后可在这里管理。</p>
      </section>
    </template>
  </section>
</template>
