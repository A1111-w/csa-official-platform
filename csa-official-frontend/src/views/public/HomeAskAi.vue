<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { aiService } from '@/services/ai'
import { useAuthStore } from '@/store/useAuthStore'
import StackCat from './stack/StackCat.vue'
import { publicGuide, suggestions, type Guide } from './stack/guides'
import { useStackLayout } from './stack/useStackLayout'

interface Turn extends Guide {
  id: number
  question: string
  state: 'guide' | 'loading' | 'member' | 'fallback'
}

const auth = useAuthStore()
const route = useRoute()
const canUseAgent = computed(() => (auth.user?.roleLevel ?? 0) >= 1)
const open = ref(false)
const pet = ref<HTMLElement>()
const launch = ref<HTMLButtonElement>()
const foldButton = ref<HTMLButtonElement>()
const closeButton = ref<HTMLButtonElement>()
const options = ref<HTMLElement>()
const input = ref<HTMLInputElement>()
const feed = ref<HTMLElement>()
const {
  position, panel, compact, mode, dragging, still, down, move, end, touchStart, touchEnd, activate, reset, nudge,
} = useStackLayout(pet, open)

const turns = ref<Turn[]>([])
const draft = ref('')
const asking = computed(() => turns.value.at(-1)?.state === 'loading')
const typing = ref(false)
const unread = ref(false)
const more = ref(false)
let sequence = 0
let savedScroll = 0
let typingTimer = 0
const foldLabel = computed(() => compact.value ? '展开小栈' : '收起小栈')

const panelStyle = computed(() => {
  const { width, height, left, bottom } = panel.value
  const long = turns.value.length > 1 || more.value || (turns.value[0]?.message.length ?? 0) > 130
  const narrow = width <= 350 && turns.value.length > 0
  const size = Math.min(height, long || narrow ? 542 : 460)
  return { width: width + 'px', height: size + 'px', left: left + 'px', top: bottom - size + 'px' }
})

function startTyping() {
  clearTimeout(typingTimer)
  typing.value = true
  typingTimer = window.setTimeout(() => { typing.value = false }, 680)
}

function revealLatest() {
  const log = feed.value
  if (!log || !open.value) {
    unread.value = !asking.value && turns.value.length > 0
    return
  }
  const latest = log.querySelector<HTMLElement>('.stack-turn:last-child')
  if (latest) log.scrollTop = Math.min(log.scrollHeight - log.clientHeight, latest.offsetTop - 10)
  unread.value = false
}

async function ask(value: string) {
  const question = value.trim()
  if (!question || asking.value) return
  if (question === draft.value.trim()) draft.value = ''
  more.value = false
  const id = ++sequence
  const { message, links } = publicGuide(question)
  turns.value = [...turns.value.slice(-11), {
    id, question, message, links, state: canUseAgent.value ? 'loading' : 'guide',
  }]
  void nextTick(revealLatest)
  if (!canUseAgent.value) return

  let answer: string | undefined
  try {
    answer = (await aiService.run(question)).answer?.trim()
  } catch {
    // Leave the public directions available if the knowledge base is offline.
  }
  const latest = turns.value.at(-1)
  if (latest?.id !== id) return
  if (answer) {
    latest.message = answer
    latest.links = []
    latest.state = 'member'
  } else {
    latest.state = 'fallback'
  }
  await nextTick(revealLatest)
}

function submit() {
  void ask(draft.value)
  input.value?.focus({ preventScroll: true })
}
function askSuggestion(question: string) {
  void ask(question)
  // The suggestion buttons disappear. Keep keyboard focus in the dialog.
  feed.value?.focus({ preventScroll: true })
}
async function toggleOptions(event: MouseEvent) {
  more.value = !more.value
  if (more.value && event.detail === 0) {
    await nextTick()
    options.value?.querySelector('button')?.focus({ preventScroll: true })
  }
}
async function showChat(event: MouseEvent) {
  if (open.value || !activate(event)) return
  open.value = true
  await nextTick()
  if (!open.value) return
  if (unread.value) revealLatest()
  else if (feed.value) feed.value.scrollTop = savedScroll
  // A tap should show the choices before the on-screen keyboard covers them.
  const focus = window.matchMedia('(pointer: coarse)').matches ? closeButton.value : input.value
  focus?.focus({ preventScroll: true })
}
async function closeChat(restoreFocus = true) {
  if (!open.value) return
  savedScroll = feed.value?.scrollTop ?? 0
  open.value = false
  await nextTick()
  if (restoreFocus) launch.value?.focus({ preventScroll: true })
}
async function toggleSize() {
  compact.value = !compact.value
  reset()
  await nextTick()
  foldButton.value?.focus({ preventScroll: true })
}
function followLink(event: MouseEvent) {
  if (event.target instanceof Element && event.target.closest('a') && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
    void closeChat(false)
  }
}
function escape(event: KeyboardEvent) {
  if (open.value && !event.isComposing && event.key === 'Escape') {
    event.preventDefault()
    void closeChat()
  }
}
function outside(event: PointerEvent | FocusEvent) {
  if (open.value && event.target instanceof Element && !event.target.closest('#stack-chat, [aria-controls="stack-chat"]')) {
    void closeChat(false)
  }
}
watch(() => route.fullPath, () => {
  void closeChat(false)
  more.value = false
})
// Keep the launcher attached for the workspace. Clear private content and
// invalidate outstanding replies whenever the account or its access changes.
watch([() => auth.user?.username, () => auth.user?.roleLevel], () => {
  void closeChat(false)
  turns.value = []
  draft.value = ''
  savedScroll = 0
  more.value = unread.value = false
}, { flush: 'sync' })
onMounted(() => {
  document.addEventListener('keydown', escape)
  document.addEventListener('pointerdown', outside)
  document.addEventListener('focusin', outside)
})
onBeforeUnmount(() => {
  turns.value = []
  clearTimeout(typingTimer)
  document.removeEventListener('keydown', escape)
  document.removeEventListener('pointerdown', outside)
  document.removeEventListener('focusin', outside)
})
</script>

<template>
  <Teleport to="body">
    <div class="stack-guide" :class="{ still, 'stack-inner': route.path !== '/' }" data-pointer-effects-ignore>
      <div v-show="!open" ref="pet" class="stack-pet"
        :class="[mode, { compact: compact || mode !== 'full', dragging, 'near-left': (position?.x ?? 0) < 185 }]"
        @touchstart.passive="touchStart" @touchcancel="touchEnd" @touchend.prevent="touchEnd"
        :style="position ? { left: position.x + 'px', top: position.y + 'px' } : { visibility: 'hidden' }">
        <button ref="launch" type="button" class="stack-tap" aria-controls="stack-chat" aria-haspopup="dialog"
          :aria-label="unread ? '问问小栈，有新回复' : '问问小栈'" :aria-expanded="open" aria-describedby="stack-controls"
          @pointerdown="down" @pointermove="move" @pointerup="end" @pointercancel="end" @lostpointercapture="end"
          @keydown="nudge" @click="showChat">
          <span class="stack-sprite"><StackCat :thinking="asking" /></span>
          <span class="stack-name">{{ unread ? '有新回复' : '问问小栈' }}</span>
          <span v-if="unread" class="unread" aria-hidden="true"></span>
        </button>
        <button ref="foldButton" type="button" class="stack-fold" :title="foldLabel" :aria-label="foldLabel" @click="toggleSize">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12" /><path v-if="compact" d="M10 4v12" /></svg>
        </button>
        <span id="stack-controls" class="sr-only">点开对话。可拖动位置，或按住 Alt 加方向键移动，Alt 加 Home 复位。</span>
        <span class="stack-tip" aria-hidden="true">{{ unread ? '我回好啦，来看看？' : '比赛、组队，问我呀！' }}</span>
      </div>

      <section v-show="open" id="stack-chat" class="stack-panel" role="dialog" aria-labelledby="stack-title"
        :class="{ small: panel.height < 428, tiny: panel.height < 306 }" :style="panelStyle" @click="followLink">
        <div class="stack-header">
          <span class="stack-avatar"><StackCat :thinking="asking" :typing="typing" /></span>
          <div class="stack-title"><h2 id="stack-title">小栈</h2><span>计算机协会助手</span></div>
          <button ref="closeButton" type="button" class="stack-icon" aria-label="关闭对话" title="关闭对话" @click="closeChat()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <div ref="feed" class="stack-log" tabindex="0" role="log" aria-label="对话记录" :aria-busy="asking"
          aria-live="polite" aria-relevant="additions text">
          <template v-if="!turns.length">
            <div class="stack-welcome">
              <h3>{{ canUseAgent ? '想查点什么？' : '嗨，来计协逛逛？' }}</h3>
              <p>{{ canUseAgent ? '可以直接问我协会的事，我去知识库里帮你找。' : '我可以带你找比赛、挑学习资料，或者认识几个一起写代码的同学。' }}</p>
            </div>
            <div class="stack-choices" role="group" aria-label="常用问题">
              <button v-for="item in suggestions" :key="item.topic" type="button" :title="item.question" @click="askSuggestion(item.question)">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="item.icon" /></svg>{{ item.topic }}
              </button>
            </div>
          </template>
          <article v-for="turn in turns" :key="turn.id" class="stack-turn">
            <p class="stack-question">{{ turn.question }}</p>
            <div class="stack-by"><i aria-hidden="true"></i>小栈<span v-if="turn.state === 'member'">知识库</span></div>
            <div v-if="turn.state === 'loading'" class="stack-result thinking">正在查阅协会资料…</div>
            <div v-else class="stack-result">
              <div v-if="turn.state === 'fallback'" class="stack-fallback">暂时没连上知识库，先看看这些入口。</div>
              <p>{{ turn.message }}</p>
              <div v-if="turn.links.length" class="stack-links">
                <RouterLink v-for="[path, label] in turn.links" :key="path" :to="path">{{ label }} <span aria-hidden="true">↗</span></RouterLink>
              </div>
              <button v-if="turn.state === 'fallback'" class="stack-retry" type="button" :disabled="asking" @click="askSuggestion(turn.question)">重新提问</button>
            </div>
          </article>
        </div>
        <div class="stack-bottom">
          <div v-if="turns.length" v-show="more" id="stack-options" ref="options" class="stack-choices more" role="group" aria-label="常用问题">
            <button v-for="item in suggestions" :key="item.topic" type="button" :disabled="asking" @click="askSuggestion(item.question)">{{ item.topic }}</button>
          </div>
          <div class="stack-links-bar">
            <button v-if="turns.length" type="button" :disabled="asking" aria-controls="stack-options" :aria-expanded="more" @click="toggleOptions">
              {{ more ? '收起问题' : '常用问题' }}<span aria-hidden="true">{{ more ? '−' : '＋' }}</span>
            </button>
            <RouterLink v-if="canUseAgent" to="/dashboard/ai">打开完整 Agent ↗</RouterLink>
            <span v-else-if="auth.user">公开导览</span>
            <RouterLink v-else to="/login">登录后可查知识库 ↗</RouterLink>
          </div>
          <form class="stack-form" @submit.prevent="submit">
            <label class="sr-only" for="home-ask-question">向小栈提问</label>
            <input id="home-ask-question" ref="input" v-model="draft" type="text" maxlength="240"
              autocomplete="off" placeholder="怎么参加比赛？" enterkeyhint="send" @input="startTyping" />
            <button type="submit" aria-label="发送问题" title="发送问题" :disabled="asking || !draft.trim()">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m21 3-7 18-3-8-8-3 18-7ZM11 13 21 3" /></svg>
            </button>
          </form>
        </div>
      </section>
    </div>
  </Teleport>
</template>

<style scoped src="./stack/guide.css"></style>
