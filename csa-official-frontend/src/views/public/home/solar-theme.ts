export type Daypart = 'dawn' | 'day' | 'dusk' | 'night'

const beijingClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

export function beijingMinute(now: Date) {
  const [hour, minute] = beijingClock.format(now).split(':').map(Number)
  return hour * 60 + minute
}

// Art direction at three-hour intervals. The last interval wraps into midnight.
const horizons = [
  { name: '午夜', color: [36, 49, 108], daylight: 0, warmth: .04, framing: 53, exposure: .90 },
  { name: '凌晨', color: [83, 74, 143], daylight: 0, warmth: .14, framing: 51, exposure: .77 },
  { name: '晨曦', color: [244, 158, 132], daylight: .74, warmth: .84, framing: 41, exposure: .97 },
  { name: '上午', color: [160, 215, 218], daylight: 1, warmth: .25, framing: 61, exposure: 1.02 },
  { name: '正午', color: [146, 211, 238], daylight: 1, warmth: .06, framing: 76, exposure: 1.14 },
  { name: '午后', color: [243, 202, 149], daylight: 1, warmth: .48, framing: 64, exposure: 1.03 },
  { name: '日落', color: [235, 139, 119], daylight: .84, warmth: 1, framing: 44, exposure: .89 },
  { name: '星夜', color: [63, 91, 156], daylight: 0, warmth: .26, framing: 55, exposure: 1.04 },
]

export function solarTheme(minute: number) {
  const phase = Math.floor(minute / 180)
  const from = horizons[phase]
  const to = horizons[(phase + 1) % horizons.length]
  const fraction = (minute % 180) / 180
  const eased = fraction * fraction * (3 - 2 * fraction)
  const mix = (a: number, b: number) => a + (b - a) * eased
  const color = from.color.map((value, i) => Math.round(mix(value, to.color[i])))
  const daylight = mix(from.daylight, to.daylight)
  const daypart: Daypart = minute < 330 || minute >= 1200 ? 'night' : minute < 600 ? 'dawn' : minute < 1020 ? 'day' : 'dusk'
  const label = [Math.floor(minute / 60), minute % 60].map(n => String(n).padStart(2, '0')).join(':')
  const framing = mix(from.framing, to.framing)
  return {
    daypart, daylight, label, phase: from.name, framing: framing / 100,
    style: {
      '--daylight': daylight.toFixed(3),
      '--photo-daylight': (1 - (1 - daylight) ** 2).toFixed(3),
      '--sky-color': `rgb(${color.join(' ')})`,
      '--warmth': mix(from.warmth, to.warmth).toFixed(3),
      '--exposure': mix(from.exposure, to.exposure).toFixed(3),
      '--sky-framing': `${framing.toFixed(2)}%`,
    },
  }
}
