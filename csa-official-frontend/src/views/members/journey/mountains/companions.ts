import type { Companion, SkyFrame } from '../companion'
import type { Pen } from '../world'
import { fade } from './brush'
import { dragonGuide } from './buddy-dragon'
import { birdGuide } from './buddy-kingfisher'
import { foxGuide } from './buddy-fox'
import { frogGuide } from './buddy-frog'
import { moonbow, vapor } from './buddy-clouds'
import { fireworks, riverLights } from './buddy-festival'
import { aurora, snowStars } from './buddy-polar'
import { rainLights, marsh } from './buddy-shore'

// Both layers receive the same linear blend. Individual details modulate
// their own opacity relative to that blend, including during transitions.
function atmosphere(paint: Companion['skyLight']) {
  return (g: Pen, f: SkyFrame) => fade(g, f.season, () => paint(g, f))
}

export const mountainsCompanions = {
  'wang-yuwei': {
    title: '小青龙', sky: '云海月虹', motion: 'fly',
    draw: dragonGuide, skyLight: atmosphere(moonbow), radiance: atmosphere(vapor),
  },
  'lin-zhiyuan': {
    title: '翠鸟', sky: '灯河焰火', motion: 'fly',
    draw: birdGuide, skyLight: atmosphere(fireworks), radiance: atmosphere(riverLights),
  },
  'zhou-baichuan': {
    title: '雪狐', sky: '极光雪星', motion: 'hop', perch:'snow',
    draw: foxGuide, skyLight: atmosphere(aurora), radiance: atmosphere(snowStars),
  },
  'gu-mingche': {
    title: '雨蛙', sky: '萤火细雨', motion: 'hop', perch:'leaf',
    draw: frogGuide, skyLight: atmosphere(rainLights), radiance: atmosphere(marsh),
  },
} satisfies Record<string, Companion>
