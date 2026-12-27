import type { ContributionRankItem, ContributorVo } from '@/services/public'

const people = [
  { id: -1, name: '王煜炜', department: '项目部', role: '创始人', level: 3, points: 7000, count: 38, work: '安排版本迭代，负责项目骨架、接口联调和发布评审。' },
  { id: -2, name: '林知远', department: '算法部', role: '会长', level: 4, points: 625, count: 11, work: '维护周练题单，组织题解评审和阶段训练。' },
  { id: -3, name: '陈映雪', department: '项目部', role: '副会长', level: 3, points: 470, count: 9, work: '实现活动列表、筛选和手机端布局。' },
  { id: -4, name: '周柏川', department: '算法部', role: '算法训练负责人', level: 3, points: 380, count: 8, work: '为数组和图论练习补齐题解与边界样例。' },
  { id: -5, name: '许沛宁', department: '项目部', role: '项目交付负责人', level: 3, points: 320, count: 7, work: '整理读写接口、表单校验和异常反馈。' },
  { id: -6, name: '何祎珊', department: '算法部', role: '训练复盘', level: 2, points: 265, count: 6, work: '维护错题卡，带练搜索路径和队列状态。' },
  { id: -7, name: '罗昱航', department: '项目部', role: '质量与文档', level: 2, points: 230, count: 5, work: '复核部署步骤，补写新成员的上手说明。' },
  { id: -8, name: '顾明澈', department: '算法部', role: '图论练习', level: 2, points: 195, count: 5, work: '整理最短路题例，核对不可达点和重边的处理。' },
  { id: -9, name: '沈嘉禾', department: '项目部', role: '交互设计', level: 1, points: 155, count: 4, work: '调整表单提示、键盘操作和移动端导航。' },
  { id: -10, name: '唐予晴', department: '算法部', role: '题单维护', level: 1, points: 138, count: 4, work: '给每周题单标注难度、先修题和参考题解。' },
  { id: -11, name: '蒋书宁', department: '项目部', role: '活动支持', level: 1, points: 121, count: 3, work: '整理工坊素材与练习要求，记录活动反馈。' },
  { id: -12, name: '程思源', department: '算法部', role: '代码互评', level: 1, points: 101, count: 3, work: '核对组员提交的复杂度说明并补充反例。' },
]

export const leadershipTeam = people.slice(0, 3).map(({ id, name, role }) => ({ id, name, role }))

const totalPoints = people.reduce((total, member) => total + member.points, 0)

export function demoShare(points: number | string) {
  return `${(Number(points) * 100 / totalPoints).toFixed(2)}%`
}

export const demoMembers: ContributorVo[] = people.map(member => ({
  id: member.id,
  realName: member.name,
  avatar: '',
  deptName: member.department,
  title: member.role,
  roleLevel: member.level,
  office: leadershipTeam.find(leader => leader.name === member.name)?.role,
}))

const leadershipOffices = new Set(leadershipTeam.map(leader => leader.role))

export function publicOffice(member: ContributorVo) {
  const office = member.office?.trim()
  if (office) return office
  const title = member.title?.trim()
  return title && leadershipOffices.has(title) ? title : undefined
}

// Only suppress an editorial duplicate when all of its public identity fields match.
export function publicDirectory(members: ContributorVo[]) {
  const profileKey = (member: ContributorVo) =>
    JSON.stringify([member.realName?.trim(), member.deptName?.trim(), (member.office || member.title)?.trim()])
  const present = new Set(members.map(profileKey))
  return [...members, ...demoMembers.filter(member => !present.has(profileKey(member)))]
}

export const demoRanking: ContributionRankItem[] = [...people]
  .sort((a, b) => b.points - a.points)
  .map(member => ({
    userId: member.id,
    realName: member.name,
    username: null,
    avatar: null,
    deptName: member.department,
    score: member.points,
    contributionCount: member.count,
  }))

export const demoContributionNotes = new Map(people.map(member => [
  member.id, `贡献占比 ${demoShare(member.points)}，共 ${member.count} 次。${member.work}`,
]))

export const studyVideoLevels = [
  {
    name: '入门',
    description: '从常用工具、语言基础和第一批算法题开始。',
    videos: [
      { id: 'BV1wm4y1z7Dg', track: '项目部', title: 'Git 入门与团队协作', creator: '尚硅谷', description: '练习提交、拉取和分支合并，完成第一轮代码互评。' },
      { id: 'BV1Y84y1L7Nn', track: '项目部', title: 'JavaScript 基础与浏览器 API', creator: '黑马程序员', description: '从数组、函数和事件开始，完成一个能点击的小页面。' },
      { id: 'BV1fA4y1o715', track: '算法部', title: '二分查找与边界', creator: '代码随想录', description: '在有序数组中练习区间写法，核对空区间和单元素边界。' },
      { id: 'BV1RyJw6UExi', track: '算法部', title: '栈与有效括号', creator: '算法路飞', description: '用配对练习入栈、出栈，以及怎样识别不匹配的括号。' },
    ],
  },
  {
    name: '进阶',
    description: '练习拆组件、接接口，或解决需要维持状态的算法题。',
    videos: [
      { id: 'BV1Za4y1r7KE', track: '项目部', title: 'Vue 3 与 TypeScript', creator: '尚硅谷', description: '跟练组合式 API、组件和路由，搭一份可筛选的活动清单。' },
      { id: 'BV18y4y1L73h', track: '项目部', title: 'Ajax 与接口调用', creator: '3岁爱上编程', description: '发送请求和读取响应，在小页面里把列表数据接起来。' },
      { id: 'BV12A4y1Z7LP', track: '算法部', title: '双指针与原地移除元素', creator: '代码随想录', description: '对比逐项移动和快慢指针，解释每一步如何改变数组。' },
      { id: 'BV1WNoEYrEio', track: '算法部', title: '图论中的 DFS 与 BFS', creator: '代码随想录', description: '从网格水流问题练习深度优先和广度优先遍历。' },
    ],
  },
  {
    name: '实战',
    description: '完成一段项目流程，或把算法用到具体场景。',
    videos: [
      { id: 'BV1ra411X7RX', track: '项目部', title: '商城前端综合实战', creator: '尚硅谷', description: '串联 HTML、CSS 和 JavaScript，搭出商品列表及交互。' },
      { id: 'BV1TP411v7v6', track: '项目部', title: 'Spring Boot 项目实战', creator: '黑马程序员', description: '跟踪一条从后端接口到管理页面的业务流程。' },
      { id: 'BV17h411h7UH', track: '算法部', title: '动态规划练习 · 爬楼梯', creator: '代码随想录', description: '用爬楼梯场景写出状态、转移和初始条件，再尝试压缩空间。' },
      { id: 'BV1Cm4y1g77W', track: '算法部', title: 'Dijkstra 与最短路应用', creator: '左程云', description: '用带权图比较不同路径，继续练习分层图最短路。' },
    ],
  },
]
