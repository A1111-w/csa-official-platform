import type { Companion } from '../companion'
import { foxGuide } from './buddy-fox'
import { orbGuide } from './buddy-orb'
import { owlGuide } from './buddy-owl'
import { rayGuide } from './buddy-ray'

export const foundryCompanions = {
  'xu-peining': owlGuide,
  'luo-yuhang': orbGuide,
  'tang-yuqing': foxGuide,
  'cheng-siyuan': rayGuide,
} satisfies Record<string, Companion>
