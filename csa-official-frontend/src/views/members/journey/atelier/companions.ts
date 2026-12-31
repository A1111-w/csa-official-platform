import type { Companion } from '../companion'
import type { Realm } from '../world'
import { blossom } from './buddy-blossom'
import { lark } from './buddy-lark'
import { moon } from './buddy-moon'
import { otterGuide } from './buddy-otter'

export const atelierCompanions = {
  'chen-yingxue': blossom,
  'shen-jiahe': lark,
  'he-yishan': moon,
  'jiang-shuning': otterGuide,
} satisfies Partial<Record<Realm, Companion>>
