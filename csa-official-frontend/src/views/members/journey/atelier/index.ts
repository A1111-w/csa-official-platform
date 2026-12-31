import { atelierCompanions } from './companions'
import { atelierRides } from './rides'
import type { Realm, World } from '../world'
import { studio } from './studio'
import { skyway } from './skyway'
import { post } from './post'
import { port } from './port'

export const atelier = {
  'chen-yingxue': { ...studio, companion:atelierCompanions['chen-yingxue'], ride:atelierRides['chen-yingxue'] },
  'shen-jiahe': { ...skyway, companion:atelierCompanions['shen-jiahe'], ride:atelierRides['shen-jiahe'] },
  'he-yishan': { ...post, companion:atelierCompanions['he-yishan'], ride:atelierRides['he-yishan'] },
  'jiang-shuning': { ...port, companion:atelierCompanions['jiang-shuning'], ride:atelierRides['jiang-shuning'] },
} satisfies Partial<Record<Realm, World>>
