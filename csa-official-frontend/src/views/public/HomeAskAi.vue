<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { aiService, type AgentRun } from '@/services/ai'
import { useVisible } from './home/use-visible'

const props = defineProps<{ signedIn: boolean; roleLevel: number }>()
const guideBox = ref<HTMLElement | null>(null)
const visible = useVisible(guideBox)

const suggestions = ['怎么找比赛和队友', '资源库里有什么', '怎么搭建个人主页']
const question = ref('')
const lastQuestion = ref('')
const answer = ref('')
const error = ref('')
const asking = ref(false)
const lastRun = ref<AgentRun | null>(null)
const canUseAgent = computed(() => props.signedIn && props.roleLevel >= 1)

const guides = [
  {
    pattern: /比赛|竞赛|活动|队友|组队|成员(?!主页)|报名/,
    message: '先确认比赛时间和报名要求，再到公开成员里按部门和分工寻找搭档。',
    links: [['/competitions', '浏览比赛'], ['/contributors', '寻找队友']],
  },
  {
    pattern: /资源|学习|资料|文档/,
    message: '资源库里有 Git、前端开发和算法训练等课程，可以按入门、进阶和实战选择。',
    links: [['/resources', '打开资源库']],
  },
  {
    pattern: /简历|项目|经历|作品|主页|博客/,
    message: '公开个人主页可以展示作品、手写页面或挂上博客。成员可在编辑器保存草稿，发布后所有人都能查看。',
    links: [['/members', '浏览成员主页'], ['/members/studio', '搭建我的主页']],
  },
  {
    pattern: /协会|加入|联系/,
    message: '先了解项目部和算法部的分工，再选择想参加的工坊或训练活动。',
    links: [['/about', '了解协会'], ['/competitions', '近期活动']],
  },
] as const
const guide = computed(() => guides.find(item => item.pattern.test(lastQuestion.value)) || {
  message: '可以问我怎么找队友、查资料或整理简历，也可以选择一个常用问题。',
  links: [['/about', '了解协会']] as const,
})

async function ask() {
  const value = question.value.trim()
  if (!value || asking.value) return
  lastQuestion.value = value
  question.value = ''
  answer.value = ''
  error.value = ''
  lastRun.value = null
  if (!canUseAgent.value) {
    answer.value = guide.value.message
    return
  }
  asking.value = true
  try {
    lastRun.value = await aiService.run(value)
    answer.value = lastRun.value.answer
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Agent 暂时无法连接'
    answer.value = guide.value.message
  } finally {
    asking.value = false
  }
}

function askSuggestion(value: string) {
  question.value = value
  void ask()
}
</script>

<template>
  <section ref="guideBox" class="home-ask" aria-labelledby="home-ask-title">
    <div class="ask-bot" :class="{ thinking: asking, sleeping: !visible }" aria-hidden="true">
      <span class="ask-bot-orbit"></span>
      <span class="ask-bot-head"><i></i><i></i></span>
      <span class="ask-bot-body"></span>
    </div>
    <div class="ask-copy">
      <span class="eyebrow">CSA AI GUIDE</span>
      <h2 id="home-ask-title">问问小 AI</h2>
      <p>{{ canUseAgent ? '从协会知识库查资料、找答案。' : '查比赛、找队友，帮你找到对应入口。' }}</p>
    </div>
    <form class="ask-form" @submit.prevent="ask">
      <label class="sr-only" for="home-ask-question">向 CSA 小 AI 提问</label>
      <input id="home-ask-question" v-model="question" maxlength="240" :disabled="asking" placeholder="怎么参加比赛？" />
      <button :disabled="asking || !question.trim()">{{ asking ? '检索中' : '提问' }}
        <svg v-if="!asking" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16 16 4M5 4h11v11"/></svg>
      </button>
    </form>
    <div class="ask-suggestions" aria-label="常用问题">
      <button v-for="item in suggestions" :key="item" type="button" class="secondary" :disabled="asking" @click="askSuggestion(item)">{{ item }}</button>
    </div>
    <article v-if="answer" class="ask-answer" aria-live="polite" :aria-busy="asking">
      <div class="ask-answer-heading"><strong>{{ lastQuestion }}</strong><span>{{ lastRun ? 'Agent 实验室' : '首页导览' }}</span></div>
      <p>{{ answer }}</p>
      <small v-if="error" class="error">{{ error }}，先展示入口建议。</small>
      <div class="ask-more">
        <template v-if="!lastRun">
          <RouterLink v-for="[path, label] in guide.links" :key="path" :to="path">{{ label }} <span aria-hidden="true">↗</span></RouterLink>
        </template>
        <RouterLink v-if="canUseAgent" to="/dashboard/ai">打开完整 Agent</RouterLink>
        <RouterLink v-else-if="!signedIn" to="/login">登录后继续提问</RouterLink>
      </div>
    </article>
  </section>
</template>

<style scoped>
.home-ask {
  position: relative;
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) minmax(min(26rem, 45%), 1.05fr);
  align-items: center;
  gap: 1rem clamp(1.15rem, 3vw, 3rem);
  overflow: hidden;
  padding: clamp(1.35rem, 3vw, 2.3rem);
  border: 1px solid color-mix(in srgb, var(--accent) 35%, var(--border));
  border-radius: 1.25rem;
  background:
    radial-gradient(circle at 11% 50%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 17rem),
    linear-gradient(120deg, color-mix(in srgb, var(--soft) 74%, var(--surface)), var(--surface) 58%, color-mix(in srgb, var(--accent) 7%, var(--surface)));
  box-shadow: var(--shadow);
}
.ask-copy { position: relative; z-index: 1; min-width: 0; }
.ask-copy h2 { font-family: var(--home-display-zh); font-size: clamp(1.55rem, 2.4vw, 2.35rem); letter-spacing: .025em; }
.ask-copy p { margin-top: .42rem; font-size: .9rem; }
.ask-form { position: relative; z-index: 1; display: flex; align-items: stretch; gap: .55rem; min-width: 0; }
.ask-form input:not([type=checkbox]):not([type=radio]) { min-width: 0; border-radius: 999px; padding-inline: 1.15rem; background: color-mix(in srgb, var(--surface) 84%, transparent); }
.ask-form button { flex: none; min-width: 4.3rem; border-radius: 999px; }
.ask-form svg { width: .95rem; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; stroke-linecap: round; }
.ask-form input::placeholder { color: var(--muted); opacity: .86; }
.ask-form button:disabled { background: var(--soft); border-color: var(--border); color: var(--muted); opacity: 1; }
.ask-suggestions { grid-column: 2 / -1; display: flex; flex-wrap: wrap; gap: .45rem; }
.ask-suggestions button { min-height: 34px; padding: .35rem .7rem; border-radius: 999px; font-size: .76rem; }
.ask-answer { grid-column: 2 / -1; display: grid; gap: .45rem; padding: .9rem 1rem; border: 1px solid var(--border); border-radius: .85rem; background: color-mix(in srgb, var(--surface) 82%, transparent); }
.ask-answer-heading { display: flex; justify-content: space-between; gap: 1rem; align-items: baseline; }
.ask-answer { overflow-wrap: anywhere; }
.ask-answer-heading strong { min-width: 0; }
.ask-answer-heading span { flex-shrink: 0; }
.ask-answer-heading span { color: var(--accent); font-size: .75rem; }
.ask-answer p { color: var(--text); font-size: .9rem; line-height: 1.75; }
.ask-more { display: flex; flex-wrap: wrap; gap: .45rem 1rem; font-size: .86rem; font-weight: 700; }
.ask-more a { padding-block: .35rem; }
.ask-bot { position: relative; z-index: 1; display: grid; place-items: center; width: clamp(4.7rem, 8vw, 6.5rem); aspect-ratio: 1; color: var(--accent); filter: drop-shadow(0 8px 18px color-mix(in srgb, var(--accent) 30%, transparent)); }
.ask-bot-orbit { position: absolute; inset: 9%; border: 1px solid color-mix(in srgb, var(--accent) 65%, transparent); border-radius: 50%; rotate: -22deg; animation: ask-orbit 8s linear infinite; }
.ask-bot-orbit::after { position: absolute; top: 5%; left: 13%; width: .48rem; height: .48rem; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 .2rem color-mix(in srgb, var(--accent) 18%, transparent); content: ''; }
.ask-bot-head { position: absolute; top: 25%; display: flex; justify-content: center; gap: .55rem; width: 48%; height: 31%; border: 2px solid currentColor; border-radius: 46% 46% 40% 40%; background: color-mix(in srgb, var(--surface) 88%, transparent); }
.ask-bot-head::before { position: absolute; top: -33%; left: 50%; width: 1px; height: 33%; background: currentColor; content: ''; }
.ask-bot-head::after { position: absolute; top: -45%; left: calc(50% - .18rem); width: .36rem; height: .36rem; border-radius: 50%; background: currentColor; box-shadow: 0 0 0 .18rem color-mix(in srgb, var(--accent) 18%, transparent); content: ''; }
.ask-bot-head i { width: .28rem; height: .28rem; margin-top: 35%; border-radius: 50%; background: currentColor; box-shadow: 0 0 0 .12rem color-mix(in srgb, var(--accent) 20%, transparent); }
.ask-bot-body { position: absolute; bottom: 20%; width: 40%; height: 29%; border: 2px solid currentColor; border-radius: 38% 38% 44% 44%; background: color-mix(in srgb, var(--surface) 88%, transparent); }
@keyframes ask-orbit { to { rotate: 338deg; } }
@keyframes ask-blink { 0%, 74%, 80%, 100% { transform: scaleY(1); } 76% { transform: scaleY(.1); } }
.ask-bot-head i { animation: ask-blink 6s ease-in-out infinite; }
.thinking .ask-bot-orbit { animation-duration: 1.4s; }
.sleeping .ask-bot-orbit, .sleeping .ask-bot-head i { animation-play-state: paused; }
@media (prefers-reduced-motion: no-preference) {
  .ask-answer { animation: answer-in .24s ease-out; }
  @keyframes answer-in { from { opacity: .45; transform: translateY(5px); } }
}
@media (min-width: 901px) {
  .ask-bot, .ask-copy { grid-row: 1 / span 2; }
  .ask-form { align-self: end; }
  .ask-suggestions { grid-column: 3; align-self: start; }
}
@media (min-width: 981px) {
  .compact-guide {
    grid-column: 1;
    grid-template-columns: auto minmax(0, 1fr);
    padding: clamp(1rem, 2.1vw, 2rem);
    gap: .8rem 1.25rem;
  }
  .compact-guide .ask-bot, .compact-guide .ask-copy { grid-row: 1; }
  .compact-guide .ask-bot { width: 4.8rem; }
  .compact-guide .ask-copy h2 { font-size: 1.55rem; }
  .compact-guide .ask-copy p { margin-top: .25rem; }
  .compact-guide :is(.ask-form, .ask-suggestions, .ask-answer) { grid-column: 1 / -1; }
}
@media (max-width: 900px) {
  .home-ask { grid-template-columns: auto minmax(0, 1fr); }
  .ask-form, .ask-suggestions, .ask-answer { grid-column: 2; }
}
@media (max-width: 620px) {
  .home-ask { grid-template-columns: auto minmax(0, 1fr); gap: .8rem; padding: 1.1rem; }
  .ask-bot { width: 4rem; }
  .ask-copy h2 { font-size: 1.45rem; }
  .ask-copy p { font-size: .82rem; }
  .ask-form { grid-column: 1 / -1; }
  .ask-suggestions, .ask-answer { grid-column: 1 / -1; }
  .ask-answer-heading { display: grid; gap: .2rem; }
}
@media (prefers-reduced-motion: reduce) {
  .ask-bot-orbit, .ask-bot-head i { animation: none; }
}
</style>
