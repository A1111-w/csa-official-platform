<script setup lang="ts">
import PortraitPlayer from '../desk/music/PortraitPlayer.vue'
import Studio from './keepsakes/Studio.vue'
import './portrait-themes.css'
import JourneyJump from './journey/JourneyJump.vue'
import PublicJourney from './journey/PublicJourney.vue'
import StudioJump from './keepsakes/StudioJump.vue'
import { records } from './keepsakes'
import { audioBus } from './keepsakes/context'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { office, type MemberCard, type MemberPage } from '@/services/member-pages'
import { memberPath, storyFor } from './collection'
import AsideChat from './AsideChat.vue'
import ForgeWorkshop from './scenes/ForgeWorkshop.vue'
import ForgeScene from './ForgeScene.vue'
import PaintedScene from '@/art/PaintedScene.vue'
import RelicSprite from './scenes/RelicSprite.vue'
import { useGesture } from './scenes/gesture'
import license from '@/assets/forge/OFL.txt?url'

defineProps<{ profile:MemberPage, next:MemberCard|null, copied:boolean }>()
defineEmits<{ share:[], return:[event:MouseEvent] }>()

const scrolls = [
  {
    tech:'Vue 3', title:'连斩计数', file:'ForgeProfile.vue',
    intro:'点击「一刀斩 BUG」，页面就记下这次出招的时间。两秒内再出招就累加连击，间隔久了就从第一刀重新算。',
    code:`const now = performance.now()
combo.value = now - lastHit < 2000
  ? combo.value + 1 : 1
lastHit = now`,
  },
  {
    tech:'Spring Boot', title:'草稿与发布', file:'MemberPageService.java',
    intro:'写主页时，我把草稿和访客看到的内容分开。保存时只改草稿，点发布才会提取当前选中的主页内容。',
    code:`pages.save(id, draft);
if (edit.action() == Action.PUBLISH) {
    var page = edit.content().publication();
    pages.publish(id, encode(page), page.name(),
        page.headline(), page.theme(), page.mode());
}`,
  },
  {
    tech:'MySQL', title:'两扇窗口，一份主页', file:'MemberPageMapper.java',
    intro:'两个窗口同时保存时，我先锁定成员记录，再比对版本号。这样连首次保存也能排队，过期的修改会留在编辑器里。',
    code:`SELECT u.id
FROM sys_user u
WHERE u.deleted = 0
  AND u.account_status = 'ACTIVE'
  AND u.role_level BETWEEN 1 AND 4
  AND u.id = #{id}
FOR UPDATE`,
  },
]
const story = storyFor(-1)!
const smith = ref<InstanceType<typeof ForgeWorkshop>>()
const equipped = ref<{ hue:number, double:boolean, name:string }>()
const scene = ref<InstanceType<typeof ForgeScene>>()
const book = ref<HTMLDialogElement>()
const works = ref<HTMLElement>()
const reopen = ref<HTMLButtonElement>()
const openLoot = ref<HTMLButtonElement>()
const skillIndex = ref(0)
const selected = computed(() => scrolls[skillIndex.value])
const chestKey = 'csa-wang-chest-dismissed'
const chest = ref(true)
try { chest.value = sessionStorage.getItem(chestKey) !== '1' } catch { /* Storage is optional. */ }
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
const journey = ref<InstanceType<typeof PublicJourney>>()
const keepsake=ref<InstanceType<typeof Studio>>()
const paused = ref(reduced.matches)
const combo = ref(0)
const blows = ref(0)
let lastHit = -Infinity
let resetTimer: ReturnType<typeof setTimeout>

function motionChanged() { paused.value = reduced.matches }
function toggleChest() {
  chest.value = !chest.value
  try { sessionStorage.setItem(chestKey, chest.value ? '0' : '1') } catch { /* Keep the in-page state. */ }
  requestAnimationFrame(() => (chest.value ? openLoot : reopen).value?.focus({ preventScroll:true }))
}
function showScroll(index: number) {
  skillIndex.value = index
  book.value?.showModal()
}
const {grab}=useGesture()
function sweep(e:PointerEvent) {
  const area=e.currentTarget as HTMLElement
  if(!(e.target instanceof Element)||e.target.closest('button,a,.chest,.identity,.tools'))return
  const rect=(area.querySelector('.painting')??area).getBoundingClientRect()
  if(e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom)return
  const unit=(n:number)=>Math.max(0,Math.min(1,n))
  const perform=(point:{x:number,y:number},origin:{x:number,y:number})=>{
    slash({x:unit((point.x-rect.left)/rect.width),y:unit((point.y-rect.top)/rect.height),dir:point.x<origin.x?-1:1})
  }
  grab(e,{tap:perform,release:perform,horizontal:true})
}
function slash(point?:{x:number,y:number,dir:number}) {
  const now = performance.now()
  combo.value = now - lastHit < 2000 ? combo.value + 1 : 1
  lastHit = now
  blows.value++
  scene.value?.strike(blows.value,equipped.value,point)
  clearTimeout(resetTimer)
  resetTimer = setTimeout(() => { combo.value = 0 }, 2000)
}
function showProjects() {
  works.value?.focus({ preventScroll:true })
  works.value?.scrollIntoView({ behavior:paused.value?'instant':'smooth', block:'center' })
}
function escapeChest(event:KeyboardEvent) {
  if (event.key === 'Escape' && !document.querySelector('dialog[open]') && chest.value) toggleChest()
}
onMounted(() => {
  reduced.addEventListener('change',motionChanged)
  window.addEventListener('keydown',escapeChest)
})
onBeforeUnmount(() => {
  clearTimeout(resetTimer)
  reduced.removeEventListener('change',motionChanged)
  window.removeEventListener('keydown',escapeChest)
})
</script>

<template>
  <article class="folio forge" :data-scene-playing="!paused || undefined" :class="{ still:paused }" data-pointer-effects-ignore>
    <section class="stage" @pointerdown="sweep">
      <div class="painting" aria-hidden="true">
        <PaintedScene name="wang-yuwei" class="backdrop"/>
        <ForgeScene ref="scene" :paused="paused" />
        <div v-if="combo" :key="blows" class="damage">
          <b>BUG −1</b>
          <span v-if="equipped" :style="{color:'hsl('+equipped.hue+' 100% 81%)'}">{{ equipped.name }}</span>
          <span v-if="combo>1">{{ combo }} 连斩</span>
        </div>
      </div>
      <div class="mast">
        <RouterLink class="return" to="/members" @click.capture="$emit('return', $event)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7" /></svg>成员主页
        </RouterLink>
        <JourneyJump @click="journey?.visit()"/>
        <StudioJump :slug="story.slug" @click="keepsake?.visit()"/>
        <PortraitPlayer :story="{slug:story.slug,record:records[story.slug]}" :bus="audioBus"/>
        <div class="tools">
          <button type="button" :aria-label="paused?'开启动效':'暂停动效'" :title="paused?'开启动效':'暂停动效'" @click="paused=!paused">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" /><path v-if="paused" d="m10 8 6 4-6 4z" /><path v-else d="M10 9v6m4-6v6" />
            </svg>
          </button>
          <button class="send" type="button" :aria-label="copied?'链接已复制':'分享主页'" @click="$emit('share')">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 5h6v6m-9 3 9-9m-9 1H5v13h13v-5" /></svg><span class="share-title">{{ copied ? '链接已复制' : '分享主页' }}</span>
          </button>
        </div>
      </div>
      <div class="battle">
        <div class="identity">
          <p class="office">{{ profile.member.department }} <i></i> {{ office(profile.member) }}</p>
          <div class="signature">
            <h1>{{ profile.member.name }}</h1>
            <span class="seal">全栈</span>
          </div>
          <p class="slogan">{{ profile.content?.headline }}</p>
          <div class="commands">
            <button type="button" class="attack" @click="slash()">
              <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M11 19 24 6l5-2-2 6-13 13zm-4-2 10 10M3 29l8-8M4 26l3 3" /></svg>
              一刀斩 BUG
            </button>
            <button type="button" class="visit" @click="showProjects">我的作品 <span aria-hidden="true">↓</span></button>
          </div>
          <p class="duel-hint">轻点画面或横划出刀</p>
          <span class="sr-only" role="status">{{ combo ? '命中，' + combo + '连斩' : '' }}</span>
          <div class="skills" role="group" aria-label="技术秘籍">
            <button v-for="(item,i) in scrolls" :key="item.tech" type="button" class="skill" aria-haspopup="dialog"
              :aria-label="'查看 '+item.tech+' 技能'" @click="showScroll(i)">
              <span class="icon"><RelicSprite :item="i"/></span>{{ item.tech }}
            </button>
            <button type="button" class="skill smith-open" aria-haspopup="dialog" :aria-label="equipped?'打开铸剑炉，已装备'+equipped.name:'打开铸剑炉'" @click="smith?.open()">
              <span class="icon sword" :style="{ '--rune':equipped?.hue ?? 36 }">
                <svg viewBox="0 0 56 56" aria-hidden="true">
                  <path d="m18 38 3-9L42 8l8-2-2 9-21 21Z" fill="currentColor"/>
                  <path d="M22 34 46 10" stroke="#fff9ce"/><path d="M11 28 29 46M7 49 20 36m-15 8 7 7" stroke="#ffc96c" stroke-width="4"/>
                </svg>
              </span>{{ equipped?.name ?? '铸剑炉' }}
            </button>
          </div>
        </div>
        <aside v-if="chest" class="chest" aria-label="开服宝箱">
          <i aria-hidden="true" class="sparkle"></i>
          <i aria-hidden="true" class="sparkle rim"></i>
          <i aria-hidden="true" class="sparkle lock"></i>
          <button type="button" class="dismiss" aria-label="关闭宝箱" @click="toggleChest">×</button>
          <button ref="openLoot" type="button" class="offer" aria-haspopup="dialog" @click="showScroll(0)">
            <span class="treasure" aria-hidden="true"><RelicSprite :item="3"/></span>
            <span class="loot">
              <strong>开服宝箱</strong>
              <small>内含三卷技术秘籍</small>
              <span>点击开箱</span>
            </span>
          </button>
        </aside>
        <button v-else ref="reopen" type="button" class="restore" @click="toggleChest">
          <span class="icon"><RelicSprite :item="3"/></span>打开宝箱
        </button>
      </div>
      <div class="line" aria-hidden="true"><span></span></div>
    </section>
    <PublicJourney ref="journey" :story="story" :next="next" :frozen="paused" :member="profile.member" @play="smith?.open()"/>
    <Studio ref="keepsake" :slug="story.slug" :paused="paused"/>
    <div class="journal">
      <section class="biography" id="about-me" tabindex="-1">
        <h2>江湖小传</h2>
        <div class="prose">
          <p v-for="line in story.about.split('\n')" :key="line">{{ line }}</p>
        </div>
      </section>
      <section ref="works" tabindex="-1" class="projects">
        <h2>我的作品</h2>
        <ol class="work">
          <li v-for="(project,i) in profile.content?.projects" :key="project.title">
            <RouterLink :to="project.url">
              <span class="rank">{{ i===0?'壹':'贰' }}</span>
              <span><strong>{{ project.title }}</strong><small>{{ project.description }}</small></span>
              <span aria-hidden="true">↗</span>
            </RouterLink>
          </li>
        </ol>
      </section>
      <AsideChat class="camp-chat" :story="story" :name="profile.member.name" />
    </div>
    <footer class="foot">
      <RouterLink to="/members/studio">搭建我的主页 ↗</RouterLink>
      <a :href="license" target="_blank" rel="noopener" class="license">字体许可</a>
      <RouterLink v-if="next" :to="memberPath(next.id)">下一位 · {{ next.name }} →</RouterLink>
    </footer>
    <ForgeWorkshop ref="smith" :paused="paused" @equip="equipped=$event; slash()" />
    <dialog ref="book" class="manual" aria-label="技术秘籍" @click.self="book?.close()">
      <div class="book-body">
        <button type="button" class="dismiss" aria-label="关闭秘籍" autofocus @click="book?.close()">×</button>
        <h2>技术秘籍</h2>
        <div class="chapters" role="group" aria-label="选择技术">
          <button v-for="(item,i) in scrolls" :key="item.tech" type="button"
            :aria-pressed="skillIndex===i" @click="skillIndex=i">
            <span class="icon"><RelicSprite :item="i"/></span>{{ item.tech }}
          </button>
        </div>
        <div class="notes" aria-live="polite">
          <h3>{{ selected.title }}</h3>
          <p>{{ selected.intro }}</p>
          <div class="sample">
            <small>{{ selected.file }} · {{ skillIndex===0?'节选':'简化示例' }}</small>
            <pre><code>{{ selected.code }}</code></pre>
          </div>
        </div>
        <button v-if="!skillIndex" type="button" class="try" @click="book?.close(); slash()">试一刀</button>
        <RouterLink v-else class="try" to="/members/studio">去搭建主页 ↗</RouterLink>
      </div>
    </dialog>
  </article>
</template>

<style scoped src="./forge.css"></style>
