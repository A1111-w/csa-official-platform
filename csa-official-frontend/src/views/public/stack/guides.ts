export const suggestions = [
  {
    topic: '比赛组队',
    question: '怎么找比赛和队友',
    icon: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H3q0 6 5 6m9-6h4q0 6-5 6m-4 2v6m-4 0h8',
  },
  {
    topic: '学习资源',
    question: '资源库里有什么',
    icon: 'M12 6Q7 3 3 5v14q4-2 9 1 5-3 9-1V5q-4-2-9 1Zm0 0v14',
  },
  {
    topic: '搭建主页',
    question: '怎么搭建个人主页',
    icon: 'M4 4h16v16H4zM4 8h16m-10 4-2 2 2 2m4-4 2 2-2 2',
  },
  {
    topic: '加入协会',
    question: '怎么加入计算机协会',
    icon: 'M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM3 20q1-5 7-5 4 0 6 3m3-9v6m-3-3h6',
  },
]

export interface Guide {
  message: string
  links: [path: string, label: string][]
}

// Only site-owned routes become links. The knowledge base returns plain text.
const guides: (Guide & { pattern: RegExp })[] = [
  {
    pattern: /搭建|建站|个人主页|成员主页|简历|博客|作品集|自己写页面/,
    message: '先去成员主页看看大家的做法。登录后点「搭建我的主页」，可以选模板、自己写页面，或者挂上已有的博客。',
    links: [['/members', '浏览成员主页'], ['/members/studio', '搭建我的主页']],
  },
  {
    pattern: /加入|入会|部门|联系|招新|了解协会/,
    message: '喜欢刷题和打比赛，可以先认识算法部。想做网站或小工具，可以看看项目部。去协会介绍里挑个感兴趣的方向，再选一场活动认识大家。',
    links: [['/about', '了解协会'], ['/competitions', '近期活动']],
  },
  {
    pattern: /比赛|竞赛|活动|队友|组队|报名|搭子|队伍|训练|蓝桥杯|[ic]cpc/i,
    message: '先去「竞赛」挑一场活动，看看时间和报名要求。缺队友的话，在成员名录里按部门和分工找人，或者去成员主页搜技术方向。',
    links: [['/competitions', '浏览比赛'], ['/contributors', '寻找队友'], ['/members', '按兴趣找人']],
  },
  {
    pattern: /资源|学习|资料|文档|课程|题解|视频|入门|教程|怎么学|从哪学/,
    message: '资源库里有 Git、前端和算法的学习资料。可以先做一项入门练习，再按入门、进阶和实战挑视频。',
    links: [['/resources', '打开资源库']],
  },
  {
    pattern: /同学|擅长|成员|谁会|编程语言|音乐|自述|背景音|集章|纪念册/,
    message: '去「成员主页」试试组合搜索，比如「C++ 羽毛球」。点进一位同学的页面，声波按钮能播放背景音，也可以读自述、收集图章。',
    links: [['/members', '认识同学'], ['/members#stamps', '翻开纪念册']],
  },
  {
    pattern: /项目|经历|作品|主页/,
    message: '想看大家在做什么，可以从成员主页的作品和自述开始。想一起做项目，就去竞赛与活动里找一场工坊。',
    links: [['/members', '浏览成员主页'], ['/competitions', '查看活动']],
  },
]

export function publicGuide(question: string): Guide {
  return guides.find(item => item.pattern.test(question)) ?? {
    message: '我可以带你找比赛、学习资料或队友。要不要先看看计协平时都在忙什么？',
    links: [['/about', '了解协会']],
  }
}
