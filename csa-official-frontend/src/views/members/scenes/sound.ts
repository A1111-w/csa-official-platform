import { onBeforeUnmount, watch } from 'vue'
import { audioBus } from '../keepsakes/context'
import type { SceneProps } from './index'

// Each instrument owns its audio graph. A late resume must not revive sound after
// the visitor closes a toy, scrolls away or changes routes.
export function useSound(props: SceneProps, onStop: () => void) {
  let ctx: AudioContext | undefined
  let generation = 0
  function stop() {
    generation++
    audioBus.release(stop)
    onStop()
    const previous = ctx
    ctx = undefined
    if (previous && previous.state !== 'closed') void previous.close().catch(() => {})
  }
  async function start(): Promise<AudioContext | undefined> {
    if (!props.active || !props.visible) return
    audioBus.claim(stop)
    const token = generation
    ctx ??= new AudioContext()
    const current = ctx
    if (current.state !== 'running') await current.resume()
    if (generation===token && props.active && props.visible) return current
  }
  watch(() => props.active && props.visible, running => { if (!running) stop() })
  onBeforeUnmount(stop)
  return { start, stop }
}

export function strikeKey(ctx: AudioContext, key: number) {
  const now = ctx.currentTime
  const envelope = ctx.createGain()
  envelope.gain.setValueAtTime(.0001,now)
  envelope.gain.exponentialRampToValueAtTime(.087,now+.009)
  envelope.gain.exponentialRampToValueAtTime(.0001,now+.76)
  envelope.connect(ctx.destination)
  const oscillator = ctx.createOscillator()
  oscillator.type = 'triangle'
  oscillator.frequency.value = [261.63,293.66,329.63,349.23,392][key]
  oscillator.connect(envelope)
  oscillator.start(now)
  oscillator.stop(now+.79)
}

// Two independently generated channels, a broad low-pass bed and short scattered
// drops. No microphone, audio downloads or persistent browser storage.
export function rainBed(ctx: AudioContext) {
  const rate = ctx.sampleRate
  const buffer = ctx.createBuffer(2, rate*5,rate)
  for (let side=0; side<2; side++) {
    const channel = buffer.getChannelData(side)
    let low = 0
    for (let i=0; i<channel.length; i++) {
      const noise = Math.random()*2-1
      low = .977*low + noise*.023
      channel[i] = (noise*.20 + low*1.4) * (.9 + .1*Math.cos(i*4*Math.PI/channel.length))
    }
    for (let i=0; i<145; i++) {
      const offset = Math.floor(Math.random()*channel.length)
      const pitch = 420 + Math.random()*2200
      const amplitude = Math.random()*.26
      for (let j=0; j<rate*.042; j++) {
        const t = j/rate
        channel[(offset+j)%channel.length] += amplitude * Math.exp(-130*t) * Math.sin(2*Math.PI*pitch*t*(1+6*t))
      }
    }
  }
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.loop = true
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  const gain = ctx.createGain()
  gain.gain.value = 0
  source.connect(filter).connect(gain).connect(ctx.destination)
  source.start()
  return (level: number) => {
    filter.frequency.setTargetAtTime([1750,3300,5900][level],ctx.currentTime,.22)
    gain.gain.setTargetAtTime([.14,.19,.25][level],ctx.currentTime,.18)
  }
}
