<script lang="ts">
// The router remounts this view between steps. Hand off only the mailbox, in memory, to that one navigation.
const recoveryMailbox = new WeakMap<object, string>()
</script>

<script setup lang="ts">
import { colorMode as backdropMode } from '@/lib/appearance'
import PaintedScene from '@/art/PaintedScene.vue'
import { computed, nextTick, onBeforeUnmount, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { authService } from '@/services/auth'
import { publicService } from '@/services/public'
import { getSafeRedirect } from '@/lib/navigation'
import { notify } from '@/lib/notify'
import { useAuthStore } from '@/store/useAuthStore'
import { skyMinute } from '@/lib/appearance'
import { solarTheme } from '@/views/public/home/solar-theme'
import AuthCharacters, { type AuthSceneMood } from './AuthCharacters.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const mode = computed(() => route.path === '/register' ? 'register' : route.path === '/forgot-password' ? 'forgot' : route.path === '/reset-password' ? 'reset' : 'login')
const titles = { login: '登录你的账号', register: '加入 CSA', forgot: '找回密码', reset: '设置新密码' }
const submits = { login: '立即登录', register: '立即注册', forgot: '发送重置验证码', reset: '确认重置密码' }
const form = reactive({ username: '', password: '', confirmPassword: '', email: '', code: '', realName: '', studentId: '', college: '', className: '', inviteCode: '', merchantNo: '', privacyConsent: false })
const initialPath = route.path
form.email = recoveryMailbox.get(router.currentRoute.value) ?? ''
recoveryMailbox.delete(router.currentRoute.value)
const registerType = ref<'invite' | 'guest'>('invite')
const busy = ref(false)
const sending = ref(false)
const error = ref('')
const success = ref('')
const registered = ref(false)
const errors = reactive<Record<string, string>>({})
const formElement = ref<HTMLFormElement | null>(null)
const feedback = ref<HTMLElement | null>(null)
const showPassword = ref(false)
const showConfirm = ref(false)
const countdown = ref(0)
const privacyLoading = ref(false)
const privacyVersion = ref<string | null>(null)
const privacyError = ref('')
const focusedField = ref('')
const requestedTarget = computed(() => typeof route.query.redirect === 'string' ? getSafeRedirect(route.query.redirect, '') : '')
function authRoute(path: string) {
  return requestedTarget.value ? { path, query: { redirect: requestedTarget.value } } : { path }
}
const requestedTargetTitle = computed(() => String(router.resolve(requestedTarget.value).meta.title || '工作台'))
const usernameRule = /^[A-Za-z0-9_]{4,20}$/
const registrationPassword = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,20}$/
const resetPassword = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,64}$/
const codeRule = /^\d{6}$/
const matchesPassword = computed(() => Boolean(form.password && form.confirmPassword && form.password === form.confirmPassword))
const missingCredential = computed(() => {
  if (!usernameRule.test(form.username)) return 'username'
  if (!registrationPassword.test(form.password)) return 'password'
  return matchesPassword.value ? '' : 'confirmPassword'
})
const registrationSteps = computed(() => [
  { label: '账号与密码', field: missingCredential.value || 'username', done: !missingCredential.value },
  { label: '邮箱与验证码', field: validEmail() && !codeRule.test(form.code) ? 'code' : 'email', done: validEmail() && codeRule.test(form.code) },
  { label: '隐私确认', field: 'privacyConsent', done: Boolean(privacyVersion.value && form.privacyConsent) },
])
const stepsComplete = computed(() => registrationSteps.value.filter(step => step.done).length)
const sceneMood = computed<AuthSceneMood>(() => {
  if (showPassword.value || showConfirm.value) return 'peek'
  if (busy.value || sending.value) return 'waiting'
  const field = focusedField.value
  if (error.value || errors[field] || (!field && Object.keys(errors).length)) return 'error'
  if (field === 'password' || field === 'confirmPassword') return 'password'
  if (field === 'username' || field === 'email' || field === 'code') return field
  if (field) return 'profile'
  return success.value ? 'success' : 'idle'
})
// Only non-sensitive fields affect how far the eyes travel.
const readingProgress = computed(() => {
  if (focusedField.value === 'username') return Math.min(1, form.username.length / 16)
  if (focusedField.value === 'email') return Math.min(1, form.email.length / 24)
  return .5
})
const sky = computed(() => solarTheme(skyMinute.value))
const scene = computed(() => ({
  login: { label: '登录', title: 'Welcome', accent: 'back.', description: '和伙伴一起组队参赛、分享技术、打磨项目。' },
  register: { label: '注册', title: 'Join', accent: 'CSA.', description: '从第一次技术分享，到第一个开源项目。' },
  forgot: { label: '找回密码', title: 'Find your', accent: 'way.', description: '通过邮箱验证身份，重新进入协会工作台。' },
  reset: { label: '重置密码', title: 'A fresh', accent: 'start.', description: '设置新密码后，使用新密码登录协会账号。' },
})[mode.value])
let generation = 0
const cooldowns = new Map<string, number>()
let countdownTimer: ReturnType<typeof setTimeout> | undefined
let loginTimer: ReturnType<typeof setTimeout> | undefined
let alive = true

function clearErrors() { for (const key of Object.keys(errors)) delete errors[key] }
function clearFieldError(event: Event) {
  const field = event.target
  if (!(field instanceof HTMLInputElement)) return
  delete errors[field.name === 'privacyConsent' ? 'privacy' : field.name]
  if (field.name === 'password' && matchesPassword.value) delete errors.confirmPassword
  error.value = ''
  if (field.name === 'email') success.value = ''
}
watch(error, async value => {
  if (!value) return
  await nextTick()
  feedback.value?.scrollIntoView?.({ block: 'nearest' })
})
function validEmail() { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) }
function focusField(name: string) {
  const field = formElement.value?.elements.namedItem(name)
  if (field instanceof HTMLInputElement) field.focus()
}
// Browsers may resize only the visual viewport while the keyboard animates.
let viewportTimer: number | undefined
function keepFieldVisible() {
  window.clearTimeout(viewportTimer)
  if (!focusedField.value || window.innerWidth > 940) return
  viewportTimer = window.setTimeout(() => {
    const field = document.activeElement
    if (!(field instanceof HTMLInputElement) || !formElement.value?.contains(field)) return
    const viewport = window.visualViewport
    if (viewport && viewport.scale !== 1) return
    const header = parseFloat(getComputedStyle(field).getPropertyValue('--site-header-height')) || 60
    const top = (viewport?.offsetTop ?? 0) + header
    const height = (viewport?.height ?? window.innerHeight) - header
    const bounds = field.getBoundingClientRect()
    if (bounds.top >= top + 36 && bounds.bottom <= top + height - 44) return
    // Prefer showing the card heading and the next action together when the first field fits.
    const first = field === formElement.value.querySelector('input')
    const spaceAbove = first && height >= 350
      ? Math.min(146, height * .38)
      : Math.max(38, Math.min(104, height - 220))
    window.scrollBy({ top: bounds.top - (top + spaceAbove), behavior: 'instant' })
  }, 90)
}
function fieldFocus(event: FocusEvent) {
  const target = event.type === 'focusin' ? event.target : event.relatedTarget
  focusedField.value = target instanceof HTMLInputElement && target.type !== 'checkbox' && formElement.value?.contains(target) ? target.name : ''
  keepFieldVisible()
}
function advanceField(event: KeyboardEvent) {
  if (event.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const field = event.target
  if (!(field instanceof HTMLInputElement) || field.enterKeyHint !== 'next') return
  if (mode.value === 'login' && form.password) return
  const next: Record<string, string> = {
    username: mode.value === 'login' ? 'password' : 'email',
    email: 'code',
    code: 'password',
    password: 'confirmPassword',
  }
  if (next[field.name]) {
    event.preventDefault()
    focusField(next[field.name])
  }
}
async function loadPrivacy() {
  const current = generation
  privacyLoading.value = true; privacyError.value = ''; privacyVersion.value = null
  try {
    const notice = await publicService.getPrivacyNotice()
    if (alive && current === generation) {
      if (!notice.policyVersion?.trim()) throw new Error('隐私政策版本为空')
      privacyVersion.value = notice.policyVersion
    }
  } catch (reason) { if (alive && current === generation) privacyError.value = reason instanceof Error ? reason.message : '隐私政策暂时无法加载' }
  finally { if (alive && current === generation) privacyLoading.value = false }
}
watch(mode, () => {
  generation++
  clearTimeout(loginTimer)
  registered.value = false
  busy.value = false; sending.value = false; error.value = ''; success.value = ''; clearErrors()
  form.password = ''; form.confirmPassword = ''; form.code = ''; form.privacyConsent = false
  showPassword.value = false; showConfirm.value = false
  focusedField.value = ''
  countdown.value = 0; clearTimeout(countdownTimer); cooldowns.clear()
  if (mode.value === 'register') void loadPrivacy()
}, { immediate: true })

function validate() {
  clearErrors()
  if (mode.value === 'login') {
    if (!form.username.trim()) errors.username = '请输入用户名'
    if (!form.password) errors.password = '请输入密码'
    return !Object.keys(errors).length
  }
  if (!validEmail()) errors.email = '请输入有效邮箱'
  if (mode.value === 'forgot') return !Object.keys(errors).length
  if (!codeRule.test(form.code)) errors.code = '验证码必须是 6 位数字'
  if (mode.value === 'register') {
    if (!usernameRule.test(form.username)) errors.username = '用户名需为 4–20 位字母、数字或下划线'
    if (!registrationPassword.test(form.password)) errors.password = '密码需包含字母和数字，长度 6–20 位'
    if (!form.privacyConsent) errors.privacy = '请先阅读并同意隐私政策'
    if (!privacyVersion.value) errors.privacy = '隐私政策版本尚未加载，请重试'
  } else if (!resetPassword.test(form.password)) errors.password = '密码需包含字母和数字，长度 8–64 位'
  if (form.password !== form.confirmPassword) errors.confirmPassword = '两次输入的密码不一致'
  return !Object.keys(errors).length
}
const mailbox = computed(() => form.email.trim().toLowerCase())
function updateCountdown() {
  clearTimeout(countdownTimer)
  const now = Date.now()
  for (const [address, expires] of cooldowns) if (expires <= now) cooldowns.delete(address)
  const remaining = (cooldowns.get(mailbox.value) ?? 0) - now
  countdown.value = Math.max(0, Math.ceil(remaining / 1000))
  if (remaining > 0) countdownTimer = setTimeout(updateCountdown, Math.min(remaining, 1000))
}
watch(mailbox, (_, previous) => {
  if (mode.value !== 'register') return
  if (cooldowns.has(previous)) form.code = ''
  updateCountdown()
})
async function sendCode() {
  if (sending.value || countdown.value > 0 || busy.value) return
  if (!validEmail()) { errors.email = '请先输入有效的邮箱地址'; focusField('email'); return }
  delete errors.email
  const current = generation
  const address = mailbox.value
  sending.value = true; error.value = ''; success.value = ''
  try {
    await authService.sendCode(form.email.trim())
    if (!alive || current !== generation || registered.value) return
    cooldowns.set(address, Date.now() + 60_000)
    updateCountdown()
    if (mailbox.value === address) success.value = '验证码已发送，请查收邮件'
  } catch (reason) {
    if (alive && current === generation && mailbox.value === address) {
      error.value = reason instanceof Error ? reason.message : '验证码发送失败'
    }
  } finally { if (alive && current === generation) sending.value = false }
}
async function submit() {
  if (busy.value || sending.value || registered.value) return
  if (!validate()) {
    await nextTick()
    formElement.value?.querySelector<HTMLElement>('[aria-invalid="true"]:not(:disabled)')?.focus()
    return
  }
  const current = generation
  const submittedMode = mode.value
  busy.value = true; error.value = ''; success.value = ''
  try {
    if (submittedMode === 'login') {
      const user = await authService.login({ username: form.username.trim(), password: form.password })
      if (!alive || current !== generation) return
      auth.setLogin(user)
      notify.success(`欢迎回来，${user.username}`)
      await router.push(requestedTarget.value || '/dashboard')
    } else if (submittedMode === 'register') {
      await authService.register({
        username: form.username, password: form.password, email: form.email.trim(), code: form.code,
        realName: form.realName,
        ...(registerType.value === 'guest' ? { studentId: form.studentId, college: form.college, className: form.className } : {}),
        inviteCode: registerType.value === 'invite' ? form.inviteCode : undefined,
        merchantNo: registerType.value === 'guest' ? form.merchantNo : undefined,
        privacyConsentVersion: privacyVersion.value!,
      })
      if (!alive || current !== generation) return
      registered.value = true
      loginTimer = setTimeout(() => { void router.push(authRoute('/login')) }, 4200)
    } else if (submittedMode === 'forgot') {
      await authService.forgotPassword({ email: form.email.trim() })
      if (!alive || current !== generation) return
      success.value = '如果账号存在，重置验证码已发送。请查收邮件后设置新密码。'
    } else {
      await authService.resetPassword({ email: form.email.trim(), code: form.code, newPassword: form.password })
      if (!alive || current !== generation) return
      notify.success('密码已重置，请重新登录'); await router.push(authRoute('/login'))
    }
  } catch (reason) {
    if (!alive || current !== generation) return
    error.value = reason instanceof Error ? reason.message : '请求失败，请稍后重试'
    if (submittedMode === 'login' && /账号|密码/.test(error.value)) {
      errors.password = '账号或密码错误，请检查后重试'
      form.password = ''
      showPassword.value = false
    }
  } finally {
    if (alive && current === generation) {
      busy.value = false
      if (submittedMode === 'login' && errors.password) void nextTick(() => focusField('password'))
    }
  }
}
onMounted(() => {
  window.addEventListener('resize', keepFieldVisible)
  window.visualViewport?.addEventListener('resize', keepFieldVisible)
  document.addEventListener('visibilitychange', updateCountdown)
})
onBeforeUnmount(() => {
  if (!validEmail()) return
  const next = router.currentRoute.value
  if ((initialPath === '/forgot-password' && next.path === '/reset-password') ||
      (initialPath === '/reset-password' && next.path === '/forgot-password')) {
    recoveryMailbox.set(next, form.email.trim())
  }
})
onUnmounted(() => {
  alive = false
  generation++
  clearTimeout(countdownTimer)
  clearTimeout(loginTimer)
  window.clearTimeout(viewportTimer)
  window.removeEventListener('resize', keepFieldVisible)
  window.visualViewport?.removeEventListener('resize', keepFieldVisible)
  document.removeEventListener('visibilitychange', updateCountdown)
})
</script>

<template>
  <div v-if="registered" class="registration-welcome auth-panorama" data-auth-mode="welcome" :style="sky.style">
    <PaintedScene class="auth-sky" :name="backdropMode==='light'?'sunrise-light':'ring-horizon-midnight'"/>
    <AuthCharacters mood="welcome" label="注册成功" title="欢迎加入 CSA" description="你的账号已创建，即将前往登录页。">
      <RouterLink :to="authRoute('/login')" class="button welcome-login">前往登录 <span aria-hidden="true">→</span></RouterLink>
    </AuthCharacters>
  </div>
  <div v-else class="auth-layout auth-panorama" :data-auth-mode="mode" :style="sky.style">
    <PaintedScene class="auth-sky" :name="backdropMode==='light'?'sunrise-light':'ring-horizon-midnight'"/>
    <aside class="auth-intro">
      <RouterLink class="auth-back" to="/" aria-label="返回首页">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m6-6-6 6 6 6" /></svg><span>返回首页</span>
      </RouterLink>
      <AuthCharacters v-bind="scene" :class="{ 'auth-scene-login': mode === 'login' }" :mood="sceneMood" :reading-progress="readingProgress" />
    </aside>
    <section class="auth-card" aria-labelledby="auth-title" data-pointer-effects-ignore>
      <div class="auth-signature" aria-hidden="true">
        <svg viewBox="0 0 42 32" fill="none" stroke="currentColor">
          <circle cx="21" cy="16" r="12" stroke-width="1.7" stroke-dasharray="56 6 10 4" transform="rotate(-15 21 16)" />
          <ellipse cx="21" cy="16" rx="21" ry="4.6" stroke-width="1.3" transform="rotate(-28 21 16)" />
          <path d="m32 2 1.2 3.8L37 7l-3.8 1.2L32 12l-1.2-3.8L27 7l3.8-1.2Z" fill="currentColor" stroke="none" />
        </svg>
        CSA <span>/</span> 计算机协会
      </div>
      <h1 id="auth-title">{{ titles[mode] }}</h1>
      <p class="muted">{{ mode === 'register' ? '带 * 的为必填项，其他资料可以稍后补充。' : mode === 'forgot' ? '输入绑定邮箱，获取重置验证码。' : mode === 'reset' ? '输入邮箱中的验证码和新密码。' : '使用协会账号进入成员工作台。' }}</p>
      <div v-if="error && !(mode === 'login' && errors.password)" ref="feedback" role="alert" class="error">{{ error }}</div>
      <p v-if="success && mode === 'forgot'" role="status" class="success">{{ success }}</p>
      <section v-if="mode === 'register'" class="account-assist" aria-labelledby="registration-list">
        <div class="assist-head"><h2 id="registration-list">注册清单</h2><span aria-live="polite">{{ stepsComplete }} / 3 项已填写</span></div>
        <div class="step-links">
          <button v-for="step in registrationSteps" :key="step.label" type="button" class="secondary" :class="{ complete: step.done }" :disabled="busy || (step.field === 'privacyConsent' && !privacyVersion)" :aria-label="step.label + (step.done ? '，已填写' : '，待填写')" @click="focusField(step.field)">
            <span aria-hidden="true">{{ step.done ? '✓' : '○' }}</span> {{ step.label }}
          </button>
        </div>
      </section>
      <form ref="formElement" class="stack" novalidate :aria-busy="busy" @submit.prevent="submit" @input="clearFieldError" @focusin="fieldFocus" @focusout="fieldFocus" @keydown.enter="advanceField">
        <fieldset :disabled="busy" class="auth-fields">
          <label v-if="mode === 'login' || mode === 'register'" class="field">{{ mode === 'register' ? '用户名 *' : '用户名' }}
            <span class="input-row">
              <svg v-if="mode === 'login'" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7.6" r="4"/><path d="M4.5 20.5a7.5 6.2 0 0 1 15 0"/></svg>
              <input v-model="form.username" name="username" enterkeyhint="next" autocorrect="off" autocomplete="username" autocapitalize="none" spellcheck="false" :placeholder="mode === 'register' ? '4–20 位字母、数字或下划线' : '请输入用户名'" :maxlength="mode === 'register' ? 20 : 100" :aria-invalid="!!errors.username" aria-required="true" :aria-describedby="errors.username ? 'username-error' : undefined" />
            </span>
            <small v-if="errors.username" id="username-error" class="error">{{ errors.username }}</small>
          </label>
          <label v-if="mode !== 'login'" class="field">绑定邮箱 *
            <span class="input-row">
              <svg v-if="mode === 'forgot'" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 7 9 6 9-6"/></svg>
              <input v-model="form.email" name="email" type="email" :enterkeyhint="mode === 'forgot' ? 'send' : 'next'" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="email" placeholder="请输入邮箱地址" :aria-invalid="!!errors.email" aria-required="true" :aria-describedby="errors.email ? 'email-error' : undefined" />
            </span>
            <small v-if="errors.email" id="email-error" class="error">{{ errors.email }}</small>
          </label>
          <div v-if="mode === 'register' || mode === 'reset'" class="field" :class="{ wide: mode === 'register' }">
            <label for="auth-code">{{ mode === 'reset' ? '重置验证码 *' : '邮箱验证码 *' }}</label>
            <div class="code-row">
              <input id="auth-code" v-model="form.code" name="code" enterkeyhint="next" placeholder="6 位数字" inputmode="numeric" autocomplete="one-time-code" maxlength="6" :aria-invalid="!!errors.code" aria-required="true" :aria-describedby="errors.code ? 'code-error' : undefined" />
              <button v-if="mode === 'register'" type="button" class="secondary" :disabled="sending || countdown > 0" @click="sendCode">{{ sending ? '发送中…' : countdown > 0 ? `${countdown}s 后重发` : '发送验证码' }}</button>
            </div>
            <small v-if="success && mode === 'register'" role="status" class="success">{{ success }}</small>
            <small v-if="errors.code" id="code-error" class="error">{{ errors.code }}</small>
          </div>
          <div v-if="mode !== 'forgot'" class="field">
            <label for="auth-password">{{ mode === 'reset' ? '新密码 *' : '密码' + (mode === 'register' ? ' *' : '') }}</label>
            <div class="password-row input-row">
              <svg v-if="mode === 'login'" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3M12 14v3"/></svg>
              <input id="auth-password" v-model="form.password" name="password" :enterkeyhint="mode === 'login' ? 'go' : 'next'" autocapitalize="none" autocorrect="off" spellcheck="false" :placeholder="mode === 'login' ? '请输入密码' : '设置新密码'" :type="showPassword ? 'text' : 'password'" :autocomplete="mode === 'login' ? 'current-password' : 'new-password'" :aria-invalid="!!errors.password" aria-required="true" :aria-describedby="[mode !== 'login' && 'password-help', errors.password && 'password-error'].filter(Boolean).join(' ') || undefined" />
              <button
                type="button"
                class="password-toggle"
                :class="{ 'is-open': showPassword }"
                aria-controls="auth-password"
                :aria-label="showPassword ? '隐藏密码' : '显示密码'"
                :title="showPassword ? '隐藏密码' : '显示密码'"
                @mousedown.prevent
                @click="showPassword = !showPassword"
              >
                <span class="password-eye" aria-hidden="true"></span>
              </button>
            </div>
            <small v-if="mode === 'register'" id="password-help" class="muted">6–20 位，需同时包含字母和数字。</small>
            <small v-if="errors.password" id="password-error" role="alert" class="error">{{ errors.password }}</small>
          </div>
          <div v-if="mode === 'register' || mode === 'reset'" class="field">
            <label for="auth-confirm">确认密码 *</label>
            <div class="password-row">
              <input id="auth-confirm" v-model="form.confirmPassword" name="confirmPassword" enterkeyhint="done" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="再次输入密码" :type="showConfirm ? 'text' : 'password'" autocomplete="new-password" :aria-invalid="!!errors.confirmPassword" aria-required="true" :aria-describedby="errors.confirmPassword ? 'confirm-error' : undefined" />
              <button
                type="button"
                class="password-toggle"
                :class="{ 'is-open': showConfirm }"
                aria-controls="auth-confirm"
                :aria-label="showConfirm ? '隐藏确认密码' : '显示确认密码'"
                :title="showConfirm ? '隐藏确认密码' : '显示确认密码'"
                @mousedown.prevent
                @click="showConfirm = !showConfirm"
              >
                <span class="password-eye" aria-hidden="true"></span>
              </button>
            </div>
            <small v-if="errors.confirmPassword" id="confirm-error" class="error">{{ errors.confirmPassword }}</small>
          </div>
          <template v-if="mode === 'register'">
            <label class="field">注册方式<select v-model="registerType" name="registerType"><option value="invite">邀请码注册</option><option value="guest">普通注册</option></select></label>
            <label v-if="registerType === 'invite'" class="field">邀请码（选填）
              <input v-model="form.inviteCode" name="inviteCode" placeholder="输入协会邀请码" />
              <small class="muted">有效邀请码可开通会员身份。</small>
            </label>
            <label v-else class="field">支付单号（选填）
              <input v-model="form.merchantNo" name="merchantNo" />
              <small class="muted">普通注册会创建游客账号。</small>
            </label>
            <details class="optional-info wide">
              <summary>补充个人资料（选填）</summary>
              <div class="form-grid">
                <label class="field">真实姓名<input v-model="form.realName" name="realName" autocomplete="name" /></label>
                <template v-if="registerType === 'guest'">
                  <label class="field">学院<input v-model="form.college" name="college" /></label>
                  <label class="field">班级<input v-model="form.className" name="className" /></label>
                  <label class="field">学号<input v-model="form.studentId" name="studentId" /></label>
                </template>
              </div>
            </details>
            <div class="privacy-consent"><label class="checkbox-row"><input v-model="form.privacyConsent" name="privacyConsent" type="checkbox" aria-required="true" :aria-invalid="!!errors.privacy" :aria-describedby="errors.privacy ? 'privacy-error' : undefined" :disabled="privacyLoading || !privacyVersion" />我已阅读并同意 <RouterLink to="/privacy" target="_blank" rel="noopener">隐私政策</RouterLink></label><small class="muted">当前版本：{{ privacyLoading ? '加载中…' : privacyVersion || '暂未加载' }}</small><p v-if="privacyError" class="error" role="alert">{{ privacyError }} <button type="button" class="secondary" @click="loadPrivacy">重试加载</button></p><small v-if="errors.privacy" id="privacy-error" class="error">{{ errors.privacy }}</small></div>
          </template>
          <p v-if="mode === 'login' && requestedTarget" class="return-destination">
            登录后返回 <strong>{{ requestedTargetTitle }}</strong>
          </p>
          <div v-if="mode === 'reset'" id="password-help" class="account-assist password-check wide" aria-live="polite">
            <h2>新密码核对</h2>
            <ul>
              <li :class="{ complete: resetPassword.test(form.password) }"><span aria-hidden="true">{{ resetPassword.test(form.password) ? '✓' : '○' }}</span> {{ resetPassword.test(form.password) ? '长度和字符符合要求' : '需要 8–64 位字母和数字' }}</li>
              <li :class="{ complete: matchesPassword }"><span aria-hidden="true">{{ matchesPassword ? '✓' : '○' }}</span> {{ matchesPassword ? '两次输入一致' : form.confirmPassword ? '两次输入不同，请再核对' : '等待再次确认新密码' }}</li>
            </ul>
          </div>
          <button class="auth-submit" type="submit" :disabled="busy || sending || (mode === 'register' && (privacyLoading || !privacyVersion))">
            {{ busy ? '处理中…' : submits[mode] }}
            <span v-if="busy" class="auth-spinner" aria-hidden="true"></span>
            <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>
          </button>
        </fieldset>
      </form>
      <details v-if="mode === 'forgot'" class="mail-help">
        <summary>没有收到重置邮件？</summary>
        <ol><li>核对上方地址是否为账号绑定的邮箱。</li><li>检查垃圾邮件和订阅邮件文件夹，查找密码重置验证码。</li><li>若已重新申请，请使用最近一封重置邮件里的六位数字。</li></ol>
        <button type="button" class="secondary" @click="focusField('email')">回到邮箱输入框</button>
      </details>
      <nav class="auth-links" aria-label="账号帮助"><template v-if="mode === 'login'"><RouterLink :to="authRoute('/register')">注册新账号</RouterLink><RouterLink :to="authRoute('/forgot-password')">忘记密码？</RouterLink></template><template v-else><RouterLink :to="authRoute('/login')">返回登录</RouterLink><RouterLink v-if="mode === 'forgot'" :to="authRoute('/reset-password')">已收到验证码，重置密码</RouterLink><RouterLink v-if="mode === 'reset'" :to="authRoute('/forgot-password')">重新发送验证码</RouterLink></template></nav>
    </section>
  </div>
</template>

<style scoped>
:global(.public-shell main:has(> .auth-panorama)) {
  display: flex;
  flex-direction: column;
}
.auth-panorama {
  --form-paper: rgb(250 253 251 / .92);
  --form-ink: #14373c;
  --form-quiet: #4b666c;
  --form-border: #c4d3d6;
  --form-field: #ffffffc9;
  --form-accent: #16585b;
  --form-gold: #895427;
  --form-soft: #dcece9;
  --frame: #ffffffe0;
  --sky-image: linear-gradient(transparent,transparent);
  --sky-base: #b7d7dc;
  --sky-veil: linear-gradient(180deg, #edf6f58c, #f8f5e710 42%, transparent 76%, #dbe9e86b);
  flex: 1;
  position: relative;
  isolation: isolate;
  display: grid;
  align-items: center;
  padding: clamp(1.4rem, 4.4svh, 4rem) max(var(--atlas-gutter), (100% - 80rem) / 2);
  color: var(--form-ink);
  background: var(--sky-base);
}
:root[data-theme='dark'] .auth-panorama {
  --form-paper: rgb(14 29 46 / .92);
  --form-ink: #f3f3ea;
  --form-quiet: #b5c9d1;
  --form-border: #395162;
  --form-field: #0b1929c9;
  --form-accent: #9de4d7;
  --form-gold: #f2ca8d;
  --form-soft: #203c48;
  --frame: #97bbc64d;
  --sky-image: linear-gradient(transparent,transparent);
  --sky-base: #0a1422;
  --sky-veil: linear-gradient(180deg, #091421d4, #0d172b4d 52%, transparent 68%, #050f1bab);
}
.auth-panorama > .auth-sky {position:absolute;inset:0;z-index:-2;}
.auth-panorama::before {
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    var(--sky-veil),
    radial-gradient(ellipse at 17% 45%, rgb(255 181 102 / calc(var(--warmth) * .29)), transparent 59%),
    var(--sky-image) center center / cover no-repeat;
  content: '';
}
.auth-layout {
  grid-template-columns: minmax(0, 1.25fr) minmax(23rem, 1fr);
  gap: clamp(1rem, 4vw, 5rem);
}
.auth-intro {
  position: sticky;
  top: calc(var(--site-header-height) + 1rem);
  align-self: start;
  display: grid;
  align-content: center;
  min-height: min(46rem, calc(100svh - var(--site-header-height) - 5.5rem));
  isolation: isolate;
}
.auth-layout:not([data-auth-mode='register']):not([data-auth-mode='reset']) .auth-intro {
  align-self: stretch;
  position: relative;
  top: auto;
  min-height: 0;
}
.auth-back, .auth-submit, .input-row { display: flex; align-items: center; gap: .5rem; }
.auth-back {
  position: absolute;
  z-index: 2;
  inset: -.75rem auto auto 0;
  min-height: 44px;
  font-size: .87rem;
  font-weight: 550;
  color: currentColor;
}
.auth-back svg, .auth-submit svg, .input-row svg {
  width: 1.23rem;
  height: 1.23rem;
  fill: none;
  flex: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.7;
}
.auth-card {
  --accent: var(--form-accent);
  --text: var(--form-ink);
  --surface: var(--form-field);
  --border: var(--form-border);
  --muted: var(--form-quiet);
  --soft: var(--form-soft);
  min-width: 0;
  width: min(100%, 30rem);
  justify-self: center;
  padding: clamp(1.6rem, 3.4vw, 3.3rem);
  border: 1px solid var(--frame);
  border-radius: 1.5rem;
  background: var(--form-paper);
  box-shadow: 0 25px 75px -28px #102d4363, 0 4px 10px -4px #153f5321;
  backdrop-filter: blur(18px);
}
.auth-signature {
  display: flex;
  align-items: center;
  gap: .65rem;
  margin-bottom: 1.55rem;
  color: var(--form-gold);
  font-size: .76rem;
  font-weight: 650;
  line-height: 1.4;
  letter-spacing: .12em;
}
.auth-signature span { opacity: .55; font-weight: 400; }
.auth-signature svg { width: 2rem; height: 1.6rem; }
.auth-card h1 { font-size: clamp(1.8rem, 2.42vw, 2.4rem); letter-spacing: -.035em; }
.auth-card > p { margin: .55rem 0 1.8rem; line-height: 1.6; font-size: .91rem; }
.auth-fields {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.25rem;
}
.auth-fields .field { min-width: 0; gap: .46rem; }
.auth-fields label { font-size: .88rem; font-weight: 600; }
.auth-fields small { font-size: .79rem; line-height: 1.5; font-weight: 400; }
.auth-fields :is(input:not([type='checkbox']), select) {
  min-height: 48px;
  margin: 0;
  color: var(--text);
  border-radius: .7rem;
  background: var(--form-field);
  font-size: .94rem;
  font-weight: 400;
  scroll-margin-block: calc(var(--site-header-height) + 3rem);
  transition: border-color .2s, box-shadow .2s, background-color .2s;
}
.auth-fields input::placeholder { color: color-mix(in srgb, var(--muted) 86%, transparent); font-size: .88rem; }
.auth-fields :is(input:not([type='checkbox']),select):hover { border-color: var(--muted); }
.auth-fields :is(input:not([type='checkbox']),select):focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 15%, transparent);
  outline: none;
}
.auth-fields :is(input, select):focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.auth-fields input:not([type='checkbox'])[aria-invalid=true] { border-color: var(--danger); }
.input-row { position: relative; }
.input-row svg {
  position: absolute;
  inset-inline-start: 1rem;
  pointer-events: none;
  color: var(--muted);
}
.input-row:focus-within svg { color: var(--accent); }
.auth-fields .input-row svg + input { padding-inline-start: 2.9rem; }
.code-row { display: flex; gap: .6rem; margin: 0; align-items: stretch; }
.code-row input { width: 0; min-width: 0; flex: 1; }
.code-row button { flex: none; color: var(--accent); }
.password-row { position: relative; }
.auth-fields .password-row > input { width: 100%; padding-inline-end: 3.25rem; }
.password-row > input::-ms-reveal { display: none; }
.password-toggle {
  position: absolute;
  inset-block: 1px;
  inset-inline-end: 1px;
  width: 2.75rem;
  display: grid;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--muted);
}
.password-toggle:hover { background: var(--soft); color: var(--text); filter: none; }
.password-toggle:focus-visible { outline: 2px solid var(--accent); outline-offset: -3px; }
.password-eye { position: relative; width: 20px; height: 20px; }
.password-eye::before, .password-eye::after { position: absolute; content: ''; }
.password-eye::before {
  inset: 5px 2px auto;
  height: 7px;
  border-bottom: 1.6px solid currentColor;
  border-radius: 0 0 60% 60%;
}
.password-eye::after {
  top: 12px;
  left: 9px;
  width: 1.5px;
  height: 3.5px;
  border-radius: 1px;
  background: currentColor;
  box-shadow: -4.5px -1.25px currentColor, 4.5px -1.25px currentColor;
}
.password-toggle.is-open .password-eye::before {
  box-sizing: border-box;
  inset: 50% auto auto 50%;
  width: 13px;
  height: 13px;
  border: 1.55px solid currentColor;
  border-radius: 72% 8% 72% 8%;
  translate: -50% -50%;
  rotate: 45deg;
}
.password-toggle.is-open .password-eye::after {
  inset: 50% auto auto 50%;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  box-shadow: none;
  translate: -50% -50%;
}
.privacy-consent { background: color-mix(in srgb, var(--soft) 62%, transparent); padding: 1rem; border-radius: .8rem; display: grid; gap: .5rem; }
.checkbox-row { display: flex; align-items: center; gap: .45rem; flex-wrap: wrap; font-size: .9rem; }
.checkbox-row input { width: 1rem; height: 1rem; flex-shrink: 0; margin: 0; }
.auth-submit {
  min-height: 3.05rem;
  margin-top: .3rem;
  border-radius: .7rem;
  background: var(--form-accent);
  color: var(--form-button-text, #fff);
  font-size: 1rem;
  letter-spacing: .03em;
  box-shadow: 0 4px 12px -4px color-mix(in srgb, var(--accent) 34%, transparent);
}
:root[data-theme='dark'] .auth-submit { --form-button-text: #102732; }
.auth-submit svg, .auth-back svg { transition: transform .25s; }
.auth-submit:not(:disabled):hover svg { transform: translateX(4px); }
.auth-back:hover svg { transform: translateX(-3px); }
.auth-submit:not(:disabled):active { transform: translateY(1px); }
.auth-spinner {
  width: 1rem;
  aspect-ratio: 1;
  border-radius: 50%;
  border: 2px solid currentColor;
  border-inline-start-color: transparent;
  animation: auth-request 1s linear infinite;
}
@keyframes auth-request { to { rotate: 1turn; } }
.auth-links { display: flex; flex-wrap: wrap; gap: .2rem 1rem; justify-content: space-between; margin: 1rem 0 -.6rem; font-size: .9rem; }
.auth-links a { display: inline-flex; align-items: center; min-height: 44px; font-weight: 550; }
.auth-links a:last-child { color: var(--muted); }
.field .error { padding: 0; }
.auth-card > .error, .auth-card > .success {
  scroll-margin-block: calc(var(--site-header-height) + 1rem);
  margin-block: .8rem;
  padding: .7rem .9rem;
  border-radius: .75rem;
  background: color-mix(in srgb, currentColor 7%, transparent);
  border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
  overflow-wrap: anywhere;
}
.account-assist { padding: .95rem 1rem; margin-bottom: 1.1rem; background: color-mix(in srgb, var(--soft) 76%, transparent); border-radius: .8rem; }
.account-assist h2 { margin: 0; font-size: .92rem; }
.assist-head { display: flex; align-items: baseline; gap: .45rem 1rem; flex-wrap: wrap; justify-content: space-between; }
.assist-head > span, .return-destination, .mail-help li, .password-check li { color: var(--muted); font-size: .83rem; }
.step-links { display: flex; flex-wrap: wrap; gap: .45rem; margin-top: .7rem; }
.step-links button { flex-grow: 1; padding: .4rem .65rem; font-size: .83rem; min-height: 2.75rem; border-color: transparent; }
.step-links button.complete { border-color: color-mix(in srgb, var(--accent) 42%, transparent); }
.account-assist .complete { color: var(--accent); }
.password-check { margin: 0; }
.password-check ul { padding: 0; list-style: none; margin: .5rem 0 0; display: grid; gap: .35rem; }
.password-check li span { margin-right: .25rem; }
.return-destination strong { color: var(--text); }
.mail-help { margin-top: 1.4rem; padding: .25rem .9rem; }
.mail-help summary { padding: .6rem 0; color: var(--accent); font-size: .86rem; }
.mail-help[open] summary { margin-bottom: .25rem; }
.mail-help ol { padding-left: 1.35rem; margin: 0 0 .75rem; line-height: 1.75; }
.mail-help button { margin-bottom: .7rem; }
.auth-layout:is([data-auth-mode='register'],[data-auth-mode='reset']) .auth-card {
  padding-block: clamp(1.5rem, 2.75vw, 2.6rem);
}
.auth-layout:is([data-auth-mode='register'],[data-auth-mode='reset']) .auth-fields { gap: 1rem; }
.auth-layout:is([data-auth-mode='register'],[data-auth-mode='reset']) .auth-signature { margin-bottom: 1rem; }
.auth-fields > :is(.wide, .privacy-consent, button) { grid-column: 1 / -1; }
[data-auth-mode='register'] .privacy-consent { overflow-wrap: anywhere; }
.optional-info { margin: 0; padding: 0; border: 0; }
.optional-info summary { width: fit-content; padding-block: .5rem; font-size: .88rem; color: var(--accent); }
.optional-info .form-grid { grid-template-columns: repeat(auto-fit,minmax(min(12rem,100%),1fr)); }
.welcome-login { margin-top: 1.6rem; min-height: 44px; padding-inline: 1.45rem; border-radius: 999px; text-shadow: none; }
.welcome-login span { margin-inline-start: .5rem; }
.checkbox-row, .optional-info summary, .mail-help summary { min-height: 44px; }
.auth-fields input, .auth-fields select, .auth-card button, .auth-card summary { touch-action: manipulation; }
.auth-card summary { cursor: pointer; }
.auth-card .success { color: var(--form-accent); }
.auth-submit, .code-row button { font-variant-numeric: tabular-nums; }
.code-row button { min-width: 7.3em; }
.auth-card form[aria-busy='true'] .auth-submit { opacity: 1; cursor: progress; }
.code-row button:disabled { opacity: .85; border-color: transparent; background: var(--soft); }
@media (prefers-reduced-motion: no-preference) {
  .auth-card, .registration-welcome .auth-scene { animation: auth-enter .36s cubic-bezier(.2,.75,.24,1) backwards; }
  .auth-intro :deep(.auth-copy) { animation: auth-enter .32s cubic-bezier(.2,.75,.24,1) backwards; }
  .auth-card :is(.error, .success), .auth-card details[open] > :not(summary) { animation: auth-feedback .23s ease-out; }
  .auth-card .complete span { display: inline-block; animation: auth-tick .28s cubic-bezier(.2,.8,.21,1.32); }
  .password-eye { transition: scale .19s ease-out; }
  .password-eye::before { transition: rotate .19s ease-out; }
  .auth-card .password-toggle:active .password-eye { scale: .91; }
  .step-links button { transition: background .2s, color .2s, border-color .2s; }
  .auth-fields :where(.code-row button, .auth-submit) { transition: background .18s, opacity .18s, transform .18s; }
}
@keyframes auth-enter {
  from { opacity: .35; transform: translateY(10px); }
  to { opacity: 1; transform: none; }
}
@keyframes auth-feedback {
  from { opacity: .2; translate: 0 -4px; }
  to { opacity: 1; translate: 0 0; }
}
@keyframes auth-tick { from { scale: .5; } to { scale: 1; } }
@media (min-width: 1024px) {
  [data-auth-mode='register'] .auth-card > p { margin-bottom: 1rem; }
  [data-auth-mode='register'] .privacy-consent { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; padding: .85rem; }
  .auth-layout:is([data-auth-mode='register'],[data-auth-mode='reset']) { grid-template-columns: minmax(0, 1fr) minmax(32rem, 1.12fr); }
  .auth-layout:is([data-auth-mode='register'],[data-auth-mode='reset']) .auth-card { width: min(100%, 39rem); padding-inline: clamp(1.6rem, 3.2vw, 3rem); }
  .auth-layout:is([data-auth-mode='register'],[data-auth-mode='reset']) .auth-fields { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  [data-auth-mode='register'] .auth-fields :is(input:not([type='checkbox']), select) { min-height: 44px; }
}
@media (min-width: 761px) and (max-height: 780px) {
  .auth-panorama { padding-block: 1.45rem; }
  .auth-layout .auth-card { padding-block: 1.8rem; }
  .auth-layout .auth-signature { margin-bottom: 1rem; }
  .auth-card > p { margin-bottom: 1.2rem; }
}
@media (max-width: 940px) {
  .auth-panorama { padding-inline: 3vw; }
  .auth-layout { grid-template-columns: minmax(0, 1fr) minmax(21rem, 1.08fr); }
}
@media (max-width: 760px) {
  .auth-layout {
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
    gap: .75rem;
    padding: 0 clamp(.8rem, 4.5vw, 2rem) 2rem;
  }
  .auth-panorama::before {
    position: absolute;
    height: min(100%, 26rem);
    background-position: 36% 50%;
    mask-image: linear-gradient(#000 68%, transparent);
  }
  .auth-intro { position: relative; top: auto; min-height: 0; width: 100%; max-width: 32rem; justify-self: center; }
  .auth-back { inset: .45rem auto auto -.4rem; min-width: 44px; justify-content: center; }
  .auth-back span { display: none; }
  .auth-card { max-width: 32rem; padding: 1.6rem clamp(1.2rem, 6vw, 2rem); border-radius: 1.25rem; }
  .auth-card h1 { font-size: 1.72rem; }
  .auth-signature { display: none; }
  .auth-card > p { margin: .4rem 0 1.25rem; font-size: .88rem; }
  .auth-fields { gap: .95rem; }
  .auth-fields :is(input:not([type='checkbox']), select) { font-size: 1rem; }
  .code-row button { padding-inline: .55rem; min-width: 6.75em; }
  .password-toggle { min-height: 44px; }
  .auth-links { margin-top: .65rem; }
}
@media (max-width: 420px) {
  .account-assist { padding: .8rem; }
  .step-links { gap: .2rem; display: grid; grid-template-columns: repeat(3, 1fr); }
  .step-links button { padding: .25rem; flex-direction: column; gap: 0; font-size: .73rem; }
}
@media (max-width: 355px) {
  .auth-card { padding: 1.25rem 1rem; }
  .auth-links { font-size: .83rem; }
  .auth-fields { gap: .85rem; }
}
</style>
