import type { Realm } from './world'

export interface Choice {
  title: string
  text: string
  local?: string
  url?: string
}

export interface Chapter {
  label: string
  title: string
  body?: string
  tags?: readonly string[]
  facts?: readonly [string,string][]
  choices?: Choice[]
  markdown?: string
  action?: string
}

export interface Book {
  name: string
  caption: string
  realm: Realm
  chapters: [Chapter, Chapter, Chapter, Chapter]
  type: 'public' | 'internal' | 'sample'
}

// Menu order also sets the default for the private, local-only reader.
export const landscapes = {
  'lin-zhiyuan': '松亭灯市', 'wang-yuwei': '苍龙剑崖',
  'chen-yingxue': '樱花工作室', 'zhou-baichuan': '晴雪营地',
  'xu-peining': '深夜短波电台', 'he-yishan': '纸鹤手帐',
  'luo-yuhang': '月海观测站', 'gu-mingche': '雨夜钟楼',
  'shen-jiahe': '云端琴键', 'tang-yuqing': '沙海时光遗迹',
  'jiang-shuning': '港口咖啡馆', 'cheng-siyuan': '双鱼霓虹街机城',
} as const satisfies Record<Realm, string>

const realms = Object.keys(landscapes) as Realm[]
export function initialRealm(id?: number): Realm {
  return realms[id && Number.isSafeInteger(id) && id > 0 ? (id - 1) % realms.length : 0]
}
