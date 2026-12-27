<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { ref } from 'vue'
import { homeSkyPaused } from '@/lib/pointer-preferences'
import { useVisible } from './home/use-visible'

const destinations = [
  { id: 'competitions', to: '/competitions', label: '竞赛活动', wide: [9, 58], phone: [14, 20] },
  { id: 'resources', to: '/resources', label: '资源库', wide: [28, 26], phone: [30, 61] },
  { id: 'resume', to: '/members', label: '成员主页', wide: [47, 52], phone: [45, 15] },
  { id: 'agent', to: '/dashboard/ai', label: 'Agent 实验室', wide: [68, 23], phone: [65, 60] },
  { id: 'contributors', to: '/contributors', label: '公开成员与贡献榜', wide: [86, 56], phone: [81, 25] },
] as const
const routesByGoal = [
  { label: '全部', ids: [], hint: '点选星图上的入口，或按目标查找服务。' },
  { label: '学习', ids: ['resources', 'agent'], hint: '查找学习资料，或向 Agent 实验室提问。' },
  { label: '参赛', ids: ['competitions', 'contributors'], hint: '看看近期比赛，再按部门和分工找队友。' },
  { label: '主页', ids: ['resume'], hint: '看看成员的项目和博客，或搭建自己的个人主页。' },
]
const map = ref<HTMLElement | null>(null)
const visible = useVisible(map)
const goalIndex = ref(0)
const hot = ref(-1)
const layouts = ['wide', 'phone'] as const

function route(layout: typeof layouts[number], goal: number) {
  const point = (i: number) => destinations[i]![layout].join(' ')
  const phone = layout === 'phone'
  switch (goal) {
    case 1: return `M${point(1)} Q47 ${phone ? 40 : 2} ${point(3)}`
    case 2: return `M${point(0)} C${phone ? '30 0 60 0' : '15 -6 78 -6'} ${point(4)}`
    case 3: return `M${point(1)} L${point(2)} M${point(3)} L${point(2)}`
    default: return ''
  }
}

function selectNext(event: KeyboardEvent) {
  if (!(event.currentTarget instanceof HTMLElement)) return
  const count = routesByGoal.length
  const next = { ArrowLeft: goalIndex.value + count - 1, ArrowRight: goalIndex.value + 1, Home: 0, End: count - 1 }
  if (!Object.hasOwn(next, event.key)) return
  event.preventDefault()
  goalIndex.value = next[event.key as keyof typeof next] % count
  event.currentTarget.querySelectorAll('button')[goalIndex.value]?.focus()
}
</script>

<template>
  <section ref="map" class="star-map" :class="{ still: !visible || homeSkyPaused, paused: homeSkyPaused }" aria-labelledby="home-star-map-title">
    <div class="map-copy">
      <h2 id="home-star-map-title">协会功能星图</h2>
      <p aria-live="polite"><span :key="goalIndex">{{ routesByGoal[goalIndex]!.hint }}</span></p>
      <div class="goal-picker" role="group" aria-label="按目标探索" :style="{ '--selected': goalIndex }" @keydown="selectNext">
        <button type="button" v-for="(goal, i) in routesByGoal" :key="goal.label" :aria-pressed="i === goalIndex" @click="goalIndex = i">{{ goal.label }}</button>
      </div>
    </div>

    <div class="constellation" :class="{ filtered: goalIndex !== 0 }">
      <div class="atlas-orbits" aria-hidden="true"></div>
      <svg v-for="layout in layouts" :key="layout" class="traces" :class="layout" viewBox="0 0 100 100"
        preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <g v-for="(node, i) in destinations.slice(1)" :key="node.id">
          <path class="trace" :style="{ '--order': i }" :d="`M${destinations[i]![layout]} L${node[layout]}`" pathLength="1" />
          <path v-show="hot === i" class="lit-path" :d="`M${destinations[i]![layout]} L${node[layout]}`" pathLength="1" />
          <path v-show="hot === i + 1" class="lit-path" :d="`M${node[layout]} L${destinations[i]![layout]}`" pathLength="1" />
        </g>
        <path v-for="goal in routesByGoal.length - 1" v-show="goalIndex === goal" :key="goal" class="goal-path"
          :d="route(layout, goal)" pathLength="1" />
      </svg>
      <ul class="map-links" role="list">
        <li v-for="(destination, i) in destinations" :key="destination.id" class="map-node"
          :style="{ '--x': destination.wide[0] + '%', '--y': destination.wide[1] + '%',
            '--phone-x': destination.phone[0] + '%', '--phone-y': destination.phone[1] + '%', '--order': i }"
          :class="[`node-${destination.id}`, { suggested: routesByGoal[goalIndex]!.ids.includes(destination.id) }]">
          <RouterLink :to="destination.to" class="node-link"
            @focus="hot = i" @blur="hot = -1" @pointerenter="hot = i" @pointerleave="hot = -1">
            <span class="star" aria-hidden="true"></span>
            <span class="node-label">{{ destination.label }}</span>
          </RouterLink>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.star-map {
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: minmax(12.5rem, .44fr) minmax(0, 1fr);
  align-items: center;
  gap: clamp(.5rem, 3vw, 3rem);
  border-block-end: 1px solid #8496b02c;
  padding: clamp(.8rem, 1.5vw, 1.4rem) 0 clamp(.95rem, 1.8vw, 1.65rem);
  background: transparent;
  color: var(--text);
}
.map-copy h2 {
  font-family: var(--home-display-zh);
  font-size: clamp(1.75rem, 2.65vw, 2.85rem);
  font-weight: 700;
  letter-spacing: .018em;
  line-height: 1.25;
}
.map-copy p {
  margin-top: .7rem;
  color: var(--muted);
  font-size: .9rem;
}
.goal-picker {
  display: inline-grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  position: relative;
  isolation: isolate;
  max-width: 100%;
  margin-top: 1rem;
  background: color-mix(in srgb, var(--surface) 68%, transparent);
  border: 1px solid color-mix(in srgb, var(--muted) 38%, transparent);
  border-radius: 3rem;
  padding: .17rem;
}
.goal-picker::before {
  position: absolute;
  content: '';
  z-index: -1;
  left: .17rem;
  inset-block: .17rem;
  width: calc((100% - .34rem) / 4);
  border-radius: 3rem;
  background: var(--chart);
  transform: translateX(calc(var(--selected) * 100%));
  transition: transform .33s cubic-bezier(.18,.82,.23,1);
}
.goal-picker button {
  color: var(--text);
  background: transparent;
  padding: .5rem clamp(.62rem, 1.15vw, 1.2rem);
  font-size: .84rem;
  font-weight: 500;
  border: none;
  border-radius: 2rem;
  min-height: 38px;
  white-space: nowrap;
}
.goal-picker button[aria-pressed='false']:hover { color: var(--accent); }
.goal-picker button[aria-pressed='true'] { color: var(--surface); }
.goal-picker button:focus-visible { outline-offset: .24rem; }
.map-copy span { display: inline-block; animation: map-hint .27s ease-out; }
.star-map { --chart: #b1e6e0; }
:root[data-theme=light] .star-map { --chart: #214e51; }
.map-node.suggested .node-label { color: var(--chart); font-weight: 750; background: var(--surface); box-shadow: 0 0 0 1px currentColor; }
.constellation.filtered .map-node:not(.suggested) .star { filter: saturate(.3); opacity: .66; animation: none; }
.constellation {
  position: relative;
  isolation: isolate;
  min-height: clamp(14.5rem, 19vw, 18rem);
}
.atlas-orbits {
  position: absolute;
  z-index: -1;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  mask-image: radial-gradient(ellipse 62% 75% at center, black 45%, transparent);
  background:
    radial-gradient(circle at 27% 72%, #e4e6ff85 0 1px, transparent 1.5px),
    radial-gradient(circle at 76% 41%, #e4e6ff75 0 1.3px, transparent 2px),
    radial-gradient(circle at 48% 21%, #e4e6ffaa 0 .75px, transparent 1.5px),
    radial-gradient(circle at 15% 41%, #e4e6ff8a 0 .8px, transparent 1.5px),
    radial-gradient(circle at 86% 22%, #e4e6ff75 0 1px, transparent 1.5px),
    radial-gradient(circle at 60% 67%, #e4e6ffaa 0 .7px, transparent 1.4px),
    radial-gradient(ellipse at 53% 52%, #26395e10, transparent 68%);
}
.atlas-orbits::before, .atlas-orbits::after {
  position: absolute;
  content: '';
  border: 1px solid color-mix(in srgb, var(--chart) 32%, transparent);
  border-radius: 50%;
  rotate: -9deg;
}
.atlas-orbits::before { inset: 22% -8% 23% -9%; border-style: dashed; opacity: .62; }
.atlas-orbits::after { inset: 17% -12% 11% -17%; opacity: .48; }
.atlas-orbits::before { animation: orbit-drift 18s ease-in-out infinite alternate; }
.map-links { margin: 0; padding: 0; list-style: none; }
.map-node { position: absolute; inset: 0; pointer-events: none; }
.node-competitions { --starlight: #f3c19c; }
.node-resources { --starlight: #b9ece2; }
.node-resume { --starlight: #c2d6fa; }
.node-agent { --starlight: #ddc5f6; }
.node-contributors { --starlight: #f1d5b6; }
.traces {
  position: absolute;
  width: 100%;
  height: 100%;
  inset: 0;
  pointer-events: none;
  overflow: visible;
  fill: none;
  stroke-linecap: round;
}
.traces.phone { display: none; }
.trace {
  stroke: color-mix(in srgb, var(--text) 36%, transparent);
  stroke-width: .24;
  animation: map-trace .62s calc(var(--order) * .11s) ease-out both;
  transition: opacity .26s;
}
.filtered .trace { opacity: .43; }
.lit-path, .goal-path {
  stroke: var(--chart);
  stroke-width: .36;
  animation: map-trace .38s cubic-bezier(.22,.61,.32,1) both;
}
.lit-path { opacity: .78; }
.goal-path {
  stroke-width: .43;
  animation-duration: .67s;
  filter: drop-shadow(0 0 .58px color-mix(in srgb, var(--chart) 58%, transparent));
}
.node-link {
  position: absolute;
  top: var(--y);
  left: var(--x);
  display: flex;
  min-height: 46px;
  align-items: center;
  flex-direction: column;
  gap: 1rem;
  padding: 4px .25rem .35rem;
  border-radius: .25rem;
  color: var(--text);
  font-size: clamp(.85rem, 1.05vw, 1rem);
  font-weight: 600;
  line-height: 1.35;
  white-space: nowrap;
  text-decoration: none;
  translate: -50% -11px;
  pointer-events: auto;
}
.node-label {
  padding: .24rem .55rem;
  border-radius: 1.5rem;
  text-shadow: 0 0 9px var(--bg), 0 0 3px var(--bg);
  transition: background .2s, transform .2s;
}
.star {
  position: relative;
  flex: none;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: radial-gradient(circle, #fffaf2 0 8%, var(--starlight) 12% 23%, transparent 31%);
  filter: drop-shadow(0 0 3px var(--starlight));
  animation: star-breathe 4.8s calc(var(--order) * -.92s) ease-in-out infinite;
  transition: filter .26s, opacity .28s;
}
.star::before, .star::after { position: absolute; content: ''; }
.star::before {
  inset: -42%;
  background: var(--starlight);
  clip-path: polygon(50% 0, 57% 42%, 100% 50%, 57% 57%, 50% 100%, 42% 57%, 0 50%, 42% 42%);
  opacity: .9;
  transition: transform .45s cubic-bezier(.25,.88,.24,1);
}
.node-link:is(:hover, :focus-visible) .star::before { transform: rotate(45deg) scale(1.2); }
.star::after {
  inset: -12px;
  border: 1px solid var(--starlight);
  border-radius: 50%;
  opacity: .38;
  scale: .9;
  transition: scale .24s ease, opacity .24s ease;
}
.node-link:is(:hover, :focus-visible) { color: var(--starlight); text-decoration: none; }
.node-link:is(:hover, :focus-visible) .node-label { background: var(--surface); transform: translateY(2px); }
.map-node.suggested .star::after,
.node-link:is(:hover, :focus-visible) .star::after { scale: 1.2; opacity: .95; }
.node-link:focus-visible { outline: 2px solid var(--starlight); outline-offset: 4px; }
:root[data-theme=dark] .atlas-orbits { opacity: .8; }
:root[data-theme=light] .node-competitions { --starlight: #96501f; }
:root[data-theme=light] .node-resources { --starlight: #08776c; }
:root[data-theme=light] .node-resume { --starlight: #386c97; }
:root[data-theme=light] .node-agent { --starlight: #8a4997; }
:root[data-theme=light] .node-contributors { --starlight: #856034; }
:root[data-theme=light] .atlas-orbits { opacity: .86; }
.paused :is(.trace, .lit-path, .goal-path) { animation: none; }
.still :is(.star, .trace), .still .atlas-orbits::before { animation-play-state: paused; }
@keyframes map-hint { from { opacity: .35; transform: translateY(4px); } }
@keyframes map-trace { from { stroke-dasharray: 1; stroke-dashoffset: 1; } to { stroke-dasharray: 1; stroke-dashoffset: 0; } }
@keyframes orbit-drift { from { transform: rotate(-9deg) scale(1); } to { transform: rotate(-3deg) scale(1.025); } }
@keyframes star-breathe { 0%, 100% { scale: .94; opacity: .82; } 50% { scale: 1.08; opacity: 1; } }
@media (min-width: 621px) and (max-width: 880px) {
  .star-map { grid-template-columns: 1fr; gap: 0; }
  .constellation { min-height: 12rem; }
}
@media (max-width: 620px) {
  .star-map { display: block; padding-block: 1rem .5rem; }
  .constellation { min-height: 13rem; margin-top: .7rem; }
  .atlas-orbits { opacity: .66; }
  .traces.phone { display: block; }
  .traces.wide { display: none; }
  .trace { stroke-width: .37; }
  .lit-path, .goal-path { stroke-width: .66; }
  .node-link { top: var(--phone-y); left: var(--phone-x); gap: .72rem; font-size: clamp(.74rem, 3.5vw, .85rem); }
  .node-label { padding-inline: .3rem; background: color-mix(in srgb, var(--bg) 70%, transparent); }
  .goal-picker button { min-width: clamp(3.5rem, 16vw, 5rem); min-height: 40px; }
  .star::after { inset: -8px; }
}
@media (prefers-reduced-motion: reduce) {
  .star, .star::before, .star::after, .node-label, .trace, .goal-picker::before { transition: none; }
  .atlas-orbits::before, .star, .trace, .goal-path, .lit-path, .map-copy span { animation: none; }
}
</style>
