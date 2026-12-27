// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { collection, directoryCards, storyFor } from '../collection'
import { scenes } from './index'
import BeadMatch from './BeadMatch.vue'
import LanternTrail from './LanternTrail.vue'
import SnowPack from './SnowPack.vue'
import SandClock from './SandClock.vue'
import KeyMelody from './KeyMelody.vue'
import PaperWish from './PaperWish.vue'
import { turn } from './gesture'

const props = { active:true, visible:true }

function finger(target:EventTarget,type:string,clientX:number,clientY:number,pointerId=3) {
  target.dispatchEvent(new PointerEvent(type,{pointerId,isPrimary:true,pointerType:'touch',clientX,clientY,bubbles:true}))
}

it('does not commit a scroll, a cancelled drag or a different finger as a guess',async()=>{
  const game=mount(LanternTrail,{props})
  const lamp=game.get('.trail-range').element
  const read=()=>game.get('input').element.value
  finger(lamp,'pointerdown',537,244)
  await game.vm.$nextTick()
  expect(read()).toBe('16')
  finger(window,'pointermove',535,215)
  finger(window,'pointerup',536,212)
  await game.vm.$nextTick()
  expect(read()).toBe('16')
  finger(lamp,'pointerdown',461,244)
  finger(window,'pointerup',537,244,4)
  finger(window,'pointermove',537,244)
  await game.vm.$nextTick()
  expect(read()).toBe('31')
  finger(window,'pointercancel',537,244)
  await game.vm.$nextTick()
  expect(read()).toBe('16')
  finger(lamp,'pointerdown',385,244)
  finger(window,'pointerup',385,244)
  await game.vm.$nextTick()
  expect(read()).toBe('1')
  game.unmount()
})

it('keeps the draft intact if the envelope loses visibility or the window loses focus',async()=>{
  const desk=mount(PaperWish,{props})
  await desk.get('input').setValue('等风来')
  for(const leave of ['blur','offscreen']) {
    finger(desk.get('.mail').element,'pointerdown',480,240)
    finger(window,'pointermove',480,179)
    if(leave==='blur')window.dispatchEvent(new Event('blur'))
    else await desk.setProps({visible:false})
    finger(window,'pointerup',480,160)
    await desk.setProps({visible:true})
    expect(desk.get('input').element.value).toBe('等风来')
    expect(desk.get('[role=status]').text()).not.toContain('带走了')
  }
  await desk.get('.crane').trigger('click')
  expect(desk.get('[role=status]').text()).toContain('带走了「等风来」')
  desk.unmount()
})

it('turns a dial continuously in both directions past the angle boundary',()=>{
  expect(turn(Math.PI-.2,-Math.PI+.1)).toBeCloseTo(.3)
  expect(turn(-Math.PI+.1,Math.PI-.2)).toBeCloseTo(-.3)
})

it('keeps each of the twelve illustrations, titles and replies tied to a single signed entry', () => {
  const stories = collection.map(p=>storyFor(p.member.id)!)
  expect(new Set(stories.map(s=>s.play)).size).toBe(12)
  expect(new Set(stories.map(s=>s.about)).size).toBe(stories.length)
  expect(Object.keys(scenes).sort()).toEqual(stories.map(s=>s.slug).filter(s=>s!=='wang-yuwei').sort())
  expect(new Set(stories.flatMap(s=>s.chat.map(pair=>pair[1]))).size).toBe(36)
  expect(Object.keys(import.meta.glob('/src/assets/**/*.{webp,png,jpg,gif,avif}'))).toHaveLength(0)
  for (const story of stories) {
    expect(story.chat).toHaveLength(3)
    const paragraphs = story.about.split('\n')
    expect(paragraphs.length).toBeGreaterThanOrEqual(3)
    expect(paragraphs.every(p=>p.trim().length>0)).toBe(true)
    expect(new Set(paragraphs).size).toBe(paragraphs.length)
    expect(directoryCards([],story.play).map(m=>storyFor(m.id)?.slug)).toEqual([story.slug])
  }
  expect(storyFor(1)).toBeUndefined()
  expect(directoryCards([], '听雨').map(m=>m.name)).toEqual(['顾明澈'])
})

it('can reach all 31 integers in at most five midpoint guesses', async () => {
  for (let n=1; n<=31; n++) {
    const rng=vi.spyOn(Math,'random').mockReturnValue((n-.5)/31)
    const wrapper=mount(LanternTrail,{props})
    rng.mockRestore()
    for (let i=0;i<5 && wrapper.find('input').exists();i++) await wrapper.get('button').trigger('click')
    expect(wrapper.get('[role=status]').text()).toContain('就是 '+n+'！')
    wrapper.unmount()
  }
})

it('reveals the target after five misses, starts again and never accepts an overfull pack',async()=>{
  const rng=vi.spyOn(Math,'random').mockReturnValue(.999)
  const trail=mount(LanternTrail,{props})
  rng.mockRestore()
  for(let i=1;i<=5;i++){
    await trail.get('input').setValue(String(i))
    await trail.get('button').trigger('click')
  }
  expect(trail.text()).toContain('藏的是 31')
  await trail.get('button').trigger('click')
  expect(trail.text()).toContain('还剩 5 次')
  trail.unmount()
  for(let mask=0;mask<16;mask++){
    const pack=mount(SnowPack,{props})
    for (const [i,b] of pack.findAll('button').entries()) if(mask & (1<<i)) await b.trigger('click')
    expect(pack.text().includes('登顶')).toBe(mask===13)
    pack.unmount()
  }
})

it('gives a legal path from all 75 starting positions, including manual jumps to either edge', async () => {
  const board = mount(BeadMatch, {props})
  for (let round=0;round<3;round++) {
    const [upper,lower] = board.findAll('.beads').map(group => group.findAll('button'))
    const goal = Number(board.get('strong').text())
    for (const a of upper) for (const b of lower) {
      await a.trigger('click')
      await b.trigger('click')
      for (let step=0;step<16;step++) {
        const hint = board.get('[role=status]').text()
        if (hint.includes('对上了')) break
        const row = hint.includes('上排') ? upper : lower
        const from = row.findIndex(btn => btn.attributes('aria-pressed')==='true')
        const next = from + (hint.includes('往右') ? 1 : -1)
        expect(row[next],hint).toBeDefined()
        await row[next].trigger('click')
      }
      const selected = board.findAll('button[aria-pressed="true"]').map(el=>Number(el.text()))
      expect(selected[0]+selected[1]).toBe(goal)
      expect(board.get('[role=status]').text()).toContain('对上了')
    }
    await board.get('.bm-next').trigger('click')
  }
  board.unmount()
})

it('keeps the closest trial and discards a trial interrupted by leaving the illustration',async()=>{
  const now=vi.spyOn(performance,'now')
  try {
    const timer=mount(SandClock,{props})
    for (const stamp of [0,5000,6000,13290]){
      now.mockReturnValue(stamp)
      await timer.get('button').trigger('click')
    }
    expect(timer.text()).toContain('慢了 2.29 秒')
    expect(timer.text()).toContain('最佳误差 0.00 秒')
    await timer.get('button').trigger('click')
    await timer.setProps({visible:false})
    expect(timer.get('button').text()).toBe('再来一次')
    timer.unmount()
  } finally { now.mockRestore() }
})

it('has a silent fallback if sound is unavailable, and the keys still light and record',async()=>{
  const player=mount(KeyMelody,{props})
  await player.get('.keyboard button').trigger('click')
  await vi.waitFor(()=>expect(player.text()).toContain('声音不可用'))
  expect(player.get('[role=status]').text()).toBe('1')
  await player.setProps({active:false})
  expect(player.find('.keyboard').exists()).toBe(false)
  player.unmount()
})

it('keeps both abacuses in sync and celebrates only the transition into a solution', async () => {
  const board = mount(BeadMatch,{props})
  const won = vi.fn()
  board.get('.bm-total').element.addEventListener('bead-match', won)
  const physical = board.findAll('.bm-remote')
  const keys = board.findAll('.beads button')
  await physical[4].trigger('click')
  expect(keys[4].attributes('aria-pressed')).toBe('true')
  expect(board.get('.bm-total').text()).toBe('20')
  expect(board.get('[role=status]').text()).toContain('上排往左')
  await keys[1].trigger('click')
  await physical[8].trigger('click')
  expect(physical[1].classes()).toContain('bm-selected')
  expect(keys[8].attributes('aria-pressed')).toBe('true')
  expect(won).toHaveBeenCalledTimes(1)
  await keys[8].trigger('click')
  expect(won).toHaveBeenCalledTimes(1)
  await board.get('.bm-reset').trigger('click')
  expect(board.get('.bm-total').text()).toBe('12')
  expect(board.get('.bm-target strong').text()).toBe('10')
  await board.get('.bm-next').trigger('click')
  await board.get('.bm-reset').trigger('click')
  expect(board.get('.bm-target strong').text()).toBe('15')
  expect(board.get('.bm-total').text()).toBe('13')
  board.unmount()
})

it('mirrors illustrated key presses, scopes keyboard input and removes shortcuts on fold', async () => {
  const region=document.createElement('div')
  region.id='play-space'
  document.body.appendChild(region)
  const player=mount(KeyMelody,{props,attachTo:region})
  try {
    await player.vm.$nextTick()
    const key=player.get('.melody-key[data-key="3"]')
    await key.trigger('click')
    expect(key.classes()).toContain('lit')
    expect(player.get('.keyboard button.lit').attributes('aria-label')).toBe('Mi 3')
    expect(player.get('[role=status]').text()).toBe('3')
    await player.get('.keyboard button').trigger('keydown',{key:'4',ctrlKey:true})
    await player.get('.keyboard button').trigger('keydown',{key:'4',repeat:true})
    await player.setProps({visible:false})
    await player.get('.keyboard button').trigger('keydown',{key:'4'})
    await player.setProps({visible:true})
    expect(player.get('[role=status]').text()).toBe('3')
    await player.setProps({active:false})
    expect(player.findAll('.melody-key')).toHaveLength(0)
    region.dispatchEvent(new KeyboardEvent('keydown',{key:'2'}))
    await player.setProps({active:true})
    region.dispatchEvent(new KeyboardEvent('keydown',{key:'5'}))
    await player.vm.$nextTick()
    expect(player.get('[role=status]').text()).toBe('3 · 5')
    expect(player.get('.melody-key.lit').attributes('data-key')).toBe('5')
  } finally {
    player.unmount()
    region.remove()
  }
})
