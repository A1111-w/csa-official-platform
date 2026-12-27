<script setup lang="ts">
import DeskHeading from '../desk/DeskHeading.vue'
import WorkspaceIcon from '@/views/WorkspaceIcon.vue'
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { accountService } from '@/services/account'
import { publicService } from '@/services/public'
import { useAuthStore } from '@/store/useAuthStore'
import { introductionSource, renderIntroduction } from '@/lib/association-introduction'
import { notify } from '@/lib/notify'
import { downloadJson, errorText } from './helpers'

const auth = useAuthStore()
const router = useRouter()
const area = ref<'security' | 'data' | 'public'>('security')
const canEdit = computed(() => (auth.user?.roleLevel ?? 0) >= 4)
const passwords = reactive({ current: '', next: '', confirm: '' })
const passwordRules = [
  { label: '长度 8–64 位', valid: (s: string) => s.length >= 8 && s.length <= 64 },
  { label: '包含英文字母和数字', valid: (s: string) => /[A-Za-z]/.test(s) && /\d/.test(s) },
  { label: '仅使用英文字母和数字', valid: (s: string) => /^[A-Za-z\d]+$/.test(s) },
]
const checkedPassword = ref(false)
const newPasswordField = ref<HTMLInputElement | null>(null)
const confirmationField = ref<HTMLInputElement | null>(null)
const unmetRules = computed(() => passwordRules.filter(rule => !rule.valid(passwords.next)).map(rule => rule.label))
const invalidNewPassword = computed(() => checkedPassword.value && unmetRules.value.length > 0)
const invalidConfirmation = computed(() => checkedPassword.value && !invalidNewPassword.value && passwords.confirm !== passwords.next)
const pending = ref('')
const content = ref('')
let loadedIntroduction = ''
const loadingAbout = ref(false)
const aboutError = ref('')
const preview = computed(() => renderIntroduction(content.value))
async function finishSession() {
  auth.logout()
  await router.replace('/login')
}
async function changePassword() {
  if (pending.value || !passwords.current) return
  checkedPassword.value = true
  if (invalidNewPassword.value || invalidConfirmation.value) {
    await nextTick()
    const field = invalidNewPassword.value ? newPasswordField.value : confirmationField.value
    field?.focus()
    return
  }
  pending.value = 'password'
  try {
    await accountService.changePassword({ currentPassword: passwords.current, newPassword: passwords.next })
    checkedPassword.value = false
    passwords.current = passwords.next = passwords.confirm = ''
    notify.success('密码已修改，请重新登录')
    await finishSession()
  } catch (e) { notify.error(errorText(e)) }
  finally { pending.value = '' }
}
async function accountAction(action: 'sessions' | 'deactivate' | 'delete' | 'export') {
  if (pending.value) return
  const messages = {
    sessions: '吊销全部会话后，所有设备都需要重新登录。继续吗？',
    deactivate: '停用后账号将不能登录，但数据会按保留策略处理。继续吗？',
    delete: '提交删除申请后账号会立即退出；保留期结束后系统会按策略匿名化账号及关联个人字段。继续吗？',
  }
  if (action !== 'export' && !window.confirm(messages[action])) return
  pending.value = action
  try {
    if (action === 'export') {
      downloadJson(await accountService.exportData(), `csa-personal-data-${new Date().toISOString().slice(0, 10)}.json`)
      notify.success('个人数据已导出')
    } else {
      if (action === 'sessions') await accountService.revokeSessions()
      if (action === 'deactivate') await accountService.deactivate()
      if (action === 'delete') await accountService.requestDeletion()
      notify.success('操作已完成，请重新登录')
      await finishSession()
    }
  } catch (e) { notify.error(errorText(e)) }
  finally { pending.value = '' }
}
async function loadAbout() {
  if (!canEdit.value) return
  loadingAbout.value = true
  aboutError.value = ''
  try {
    loadedIntroduction = introductionSource(await publicService.getAbout())
    content.value = loadedIntroduction
  }
  catch (e) { aboutError.value = errorText(e) }
  finally { loadingAbout.value = false }
}
async function saveAbout() {
  if (!canEdit.value || pending.value || loadingAbout.value || aboutError.value) return
  if (content.value === loadedIntroduction) { notify.info('内容未变更'); return }
  pending.value = 'about'
  try {
    await publicService.updateAbout(content.value)
    loadedIntroduction = introductionSource(content.value)
    content.value = loadedIntroduction
    notify.success('协会介绍已更新')
  }
  catch (e) { notify.error(errorText(e)) }
  finally { pending.value = '' }
}
onMounted(loadAbout)
</script>

<template>
  <section class="page stack folio">
    <DeskHeading :title="canEdit ? '账户与公开设置' : '账户设置'" lead="Account" accent="Settings" :intro="canEdit ? '管理账号安全、个人数据与协会公开介绍。' : '管理账号安全、会话与个人数据。'">
      <RouterLink class="button secondary" to="/dashboard/profile">返回个人资料<WorkspaceIcon name="next"/></RouterLink>
    </DeskHeading>
    <nav class="settings-nav" aria-label="设置分类">
      <button class="secondary" :aria-pressed="area === 'security'" @click="area = 'security'">安全与会话</button>
      <button class="secondary" :aria-pressed="area === 'data'" @click="area = 'data'">个人数据</button>
      <button v-if="canEdit" class="secondary" :aria-pressed="area === 'public'" @click="area = 'public'">协会介绍</button>
    </nav>
    <div v-show="area === 'security'" class="grid security-controls">
      <form class="panel stack" @submit.prevent="changePassword">
        <h2>修改密码</h2><p class="muted">修改密码会立即吊销旧会话。</p>
        <label class="field">当前密码<input v-model="passwords.current" type="password" autocomplete="current-password" required :disabled="!!pending" /></label>
        <label class="field">新密码<input ref="newPasswordField" v-model="passwords.next" @invalid="checkedPassword = true" :aria-invalid="invalidNewPassword" type="password" autocomplete="new-password" minlength="8" maxlength="64" :aria-describedby="invalidNewPassword ? 'password-checks new-password-error' : 'password-checks'" required :disabled="!!pending" /></label>
        <ul id="password-checks" class="password-checks" aria-label="新密码要求">
          <li v-for="rule in passwordRules" :key="rule.label" :class="{ met: rule.valid(passwords.next) }"><span>{{ rule.valid(passwords.next) ? '✓ 已满足' : '○ 待满足' }}</span> {{ rule.label }}</li>
        </ul>
        <p v-if="invalidNewPassword" id="new-password-error" class="error" role="alert">新密码尚未满足：{{ unmetRules.join('、') }}。</p>
        <label class="field">确认新密码<input ref="confirmationField" v-model="passwords.confirm" @invalid="checkedPassword = true" :aria-invalid="invalidConfirmation" :aria-describedby="invalidConfirmation ? 'confirm-password-error' : undefined" type="password" autocomplete="new-password" required :disabled="!!pending" /></label>
        <p v-if="invalidConfirmation" id="confirm-password-error" class="error" role="alert">两次输入的新密码不一致。</p>
        <p v-else-if="passwords.confirm" role="status" class="muted">{{ passwords.confirm === passwords.next ? '两次输入一致' : '两次输入尚未一致' }}</p>
        <button :disabled="!!pending">{{ pending === 'password' ? '正在修改…' : '修改密码' }}</button>
      </form>
      <section class="panel session-panel">
        <svg width="64" height="58" viewBox="0 0 64 58" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
          <rect x="3" y="6" width="46" height="32" rx="4"/><path d="M25 38v8m-10 0h20M4 31h44"/>
          <rect x="40" y="20" width="20" height="32" rx="4" fill="var(--paper)"/><path d="M47 47h6M19 17l5 5 8-9" />
        </svg>
        <h2>会话管理</h2><p>发现异常登录时，可以让所有设备重新认证。</p><button class="secondary" :disabled="!!pending" @click="accountAction('sessions')">吊销全部会话</button></section>
    </div>
    <div v-show="area === 'data'" class="stack data-controls">
      <section class="panel"><h2>导出个人数据</h2><p>下载当前账号的资料、简历、文件元数据和安全事件摘要。</p><button class="secondary" :disabled="!!pending" @click="accountAction('export')">导出个人数据</button></section>
    <section class="panel account-danger"><h2>停用或删除账号</h2><p>两种操作都会立即退出。删除申请会进入数据保留期，期满后后台任务匿名化账号及关联个人字段。</p><div class="actions"><button class="secondary" :disabled="!!pending" @click="accountAction('deactivate')">停用账号</button><button class="danger" :disabled="!!pending" @click="accountAction('delete')">提交删除申请</button></div></section>
    </div>
    <section v-if="canEdit" v-show="area === 'public'" class="panel stack public-editor">
      <div class="toolbar"><h2>协会介绍内容管理</h2><button class="secondary" :disabled="loadingAbout || !!pending" @click="loadAbout">重新加载</button></div>
      <p class="muted">支持基础 HTML。保存后同步更新首页和关于页；危险标签和事件属性会被清洗。</p>
      <p v-if="aboutError" class="error" role="alert">{{ aboutError }}，请重新加载后编辑。</p>
      <p v-if="loadingAbout" role="status">正在加载介绍…</p>
      <form v-else @submit.prevent="saveAbout">
        <div class="grid"><label class="field">编辑内容<textarea v-model="content" rows="16" :disabled="!!pending || !!aboutError" /></label><div><h3>页面预览</h3><div class="rich-text" v-html="preview" /></div></div>
        <button :disabled="!!pending || !!aboutError">{{ pending === 'about' ? '保存中…' : '保存修改' }}</button>
      </form>
    </section>

  </section>
</template>
<style scoped>
.rich-text :deep(img) { max-width: 100%; height: auto; }
.password-checks { display: flex; flex-wrap: wrap; gap: .35rem 1rem; padding: 0; margin: 0; list-style: none; font-size: .84rem; color: var(--muted); }
.password-checks .met { color: var(--accent); }
.password-checks span { font-weight: 650; }
</style>
