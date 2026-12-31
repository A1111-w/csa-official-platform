import { office, website, type Cover, type MemberPage } from '@/services/member-pages'
import type { EditorialStory } from '../collection'
import { records } from '../keepsakes'
import { initialRealm, type Book } from './model'
import type { Realm } from './world'

const coverRealm = {
  tide: 'gu-mingche', dusk: 'he-yishan', grove: 'lin-zhiyuan', ember: 'tang-yuqing',
  peak: 'zhou-baichuan', port: 'jiang-shuning', orbit: 'wang-yuwei', bridge: 'xu-peining',
  array: 'luo-yuhang', glass: 'chen-yingxue', dawn: 'shen-jiahe', arc: 'cheng-siyuan',
} as const satisfies Record<Cover, Realm>

export function landscape(theme?: Cover | null, id?: number) {
  return theme && Object.hasOwn(coverRealm, theme) ? coverRealm[theme] : initialRealm(id)
}

// Only consume data already on display in the public profile. In particular the
// custom HTML / CSS / JS frame stays isolated and does not supply résumé content.
export function publicBook({ member, content }: MemberPage, story?: EditorialStory): Book {
  const role = office(member)
  const caption = [member.department, role].filter(Boolean).join(' · ')
  const name = content?.name?.trim() || member.name
  // A hand-written site's headline belongs to its directory card only.
  const about = content?.mode === 'custom' ? '' : content?.headline?.trim()
  const realm = story?.slug || landscape(content?.theme ?? member.theme, member.id)
  const base = { type: 'public' as const, name, caption, realm }
  if (content?.mode === 'custom' || content?.mode === 'blog') {
    const blog = content.mode === 'blog' ? website(content.blogUrl) : null
    return { ...base, chapters: [
      { label: '名片', title: name, body: about || caption },
      { label: '身份', title: '协会身份', body: role, tags: member.department ? [member.department] : [] },
      blog ? { label: '博客', title: '个人博客', choices: [{ title: blog.host, text: name + '的博客', url: blog.href }] }
        : { label: '主页', title: name + '的主页', body: '返回个人主页查看成员发布的内容。', action: '回到个人主页' },
      { label: '同伴', title: '协会成员', body: '还想认识谁？按技术方向、兴趣或名字查找同伴。' },
    ] }
  }
  const items = story?.projects || content?.projects || []
  const projects = items.filter(p => p.title.trim()).map(p => ({
    title: p.title, text: p.description, url: website(p.url)?.href,
    local: story && /^\/(?![\\/])/.test(p.url) ? p.url : undefined,
  }))
  const skills = story?.skills || content?.skills || []
  const record = story && records[story.slug]
  return { ...base, chapters: [
    {
      label: '简介', title: story?.chapter || name, body: story?.about || content?.about?.trim() || about || caption,
    },
    {
      label: '技能', title: '兴趣与技术', tags: skills,
      facts: record ? [['主攻方向', record.field], ['常用语言', record.language],
        ['课余爱好', record.pastime], ['感兴趣的赛事', record.event]] : undefined,
      body: record || skills.length ? undefined : '暂未填写兴趣与技术。',
    },
    { label: '作品', title: '作品与笔记', choices: projects, body: projects.length ? undefined : '暂未公开作品或笔记。' },
    story ? {
      label: '问答', title: '问问' + name, choices: story.chat.map(([title, text]) => ({ title, text })),
      action: '去玩「' + story.play + '」',
    } : { label: '名片', title: name, body: about || caption, tags: about ? [caption] : [], action: '回到个人主页' },
  ] }
}
