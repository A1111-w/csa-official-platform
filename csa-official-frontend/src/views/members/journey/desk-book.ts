import type { Portfolio } from '../../desk/portfolios'
import type { Book } from './model'
import type { Realm } from './world'

const sampleRealm: Record<string, Realm> = {
  linxia: 'chen-yingxue', yizhou: 'xu-peining', yuan: 'gu-mingche', nanxing: 'he-yishan',
  jiayan: 'luo-yuhang', suqing: 'cheng-siyuan', jiangyuan: 'zhou-baichuan', liangke: 'lin-zhiyuan',
}

export function sampleBook(row: Portfolio): Book {
  return {
    type: 'sample', name: row.name, caption: row.group + ' · ' + row.role,
    realm: sampleRealm[row.alias] || 'lin-zhiyuan',
    chapters: [
      { label: '简介', title: row.role, body: row.profile },
      { label: '技能', title: '技术栈', tags: row.skills, body: row.work[0] },
      { label: '项目', title: row.project, choices: row.work.map((text, i) => ({ title: '任务 ' + (i + 1), text })), tags: [row.repo, 'main'] },
      { label: '贡献', title: '个人贡献', body: row.contribution, tags: [row.group, row.date] },
    ],
  }
}

// The three outline inserts in ResumeView are recognised. Preserve unfamiliar
// headings in source order within the current chapter, including fenced code.
export function chaptersOf(source: string) {
  const groups: string[][] = [[], [], []]
  let slot = 0
  let code = false
  for (const line of source.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) code = !code
    const heading = !code && /^\s*#{1,6}\s+(.+)$/.exec(line)
    if (heading) {
      const title = heading[1]
      if (/比赛|竞赛|协作|奖项|荣誉|活动|社团|志愿/.test(title)) slot = 2
      else if (/项目|作品|实习|工作|经历|实践|成果/.test(title)) slot = 1
      else if (/简介|关于|技能|教育|个人|兴趣|自我/.test(title)) slot = 0
    }
    groups[slot].push(line)
  }
  return groups.map(lines => lines.join('\n').trim())
}

export interface InternalText {
  name: string
  content: string
  status: string
  repository: string
}

export function deskBook(source: InternalText, realm: Realm): Book {
  const [bio, work, teams] = chaptersOf(source.content)
  let host = ''
  try {
    const url = new URL(source.repository)
    if (url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash) host = url.host
  } catch { /* Leave empty or incomplete repository input in the editor. */ }
  return {
    type: 'internal', realm, name: source.name, caption: '内部简历 · ' + source.status,
    chapters: [
      { label: '简介', title: '个人简介', markdown: bio, body: bio ? '' : '没有单独的个人简介。' },
      { label: '项目', title: '项目经历', markdown: work, body: work ? '' : '未找到项目标题。可在正文中用「## 项目经历」单列内容。' },
      { label: '协作', title: '比赛与协作', markdown: teams, body: teams ? '' : '未找到比赛或协作标题。可在正文中用「## 比赛与协作」单列内容。' },
      { label: '归档', title: '简历信息', body: '正文  ' + source.content.length + ' 字符\n项目仓库  ' + (host || '未填写有效的仓库地址'), tags: [source.status, '仅内部审核'] },
    ],
  }
}
