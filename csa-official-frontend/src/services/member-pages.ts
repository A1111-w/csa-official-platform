import api from '@/lib/axios'

export const covers = {
  tide: ['星海', 'ring-horizon-midnight'], dusk: ['暮色', 'observatory-sky'], grove: ['极光', 'magnetic-veil'],
  ember: ['彗星', 'comet-circuit'], peak: ['雪山', 'horizon-landscape'], port: ['星港', 'orbital-port'],
  orbit: ['晨星', 'ring-horizon-dawn'], bridge: ['舰桥', 'compute-bridge'], array: ['天线', 'signal-array'],
  glass: ['镜面', 'mirror-constellation'], dawn: ['日出', 'sunrise-light'], arc: ['光廊', 'optical-archive'],
} as const
export type Cover = keyof typeof covers
export type Mode = 'template' | 'custom' | 'blog'
export type Action = 'DRAFT' | 'PUBLISH' | 'WITHDRAW'
export type Project = { title: string, description: string, url: string }
export interface PageContent {
  mode: Mode
  theme: Cover
  name: string
  headline: string
  about: string
  skills: string[]
  projects: Project[]
  html: string
  css: string
  js: string
  blogUrl: string
}
export interface MemberCard {
  id: number
  name: string
  department: string | null
  roleLevel: number
  positionType: number
  headline: string | null
  theme: Cover | null
  mode: Mode | null
  office?: string
}
export interface MemberPage { member: MemberCard, content: Partial<PageContent> | null }
export interface Studio { member: MemberCard, draft: PageContent | null, published: Partial<PageContent> | null, version: number }
interface ResultPage { total: number, records: MemberCard[] }

export const memberPages = {
  list: (page: number, q: string) => api.get<ResultPage, ResultPage>('/api/public/member-pages', { params: { page, size: 12, q } }),
  read: (id: number) => api.get<MemberPage, MemberPage>(`/api/public/member-pages/${id}`),
  mine: () => api.get<Studio, Studio>('/api/member-page', { skipAuthRedirect: true }),
  save: (version: number, action: Action, content?: PageContent) =>
    api.put<Studio, Studio>('/api/member-page', { version, action, content }, { skipAuthRedirect: true }),
}

export function coverImage(cover: Cover | null | undefined) {
  const choice = cover && Object.hasOwn(covers,cover) ? covers[cover] : covers.tide
  return import.meta.env.BASE_URL + 'brand/csa-' + choice[1] + '.webp'
}
export function office(member: MemberCard) {
  if (member.office) return member.office
  if (member.roleLevel === 4) return member.positionType === 3 ? '会长' : '副会长'
  if (member.roleLevel === 3) return member.positionType === 3 ? '部长' : '副部长'
  return member.roleLevel === 2 ? '核心成员' : '会员'
}

export function website(value?: string) {
  const input = value?.trim()
  if (!input || !/^https?:\/\//i.test(input) || /[\s\\]/.test(input)) return null
  try {
    const url = new URL(input)
    return url.hostname && !url.username && !url.password ? url : null
  } catch {
    return null
  }
}

export function emptyPage(): PageContent {
  return { mode:'template', theme:'tide', name:'', headline:'', about:'', skills:[], projects:[], html:'', css:'', js:'', blogUrl:'' }
}

export function publicationError(page: PageContent) {
  if (page.mode === 'custom' && !page.html.trim()) return '请填写页面 HTML，或先载入起始代码。'
  if (page.mode === 'custom' && page.js.length > 16000) return 'JavaScript 最多写 16000 个字符。'
  if (page.mode === 'blog' && !website(page.blogUrl)) return '请填写以 https:// 或 http:// 开头的完整博客网址。'
  if (page.mode === 'template') {
    if (page.skills.length > 12 || page.skills.some(s => s.length > 32)) return '最多填写 12 个兴趣，每个不超过 32 字。'
    for (const p of page.projects) {
      if (!p.title.trim() && (p.url.trim() || p.description.trim())) return '请补充作品名称。'
      if (p.url.trim() && !website(p.url)) return '请填写完整的作品网址，或将地址留空。'
    }
  }
  return ''
}
