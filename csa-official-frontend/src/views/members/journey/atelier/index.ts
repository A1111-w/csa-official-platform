import type { Realm, World } from '../world'
import { studio } from './studio'
import { skyway } from './skyway'
import { post } from './post'
import { port } from './port'

export const atelier = {
  'chen-yingxue': studio,
  'shen-jiahe': skyway,
  'he-yishan': post,
  'jiang-shuning': port,
} satisfies Partial<Record<Realm, World>>
