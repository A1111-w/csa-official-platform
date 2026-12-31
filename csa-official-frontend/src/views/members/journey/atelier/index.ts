import { atelierRides } from './rides'
import type { Realm, World } from '../world'
import { studio } from './studio'
import { skyway } from './skyway'
import { post } from './post'
import { port } from './port'

export const atelier = {
  'chen-yingxue': { ...studio, ride:atelierRides['chen-yingxue'] },
  'shen-jiahe': { ...skyway, ride:atelierRides['shen-jiahe'] },
  'he-yishan': { ...post, ride:atelierRides['he-yishan'] },
  'jiang-shuning': { ...port, ride:atelierRides['jiang-shuning'] },
} satisfies Partial<Record<Realm, World>>
